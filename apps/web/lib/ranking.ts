import type {
	PlayerRankingDTO,
	PlayerStatRanksDTO,
	PlayerStatsDTO,
} from "@repo/contracts";

export type Stat = keyof PlayerStatsDTO;

const INVERTED_RANKING_STATS = new Set<Stat>([
	"openingDeathsPerRound",
	"averageDeathPerRound",
]);

export function sortRankingByStat(
	playersStats: Pick<PlayerRankingDTO, "steamId" | "stats">[],
	statToSort: Stat,
	invert?: boolean,
) {
	return [...playersStats].sort((a, b) => {
		const rawA = a.stats[statToSort] as number;
		const rawB = b.stats[statToSort] as number;
		const statA = Number.isFinite(rawA)
			? rawA
			: invert
				? Number.POSITIVE_INFINITY
				: Number.NEGATIVE_INFINITY;
		const statB = Number.isFinite(rawB)
			? rawB
			: invert
				? Number.POSITIVE_INFINITY
				: Number.NEGATIVE_INFINITY;

		const diff = invert ? statA - statB : statB - statA;
		if (diff !== 0) return diff;

		return a.steamId.localeCompare(b.steamId);
	});
}

export function getRankingPosByStat(
	steamId: string,
	playersStats: Pick<PlayerRankingDTO, "steamId" | "stats">[],
	statToSort: Stat,
	invert?: boolean,
) {
	if (playersStats.length === 0) return 0;

	const sorted = sortRankingByStat(playersStats, statToSort, invert);

	let rank = 1;
	let prevValue: number | null = null;
	let i = 0;

	for (const player of sorted) {
		const raw = player.stats[statToSort] as number;
		const value = Number.isFinite(raw) ? raw : null;

		if (prevValue !== null && value !== prevValue) {
			rank = i + 1;
		}

		if (player.steamId === steamId) return rank;

		prevValue = value;
		i++;
	}

	return 0;
}

export function computePlayerStatRanks(
	steamId: string,
	playersStats: Pick<PlayerRankingDTO, "steamId" | "stats">[],
): PlayerStatRanksDTO {
	const target = playersStats.find((p) => p.steamId === steamId);
	if (!target) return {};

	const ranks: PlayerStatRanksDTO = {};
	for (const key of Object.keys(target.stats) as Stat[]) {
		if (key === "steamId") continue;
		ranks[key] = getRankingPosByStat(
			steamId,
			playersStats,
			key,
			INVERTED_RANKING_STATS.has(key),
		);
	}
	return ranks;
}

export function getRankingPositionColor(
	position: number,
	playerAmount: number,
) {
	if (position === 1) return "#f5c542";
	if (position === 2) return "#cbd5e1";
	if (position === 3) return "#d97745";

	const p = position / playerAmount;

	if (p <= 0.35) return "#22a06b";
	if (p <= 0.5) return "#3b82f6";
	if (p <= 0.75) return "#6366f1";
	if (p <= 0.9) return "#64748b";

	return "#334155";
}
