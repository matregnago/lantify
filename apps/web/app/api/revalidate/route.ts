import { timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { ALL_CACHE_TAGS } from "@/features/cache";

const RevalidateBodySchema = z
	.object({
		tags: z.array(z.string().trim().min(1).max(128)).max(200).optional(),
		paths: z
			.array(z.string().trim().startsWith("/").max(256))
			.max(100)
			.optional(),
	})
	.optional();

function isAuthorized(authHeader: string | null, secret: string): boolean {
	if (!authHeader?.startsWith("Bearer ")) return false;
	const token = authHeader.slice("Bearer ".length);
	const tokenBuf = Buffer.from(token);
	const secretBuf = Buffer.from(secret);
	if (tokenBuf.length !== secretBuf.length) return false;
	return timingSafeEqual(tokenBuf, secretBuf);
}

export async function POST(request: Request) {
	const secret = process.env.REVALIDATE_SECRET?.trim();
	if (!secret) {
		return NextResponse.json(
			{ error: "REVALIDATE_SECRET is not configured" },
			{ status: 503 },
		);
	}

	if (!isAuthorized(request.headers.get("authorization"), secret)) {
		return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
	}

	let rawBody: unknown;
	const contentLength = request.headers.get("content-length");
	if (contentLength !== "0") {
		try {
			const text = await request.text();
			if (text.trim().length > 0) {
				rawBody = JSON.parse(text);
			}
		} catch {
			return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
		}
	}

	const parsed = RevalidateBodySchema.safeParse(rawBody);
	if (!parsed.success) {
		return NextResponse.json(
			{ error: "Invalid payload", issues: parsed.error.issues },
			{ status: 400 },
		);
	}

	const tags =
		parsed.data?.tags && parsed.data.tags.length > 0
			? Array.from(new Set(parsed.data.tags))
			: [...ALL_CACHE_TAGS];

	const paths =
		parsed.data?.paths && parsed.data.paths.length > 0
			? Array.from(new Set(parsed.data.paths))
			: ["/", "/ranking", "/duels"];

	for (const tag of tags) {
		revalidateTag(tag, { expire: 0 });
	}
	for (const path of paths) {
		revalidatePath(path);
	}

	return NextResponse.json({
		revalidated: true,
		tags,
		paths,
		timestamp: new Date().toISOString(),
	});
}
