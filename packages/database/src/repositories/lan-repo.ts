import { eq } from "drizzle-orm";
import * as s from "../db/schema";
import { db } from "../index";

export async function getLanEventBySlug(slug: string) {
	return db.query.lanEvents.findFirst({
		where: eq(s.lanEvents.slug, slug),
	});
}

export async function findOrCreateLanEvent(input: {
	slug: string;
	name: string;
	startedAt: Date;
	endedAt: Date;
}) {
	await db
		.insert(s.lanEvents)
		.values({
			slug: input.slug,
			name: input.name,
			startedAt: input.startedAt,
			endedAt: input.endedAt,
		})
		.onConflictDoNothing({ target: s.lanEvents.slug });

	const existing = await getLanEventBySlug(input.slug);
	if (!existing) {
		throw new Error(`Failed to resolve LAN event: ${input.slug}`);
	}

	const nextStart =
		input.startedAt < existing.startedAt ? input.startedAt : existing.startedAt;
	const nextEnd =
		input.endedAt > existing.endedAt ? input.endedAt : existing.endedAt;

	if (
		nextStart.getTime() !== existing.startedAt.getTime() ||
		nextEnd.getTime() !== existing.endedAt.getTime()
	) {
		const [updated] = await db
			.update(s.lanEvents)
			.set({ startedAt: nextStart, endedAt: nextEnd })
			.where(eq(s.lanEvents.id, existing.id))
			.returning();
		return updated ?? existing;
	}

	return existing;
}
