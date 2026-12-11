import "server-only";
import type { RankingTableRowDTO } from "@repo/contracts";
import {
	getAggregatedAdditiveCounters,
	type StatsFilter,
} from "@repo/database";
import { safeDivide } from "@repo/stats";
import { resolvePlayerIdentities } from "@repo/steam";
import { CACHE_TAGS, dateTag, lanTag, withNextCache } from "../cache";

export type RankingFilter = {
	lanSlug?: string;
	lanEventId?: number;
	map?: string;
	dateLabel?: string;
	minMatches?: number;
};

export type RankingPageData = {
	players: RankingTableRowDTO[];
	playerAmount: number;
	totalMatches: number;
};

export async function getRanking(
	filter?: RankingFilter,
): Promise<RankingPageData> {
	const normalizedDate =
		filter?.dateLabel && filter.dateLabel !== "all"
			? filter.dateLabel.trim()
			: undefined;

	const tags: string[] = [CACHE_TAGS.ranking];
	if (filter?.lanSlug) tags.push(lanTag(filter.lanSlug));
	if (normalizedDate) tags.push(dateTag(normalizedDate));

	const keyParts = [
		"ranking",
		String(filter?.lanEventId ?? "all"),
		filter?.lanSlug ?? "all",
		filter?.map ?? "all",
		normalizedDate ?? "all",
		String(filter?.minMatches ?? 0),
	];

	return withNextCache(keyParts, tags, async () => {
		const repoFilter: StatsFilter = {
			lanEventId: filter?.lanEventId,
			lanSlug: filter?.lanSlug,
			map: filter?.map,
			dateLabel: normalizedDate,
		};

		const counters = await getAggregatedAdditiveCounters(repoFilter);
		const playerAmount = counters.length;

		const filteredCounters = filter?.minMatches
			? counters.filter((c) => c.matchesPlayed >= (filter.minMatches ?? 0))
			: counters;

		const identities = await resolvePlayerIdentities(
			filteredCounters.map((c) => c.steamId),
		);

		const players: RankingTableRowDTO[] = filteredCounters
			.map((c) => {
				const identity = identities.get(c.steamId);
				return {
					steamId: c.steamId,
					nickName: identity?.nickName ?? null,
					avatarUrl: identity?.avatarUrl ?? null,
					rating2: safeDivide(c.rating2WeightedSum, c.roundsPlayed),
					killDeathRatio:
						c.deaths === 0 ? c.kills : safeDivide(c.kills, c.deaths),
					averageDamagePerRound: safeDivide(c.healthDamage, c.roundsPlayed),
					totalMatches: c.matchesPlayed,
				};
			})
			.sort((a, b) => b.rating2 - a.rating2);

		const totalMatches =
			players.length > 0 ? Math.max(...players.map((p) => p.totalMatches)) : 0;

		return {
			players,
			playerAmount,
			totalMatches,
		};
	});
}
