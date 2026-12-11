"use server";

import type { DuelDTO } from "@repo/contracts";
import { z } from "zod";
import { getPlayerDuelsData } from "./queries";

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

	return getPlayerDuelsData(
		parsed.data.steamId,
		parsed.data.month === "all" ? undefined : parsed.data.month,
	);
}
