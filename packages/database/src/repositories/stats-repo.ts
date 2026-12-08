import type { AdditivePlayerCounters } from "@repo/stats";
import { and, count, eq, sql, sum } from "drizzle-orm";
import * as s from "../db/schema";
import { db } from "../index";
import { buildMatchFilterConditions, type MatchScopeFilter } from "./filters";

export type StatsFilter = MatchScopeFilter & {
	steamId?: string;
};

export async function getAggregatedAdditiveCounters(
	filter?: StatsFilter,
): Promise<AdditivePlayerCounters[]> {
	const conditions = buildMatchFilterConditions(filter);
	if (filter?.steamId) {
		conditions.push(eq(s.playerMatchStats.steamId, filter.steamId));
	}

	const base = db
		.select({
			steamId: s.playerMatchStats.steamId,
			matchesPlayed: count(s.playerMatchStats.matchId).mapWith(Number),
			matchesWon:
				sql<number>`SUM(CASE WHEN ${s.matchTeams.isWinner} THEN 1 ELSE 0 END)`.mapWith(
					Number,
				),
			roundsPlayed: sum(s.playerMatchStats.roundsPlayed).mapWith(Number),
			roundsWon: sum(s.playerMatchStats.roundsWon).mapWith(Number),
			roundsLost: sum(s.playerMatchStats.roundsLost).mapWith(Number),

			kills: sum(s.playerMatchStats.killCount).mapWith(Number),
			deaths: sum(s.playerMatchStats.deathCount).mapWith(Number),
			assists: sum(s.playerMatchStats.assistCount).mapWith(Number),
			headshots: sum(s.playerMatchStats.headshotCount).mapWith(Number),
			mvps: sum(s.playerMatchStats.mvpCount).mapWith(Number),
			bombPlants: sum(s.playerMatchStats.bombPlantedCount).mapWith(Number),
			bombDefuses: sum(s.playerMatchStats.bombDefusedCount).mapWith(Number),
			multiKills: sql<number>`SUM(
				${s.playerMatchStats.twoKillCount} +
				${s.playerMatchStats.threeKillCount} +
				${s.playerMatchStats.fourKillCount} +
				${s.playerMatchStats.fiveKillCount}
			)`.mapWith(Number),
			firstKills: sum(s.playerMatchStats.openingKills).mapWith(Number),
			firstDeaths: sum(s.playerMatchStats.openingDeaths).mapWith(Number),

			healthDamage: sum(s.playerMatchStats.healthDamage).mapWith(Number),
			utilityDamage: sum(s.playerMatchStats.utilityDamage).mapWith(Number),

			rating2WeightedSum:
				sql<number>`SUM(${s.playerMatchStats.hltvRating2} * ${s.playerMatchStats.roundsPlayed})`.mapWith(
					Number,
				),
			kastWeightedSum:
				sql<number>`SUM(${s.playerMatchStats.kast} * ${s.playerMatchStats.roundsPlayed})`.mapWith(
					Number,
				),

			killsInWonRounds: sum(s.playerMatchStats.killsInWonRounds).mapWith(
				Number,
			),
			damageInWonRounds: sum(s.playerMatchStats.damageInWonRounds).mapWith(
				Number,
			),
			roundsWithKill: sum(s.playerMatchStats.roundsWithKill).mapWith(Number),
			roundsWithMultiKill: sum(s.playerMatchStats.roundsWithMultiKill).mapWith(
				Number,
			),

			pistolRoundsPlayed: sum(s.playerMatchStats.pistolRoundsPlayed).mapWith(
				Number,
			),
			pistolKills: sum(s.playerMatchStats.pistolKills).mapWith(Number),
			pistolDeaths: sum(s.playerMatchStats.pistolDeaths).mapWith(Number),
			pistolAssists: sum(s.playerMatchStats.pistolAssists).mapWith(Number),
			pistolDamage: sum(s.playerMatchStats.pistolDamage).mapWith(Number),
			pistolKastRounds: sum(s.playerMatchStats.pistolKastRounds).mapWith(
				Number,
			),

			tradeKills: sum(s.playerMatchStats.tradeKills).mapWith(Number),
			tradeDeaths: sum(s.playerMatchStats.tradeDeaths).mapWith(Number),
			openingKills: sum(s.playerMatchStats.openingKills).mapWith(Number),
			openingDeaths: sum(s.playerMatchStats.openingDeaths).mapWith(Number),
			openingDeathsTraded: sum(s.playerMatchStats.openingDeathsTraded).mapWith(
				Number,
			),
			openingRoundsWon: sum(s.playerMatchStats.openingRoundsWon).mapWith(
				Number,
			),

			savedTeammateCount: sum(s.playerMatchStats.savedTeammateCount).mapWith(
				Number,
			),
			savedByTeammateCount: sum(
				s.playerMatchStats.savedByTeammateCount,
			).mapWith(Number),
			supportRounds: sum(s.playerMatchStats.supportRounds).mapWith(Number),
			assistedKills: sum(s.playerMatchStats.assistedKills).mapWith(Number),
			attacksCount: sum(s.playerMatchStats.attacksCount).mapWith(Number),

			clutchPoints: sum(s.playerMatchStats.clutchPoints).mapWith(Number),
			lastAliveRounds: sum(s.playerMatchStats.lastAliveRounds).mapWith(Number),
			oneVOneAttempts: sum(s.playerMatchStats.oneVOneAttempts).mapWith(Number),
			oneVOneWins: sum(s.playerMatchStats.oneVOneWins).mapWith(Number),
			savesOnRoundLoss: sum(s.playerMatchStats.savesOnRoundLoss).mapWith(
				Number,
			),
			timeAliveSeconds: sum(s.playerMatchStats.timeAliveSeconds).mapWith(
				Number,
			),

			sniperKills: sum(s.playerMatchStats.sniperKills).mapWith(Number),
			roundsWithSniperKill: sum(
				s.playerMatchStats.roundsWithSniperKill,
			).mapWith(Number),
			roundsWithSniperMultiKill: sum(
				s.playerMatchStats.roundsWithSniperMultiKill,
			).mapWith(Number),
			sniperOpeningKills: sum(s.playerMatchStats.sniperOpeningKills).mapWith(
				Number,
			),

			utilityKills: sum(s.playerMatchStats.utilityKills).mapWith(Number),
			flashesThrown: sum(s.playerMatchStats.totalFlashes).mapWith(Number),
			flashAssists: sum(s.playerMatchStats.flashAssists).mapWith(Number),
			enemiesBlindTime: sum(s.playerMatchStats.enemiesBlindTime).mapWith(
				Number,
			),
		})
		.from(s.playerMatchStats)
		.innerJoin(s.matches, eq(s.matches.id, s.playerMatchStats.matchId))
		.innerJoin(s.matchTeams, eq(s.matchTeams.id, s.playerMatchStats.teamId))
		.innerJoin(s.lanEvents, eq(s.lanEvents.id, s.matches.lanEventId));

	return conditions.length > 0
		? base.where(and(...conditions)).groupBy(s.playerMatchStats.steamId)
		: base.groupBy(s.playerMatchStats.steamId);
}
