import type { PlayerStatsDTO } from "@repo/contracts";

export type StatKey = keyof PlayerStatsDTO;

export type ScoreKey =
	| "firepower"
	| "entrying"
	| "trading"
	| "opening"
	| "clutch"
	| "sniping"
	| "utility";

export type StatWeightConfig = {
	weight: number;
	invert?: boolean;
};

export type ScoreConfig = Partial<Record<StatKey, StatWeightConfig>>;

export const STATS_MIN_MAX_VALUES: Record<
	StatKey,
	{ min: number; max: number }
> = {
	steamId: { min: 0, max: 0 },
	killDeathRatio: { min: 0, max: 5 },
	headshotPercent: { min: 0, max: 100 },
	totalMatches: { min: 0, max: 0 },
	killsPerMatch: { min: 0, max: 0 },
	totalKills: { min: 0, max: 0 },
	totalDeaths: { min: 0, max: 0 },
	totalAssists: { min: 0, max: 0 },
	totalHeadshots: { min: 0, max: 0 },
	totalMvps: { min: 0, max: 0 },
	totalBombPlants: { min: 0, max: 0 },
	totalBombDefuses: { min: 0, max: 0 },
	totalMultiKills: { min: 0, max: 0 },
	totalFirstKills: { min: 0, max: 0 },
	totalFirstDeaths: { min: 0, max: 0 },
	utilityDamage: { min: 0, max: 0 },
	kast: { min: 0, max: 100 },
	averageDamagePerRound: { min: 0, max: 120 },
	averageDeathPerRound: { min: 0, max: 1 },

	firePowerScore: { min: 0, max: 100 },
	entryingScore: { min: 0, max: 100 },
	tradingScore: { min: 0, max: 100 },
	openingScore: { min: 0, max: 100 },
	clutchingScore: { min: 0, max: 100 },
	snipingScore: { min: 0, max: 100 },
	utilityScore: { min: 0, max: 100 },

	killsPerRound: { min: 0.55, max: 0.95 },
	killsPerRoundWin: { min: 0.7, max: 1.25 },
	damagePerRound: { min: 60, max: 95 },
	damagePerRoundWin: { min: 70, max: 120 },
	roundsWithKillPercent: { min: 40, max: 58 },
	roundsWithMultiKillPercent: { min: 10, max: 25 },
	rating2: { min: 0.9, max: 1.3 },
	pistolRoundRating2: { min: 0.7, max: 1.5 },

	savedByTeammatePerRound: { min: 0.06, max: 0.16 },
	tradedDeathsPerRound: { min: 0.08, max: 0.2 },
	tradedDeathsPercent: { min: 13, max: 24 },
	openingDeathsTradedPercent: { min: 15, max: 35 },
	assistsPerRound: { min: 0.1, max: 0.35 },
	supportRoundsPercent: { min: 10, max: 35 },

	savedTeammatePerRound: { min: 0.05, max: 0.16 },
	tradeKillsPerRound: { min: 0.07, max: 0.2 },
	tradeKillsPercent: { min: 11, max: 35 },
	assistedKillsPercent: { min: 20, max: 40 },
	damagePerKill: { min: 95, max: 120 },

	openingKillsPerRound: { min: 0.05, max: 0.16 },
	openingDeathsPerRound: { min: 0.06, max: 0.15 },
	openingAttemptsPercent: { min: 13, max: 26 },
	openingSuccessPercent: { min: 40, max: 65 },
	winPercentAfterOpeningKill: { min: 60, max: 80 },
	attacksPerRound: { min: 1.7, max: 3.5 },

	clutchPointsPerRound: { min: 0.01, max: 0.04 },
	lastAlivePercent: { min: 5, max: 17 },
	oneVOneWinPercent: { min: 40, max: 75 },
	timeAlivePerRoundSeconds: { min: 60, max: 80 },
	savesPerRoundLossPercent: { min: 0, max: 13 },

	sniperKillsPerRound: { min: 0, max: 0.5 },
	sniperKillsPercent: { min: 0, max: 65 },
	roundsWithSniperKillsPercent: { min: 0, max: 25 },
	sniperMultiKillRoundsPerRound: { min: 0, max: 0.13 },
	sniperOpeningKillsPerRound: { min: 0, max: 0.11 },

	utilityDamagePerRound: { min: 2, max: 6.5 },
	utilityKillsPer100Rounds: { min: 0, max: 1.2 },
	flashesThrownPerRound: { min: 0.2, max: 0.9 },
	flashAssistsPerRound: { min: 0, max: 0.09 },
	timeOpponentsFlashedPerRoundSeconds: { min: 1, max: 2 },
};

export const SCORE_CONFIG: Record<ScoreKey, ScoreConfig> = {
	firepower: {
		killsPerRound: { weight: 1.0 },
		killsPerRoundWin: { weight: 1.0 },
		damagePerRound: { weight: 1.3 },
		damagePerRoundWin: { weight: 1.3 },
		roundsWithKillPercent: { weight: 1.3 },
		roundsWithMultiKillPercent: { weight: 1.5 },
		rating2: { weight: 1.8 },
		pistolRoundRating2: { weight: 1.3 },
	},
	entrying: {
		savedByTeammatePerRound: { weight: 1.3 },
		tradedDeathsPerRound: { weight: 1.1 },
		tradedDeathsPercent: { weight: 1.4 },
		openingDeathsTradedPercent: { weight: 2.0 },
		assistsPerRound: { weight: 0.4 },
		supportRoundsPercent: { weight: 1.2 },
	},
	trading: {
		savedTeammatePerRound: { weight: 1.5 },
		tradeKillsPerRound: { weight: 1.3 },
		tradeKillsPercent: { weight: 1.2 },
		assistedKillsPercent: { weight: 0.5 },
		damagePerKill: { weight: 0.9 },
	},
	opening: {
		openingKillsPerRound: { weight: 1.5 },
		openingDeathsPerRound: { weight: 1.1, invert: true },
		openingAttemptsPercent: { weight: 4.0 },
		openingSuccessPercent: { weight: 2.0 },
		winPercentAfterOpeningKill: { weight: 0.8 },
		attacksPerRound: { weight: 0.4 },
	},
	clutch: {
		clutchPointsPerRound: { weight: 3.0 },
		lastAlivePercent: { weight: 0.7 },
		oneVOneWinPercent: { weight: 1.5 },
		timeAlivePerRoundSeconds: { weight: 0.5 },
		savesPerRoundLossPercent: { weight: 1.0 },
	},
	sniping: {
		sniperKillsPerRound: { weight: 1.4 },
		sniperKillsPercent: { weight: 1.1 },
		roundsWithSniperKillsPercent: { weight: 0.9 },
		sniperMultiKillRoundsPerRound: { weight: 1.1 },
		sniperOpeningKillsPerRound: { weight: 3.5 },
	},
	utility: {
		utilityDamagePerRound: { weight: 2.0 },
		utilityKillsPer100Rounds: { weight: 1.5 },
		flashesThrownPerRound: { weight: 0.6 },
		flashAssistsPerRound: { weight: 1.4 },
		timeOpponentsFlashedPerRoundSeconds: { weight: 1.1 },
	},
};

export function getStatPercentage(
	value: number,
	min: number,
	max: number,
	invert = false,
): number {
	if (!Number.isFinite(value) || max === min) {
		return 0;
	}
	const percentage = ((value - min) / (max - min)) * 100;
	const normalized = Math.min(Math.max(percentage, 0), 100);
	return invert ? 100 - normalized : normalized;
}

export function pointsPerClutch(opponentCount: number): number {
	switch (opponentCount) {
		case 1:
			return 1;
		case 2:
			return 2;
		case 3:
			return 4;
		case 4:
			return 8;
		case 5:
			return 16;
		default:
			return 0;
	}
}
