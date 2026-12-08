import "server-only";
import type { PlayerRankingDTO } from "@repo/contracts";
import {
	getAggregatedAdditiveCounters,
	type StatsFilter,
} from "@repo/database";
import { computePlayerStatsFromCounters } from "@repo/stats";
import { resolvePlayerIdentities } from "@repo/steam";

export type RankingFilter = {
	lanSlug?: string;
	lanEventId?: number;
	map?: string;
	dateLabel?: string;
	minMatches?: number;
};

export type RankingPageData = {
	players: PlayerRankingDTO[];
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

	const players: PlayerRankingDTO[] = filteredCounters
		.map((c) => {
			const identity = identities.get(c.steamId);
			return {
				steamId: c.steamId,
				stats: computePlayerStatsFromCounters(c),
				avatarUrl: identity?.avatarUrl ?? null,
				nickName: identity?.nickName ?? null,
			};
		})
		.sort((a, b) => b.stats.rating2 - a.stats.rating2);

	const totalMatches =
		players.length > 0
			? Math.max(...players.map((p) => p.stats.totalMatches))
			: 0;

	return {
		players,
		playerAmount,
		totalMatches,
	};
}
