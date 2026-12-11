import "server-only";
import type {
	PlayerMatchHistoryDTO,
	PlayerProfileDTO,
	PlayerStatRanksDTO,
} from "@repo/contracts";
import {
	getAggregatedAdditiveCounters,
	getPlayerClutches,
	getPlayerMatchHistory as getPlayerMatchHistoryRepo,
} from "@repo/database";
import { computePlayerStatsFromCounters, safeDivide } from "@repo/stats";
import { resolvePlayerIdentities } from "@repo/steam";
import { computePlayerStatRanks } from "@/lib/ranking";
import {
	CACHE_TAGS,
	dateTag,
	lanTag,
	playerTag,
	withNextCache,
} from "../cache";

export type PlayerProfilePageData = {
	profile: PlayerProfileDTO;
	statRanks: PlayerStatRanksDTO;
	playerAmount: number;
};

export async function getPlayerProfilePageData(
	steamId: string,
	filter?: { lanSlug?: string; map?: string; dateLabel?: string },
): Promise<PlayerProfilePageData | null> {
	const normalizedDate =
		filter?.dateLabel && filter.dateLabel !== "all"
			? filter.dateLabel.trim()
			: undefined;

	const tags: string[] = [
		CACHE_TAGS.players,
		CACHE_TAGS.ranking,
		playerTag(steamId),
	];
	if (filter?.lanSlug) tags.push(lanTag(filter.lanSlug));
	if (normalizedDate) tags.push(dateTag(normalizedDate));

	const keyParts = [
		"player-profile",
		steamId,
		filter?.lanSlug ?? "all",
		filter?.map ?? "all",
		normalizedDate ?? "all",
	];

	return withNextCache(keyParts, tags, async () => {
		const scopeFilter = {
			lanSlug: filter?.lanSlug,
			map: filter?.map,
			dateLabel: normalizedDate,
		};

		const [allCounters, identities, historyRows, clutches] = await Promise.all([
			getAggregatedAdditiveCounters(scopeFilter),
			resolvePlayerIdentities([steamId]),
			getPlayerMatchHistoryRepo(steamId, scopeFilter),
			getPlayerClutches(steamId, scopeFilter),
		]);

		const counters = allCounters.find((c) => c.steamId === steamId);
		if (!counters) return null;

		const allPlayerStats = allCounters.map((c) => ({
			steamId: c.steamId,
			stats: computePlayerStatsFromCounters(c),
		}));

		const targetEntry = allPlayerStats.find((p) => p.steamId === steamId);
		if (!targetEntry) return null;

		const statRanks = computePlayerStatRanks(steamId, allPlayerStats);
		const identity = identities.get(steamId);
		const winRate = safeDivide(
			counters.matchesWon * 100,
			counters.matchesPlayed,
		);

		const matchHistory: PlayerMatchHistoryDTO[] = historyRows.map((row) => ({
			matchId: row.matchId,
			killCount: row.killCount,
			deathCount: row.deathCount,
			killDeathRatio:
				row.deathCount === 0
					? row.killCount
					: safeDivide(row.killCount, row.deathCount),
			kast: row.kast,
			hltvRating2: row.hltvRating2,
			team: row.team
				? {
						id: row.team.id,
						isWinner: row.team.isWinner,
						score: row.team.score,
					}
				: null,
			match: row.match
				? {
						id: row.match.id,
						map: row.match.map,
						date: row.match.playedAt.toISOString(),
						teams: row.match.teams.map((t) => ({
							id: t.id,
							isWinner: t.isWinner,
							score: t.score,
						})),
					}
				: null,
		}));

		return {
			profile: {
				steamId,
				nickName: identity?.nickName ?? null,
				avatarUrl: identity?.avatarUrl ?? null,
				stats: targetEntry.stats,
				matchHistory,
				clutches,
				winRate,
				totalRounds: counters.roundsPlayed,
			},
			statRanks,
			playerAmount: allCounters.length,
		};
	});
}
