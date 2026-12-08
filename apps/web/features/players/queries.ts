import "server-only";
import type { PlayerMatchHistoryDTO, PlayerProfileDTO } from "@repo/contracts";
import {
	getAggregatedAdditiveCounters,
	getPlayerClutches,
	getPlayerMatchHistory as getPlayerMatchHistoryRepo,
} from "@repo/database";
import { computePlayerStatsFromCounters, safeDivide } from "@repo/stats";
import { resolvePlayerIdentities } from "@repo/steam";
import { mapPlayerMatchRecord, mapTeamRecord } from "../mappers";

export async function getPlayerProfile(
	steamId: string,
	filter?: { lanSlug?: string; map?: string; dateLabel?: string },
): Promise<PlayerProfileDTO | null> {
	const normalizedDate =
		filter?.dateLabel && filter.dateLabel !== "all"
			? filter.dateLabel.trim()
			: undefined;

	const scopeFilter = {
		lanSlug: filter?.lanSlug,
		map: filter?.map,
		dateLabel: normalizedDate,
	};

	const [countersList, identities, historyRows, clutches] = await Promise.all([
		getAggregatedAdditiveCounters({ steamId, ...scopeFilter }),
		resolvePlayerIdentities([steamId]),
		getPlayerMatchHistoryRepo(steamId, scopeFilter),
		getPlayerClutches(steamId, scopeFilter),
	]);

	const counters = countersList[0];
	if (!counters) return null;

	const stats = computePlayerStatsFromCounters(counters);
	const identity = identities.get(steamId);
	const winRate = safeDivide(counters.matchesWon * 100, counters.matchesPlayed);

	const matchHistory: PlayerMatchHistoryDTO[] = historyRows.map((row) => ({
		...mapPlayerMatchRecord(row),
		team: row.team ? mapTeamRecord(row.team) : null,
		match: row.match
			? {
					id: row.match.id,
					map: row.match.map,
					date: row.match.playedAt.toISOString(),
					teams: row.match.teams.map(mapTeamRecord),
				}
			: null,
	}));

	return {
		steamId,
		nickName: identity?.nickName ?? null,
		avatarUrl: identity?.avatarUrl ?? null,
		stats,
		matchHistory,
		clutches,
		winRate,
		totalRounds: counters.roundsPlayed,
	};
}
