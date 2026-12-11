import "server-only";
import type { DuelDTO } from "@repo/contracts";
import { getPlayerDuels } from "@repo/database";
import { CACHE_TAGS, dateTag, playerTag, withNextCache } from "../cache";
import { mapDuelRow } from "../mappers";

export async function getPlayerDuelsData(
	steamId: string,
	dateLabel?: string,
): Promise<DuelDTO[]> {
	const normalizedDate =
		dateLabel && dateLabel !== "all" ? dateLabel.trim() : undefined;

	const tags = [CACHE_TAGS.duels, playerTag(steamId)];
	if (normalizedDate) tags.push(dateTag(normalizedDate));

	return withNextCache(
		["duels", steamId, normalizedDate ?? "all"],
		tags,
		async () => {
			const rows = await getPlayerDuels({
				playerASteamId: steamId,
				dateLabel: normalizedDate,
			});
			return rows.map(mapDuelRow);
		},
	);
}
