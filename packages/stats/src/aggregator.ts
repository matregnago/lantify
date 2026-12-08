import type { PlayerStatsDTO } from "@repo/contracts";
import {
	getStatPercentage,
	SCORE_CONFIG,
	type ScoreKey,
	STATS_MIN_MAX_VALUES,
	type StatKey,
} from "./constants";
import type { AdditivePlayerCounters } from "./types";

export function safeDivide(
	numerator: number,
	denominator: number,
	fallback = 0,
): number {
	if (
		!Number.isFinite(numerator) ||
		!Number.isFinite(denominator) ||
		denominator === 0
	) {
		return fallback;
	}
	const result = numerator / denominator;
	return Number.isFinite(result) ? result : fallback;
}

export function calculatePillarScore(
	stats: Partial<Record<StatKey, number>>,
	scoreKey: ScoreKey,
): number {
	const cfg = SCORE_CONFIG[scoreKey];
	let weightedSum = 0;
	let weightSum = 0;

	for (const [stat, meta] of Object.entries(cfg) as [
		StatKey,
		{ weight: number; invert?: boolean },
	][]) {
		const raw = stats[stat];
		if (typeof raw !== "number" || !Number.isFinite(raw) || meta.weight <= 0) {
			continue;
		}
		const { min, max } = STATS_MIN_MAX_VALUES[stat];
		const pct = getStatPercentage(raw, min, max, meta.invert ?? false);
		weightedSum += pct * meta.weight;
		weightSum += meta.weight;
	}

	return weightSum === 0 ? 0 : weightedSum / weightSum;
}

export function calculatePistolRating2(counters: {
	pistolRoundsPlayed: number;
	pistolKills: number;
	pistolDeaths: number;
	pistolAssists: number;
	pistolDamage: number;
	pistolKastRounds: number;
}): number {
	const rounds = counters.pistolRoundsPlayed;
	if (rounds <= 0) return 0;

	const kast = (counters.pistolKastRounds / rounds) * 100;
	const kpr = counters.pistolKills / rounds;
	const dpr = counters.pistolDeaths / rounds;
	const apr = counters.pistolAssists / rounds;
	const adr = counters.pistolDamage / rounds;

	const impact = 2.13 * kpr + 0.42 * apr - 0.41;
	const rating =
		0.0073 * kast +
		0.3591 * kpr -
		0.5329 * dpr +
		0.0032 * adr +
		0.2372 * impact +
		0.1587;

	return Number.isFinite(rating) ? rating : 0;
}

export function computePlayerStatsFromCounters(
	c: AdditivePlayerCounters,
): PlayerStatsDTO {
	const rounds = c.roundsPlayed;
	const matches = c.matchesPlayed;
	const openingTotal = c.openingKills + c.openingDeaths;

	const killDeathRatio =
		c.deaths === 0 ? c.kills : safeDivide(c.kills, c.deaths);
	const headshotPercent = safeDivide(c.headshots * 100, c.kills);
	const killsPerMatch = safeDivide(c.kills, matches);
	const killsPerRound = safeDivide(c.kills, rounds);
	const averageDeathPerRound = safeDivide(c.deaths, rounds);
	const averageDamagePerRound = safeDivide(c.healthDamage, rounds);
	const utilityDamage = safeDivide(c.utilityDamage, matches);
	const rating2 = safeDivide(c.rating2WeightedSum, rounds);
	const kast = safeDivide(c.kastWeightedSum, rounds);

	const killsPerRoundWin = safeDivide(c.killsInWonRounds, c.roundsWon);
	const damagePerRoundWin = safeDivide(c.damageInWonRounds, c.roundsWon);
	const roundsWithKillPercent = safeDivide(c.roundsWithKill * 100, rounds);
	const roundsWithMultiKillPercent = safeDivide(
		c.roundsWithMultiKill * 100,
		rounds,
	);
	const damagePerRound = averageDamagePerRound;
	const pistolRoundRating2 = calculatePistolRating2(c);

	const savedByTeammatePerRound = safeDivide(c.savedByTeammateCount, rounds);
	const tradedDeathsPerRound = safeDivide(c.tradeDeaths, rounds);
	const tradedDeathsPercent = safeDivide(c.tradeDeaths * 100, c.deaths);
	const openingDeathsTradedPercent = safeDivide(
		c.openingDeathsTraded * 100,
		c.openingDeaths,
	);
	const assistsPerRound = safeDivide(c.assists, rounds);
	const supportRoundsPercent = safeDivide(c.supportRounds * 100, rounds);

	const savedTeammatePerRound = safeDivide(c.savedTeammateCount, rounds);
	const tradeKillsPerRound = safeDivide(c.tradeKills, rounds);
	const tradeKillsPercent = safeDivide(c.tradeKills * 100, c.kills);
	const assistedKillsPercent = safeDivide(c.assistedKills * 100, c.kills);
	const damagePerKill = safeDivide(c.healthDamage, c.kills);

	const openingKillsPerRound = safeDivide(c.openingKills, rounds);
	const openingDeathsPerRound = safeDivide(c.openingDeaths, rounds);
	const openingAttemptsPercent = safeDivide(openingTotal * 100, rounds);
	const openingSuccessPercent = safeDivide(c.openingKills * 100, openingTotal);
	const winPercentAfterOpeningKill = safeDivide(
		c.openingRoundsWon * 100,
		c.openingKills,
	);
	const attacksPerRound = safeDivide(c.attacksCount, rounds);

	const clutchPointsPerRound = safeDivide(c.clutchPoints, rounds);
	const lastAlivePercent = safeDivide(c.lastAliveRounds * 100, rounds);
	const oneVOneWinPercent = safeDivide(c.oneVOneWins * 100, c.oneVOneAttempts);
	const timeAlivePerRoundSeconds = safeDivide(c.timeAliveSeconds, rounds);
	const savesPerRoundLossPercent = safeDivide(
		c.savesOnRoundLoss * 100,
		c.roundsLost,
	);

	const sniperKillsPerRound = safeDivide(c.sniperKills, rounds);
	const sniperKillsPercent = safeDivide(c.sniperKills * 100, c.kills);
	const roundsWithSniperKillsPercent = safeDivide(
		c.roundsWithSniperKill * 100,
		rounds,
	);
	const sniperMultiKillRoundsPerRound = safeDivide(
		c.roundsWithSniperMultiKill,
		rounds,
	);
	const sniperOpeningKillsPerRound = safeDivide(c.sniperOpeningKills, rounds);

	const utilityDamagePerRound = safeDivide(c.utilityDamage, rounds);
	const utilityKillsPer100Rounds = safeDivide(c.utilityKills * 100, rounds);
	const flashesThrownPerRound = safeDivide(c.flashesThrown, rounds);
	const flashAssistsPerRound = safeDivide(c.flashAssists, rounds);
	const timeOpponentsFlashedPerRoundSeconds = safeDivide(
		c.enemiesBlindTime,
		rounds,
	);

	const metrics = {
		killDeathRatio,
		headshotPercent,
		totalMatches: matches,
		killsPerMatch,
		killsPerRound,
		rating2,
		totalKills: c.kills,
		totalDeaths: c.deaths,
		totalAssists: c.assists,
		totalHeadshots: c.headshots,
		totalMvps: c.mvps,
		totalBombPlants: c.bombPlants,
		totalBombDefuses: c.bombDefuses,
		totalMultiKills: c.multiKills,
		totalFirstKills: c.firstKills,
		totalFirstDeaths: c.firstDeaths,
		utilityDamage,
		kast,
		averageDamagePerRound,
		averageDeathPerRound,
		killsPerRoundWin,
		damagePerRoundWin,
		roundsWithKillPercent,
		roundsWithMultiKillPercent,
		damagePerRound,
		pistolRoundRating2,
		savedByTeammatePerRound,
		tradedDeathsPerRound,
		tradedDeathsPercent,
		openingDeathsTradedPercent,
		assistsPerRound,
		supportRoundsPercent,
		savedTeammatePerRound,
		tradeKillsPerRound,
		tradeKillsPercent,
		assistedKillsPercent,
		damagePerKill,
		openingKillsPerRound,
		openingDeathsPerRound,
		openingAttemptsPercent,
		openingSuccessPercent,
		winPercentAfterOpeningKill,
		attacksPerRound,
		clutchPointsPerRound,
		lastAlivePercent,
		oneVOneWinPercent,
		timeAlivePerRoundSeconds,
		savesPerRoundLossPercent,
		sniperKillsPerRound,
		sniperKillsPercent,
		roundsWithSniperKillsPercent,
		sniperMultiKillRoundsPerRound,
		sniperOpeningKillsPerRound,
		utilityDamagePerRound,
		utilityKillsPer100Rounds,
		flashesThrownPerRound,
		flashAssistsPerRound,
		timeOpponentsFlashedPerRoundSeconds,
	};

	return {
		steamId: c.steamId,
		...metrics,
		firePowerScore: calculatePillarScore(metrics, "firepower"),
		entryingScore: calculatePillarScore(metrics, "entrying"),
		tradingScore: calculatePillarScore(metrics, "trading"),
		openingScore: calculatePillarScore(metrics, "opening"),
		clutchingScore: calculatePillarScore(metrics, "clutch"),
		snipingScore: calculatePillarScore(metrics, "sniping"),
		utilityScore: calculatePillarScore(metrics, "utility"),
	};
}
