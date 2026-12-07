import { z } from "zod";

export const SteamIdSchema = z
	.string()
	.trim()
	.regex(/^\d{17}$/, "SteamID64 inválido");

export const LanSlugSchema = z
	.string()
	.trim()
	.min(2)
	.max(128)
	.regex(
		/^[a-z0-9]+(?:-[a-z0-9]+)*$/,
		"Slug deve conter apenas letras minúsculas, números e hífens",
	);

export const CreateLanEventSchema = z.object({
	name: z.string().trim().min(2).max(255),
	slug: LanSlugSchema,
	startedAt: z.coerce.date(),
	endedAt: z.coerce.date(),
});

export const UpdateLanEventSchema = CreateLanEventSchema.partial().extend({
	id: z.number().int().positive(),
});

export const CreateSeriesSchema = z.object({
	lanEventId: z.number().int().positive(),
	name: z.string().trim().max(255).nullable().optional(),
	teamAName: z.string().trim().min(1).max(128),
	teamBName: z.string().trim().min(1).max(128),
	playedAt: z.coerce.date(),
});

export const UpdatePlayerNicknameSchema = z.object({
	steamId: SteamIdSchema,
	customNickname: z.string().trim().max(128).nullable(),
});

export type CreateLanEventInput = z.infer<typeof CreateLanEventSchema>;
export type UpdateLanEventInput = z.infer<typeof UpdateLanEventSchema>;
export type CreateSeriesInput = z.infer<typeof CreateSeriesSchema>;
export type UpdatePlayerNicknameInput = z.infer<
	typeof UpdatePlayerNicknameSchema
>;
