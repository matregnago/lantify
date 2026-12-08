"use server";

import type { DuelDTO } from "@repo/contracts";
import { getPlayerDuels } from "@repo/database";
import { z } from "zod";
import { mapDuelRow } from "../mappers";

const GetDuelsByMonthSchema = z.object({
	steamId: z.string().trim().min(1).max(32),
	month: z.string().trim().min(1).max(64),
});

export async function getPlayerDuelsByMonth(
	steamId: string,
	month: string,
): Promise<DuelDTO[]> {
	const parsed = GetDuelsByMonthSchema.safeParse({ steamId, month });
	if (!parsed.success) return [];

	const rows = await getPlayerDuels({
		playerASteamId: parsed.data.steamId,
		dateLabel: parsed.data.month === "all" ? undefined : parsed.data.month,
	});

	return rows.map(mapDuelRow);
}
