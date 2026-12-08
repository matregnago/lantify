import { and, asc, desc, eq, inArray, type SQL } from "drizzle-orm";
import * as s from "../db/schema";
import { db } from "../index";
import { buildMatchFilterConditions, type MatchScopeFilter } from "./filters";

export async function matchExists(matchId: string): Promise<boolean> {
	const row = await db
		.select({ id: s.matches.id })
		.from(s.matches)
		.where(eq(s.matches.id, matchId))
		.limit(1);
	return row.length > 0;
}

export async function listMatchesWithDetails(filter?: {
	lanEventId?: number;
	lanSlug?: string;
	map?: string;
}) {
	let targetLanId = filter?.lanEventId;
	if (!targetLanId && filter?.lanSlug) {
		const lan = await db.query.lanEvents.findFirst({
			where: eq(s.lanEvents.slug, filter.lanSlug),
			columns: { id: true },
		});
		if (!lan) return [];
		targetLanId = lan.id;
	}

	const conditions: SQL[] = [];
	if (targetLanId !== undefined) {
		conditions.push(eq(s.matches.lanEventId, targetLanId));
	}
	if (filter?.map) {
		conditions.push(eq(s.matches.map, filter.map));
	}

	return db.query.matches.findMany({
		where: conditions.length > 0 ? and(...conditions) : undefined,
		orderBy: desc(s.matches.playedAt),
		columns: {
			id: true,
			map: true,
			playedAt: true,
		},
		with: {
			teams: {
				orderBy: asc(s.matchTeams.letter),
				columns: {
					id: true,
					matchId: true,
					name: true,
					isWinner: true,
					score: true,
					scoreFirstHalf: true,
					scoreSecondHalf: true,
					currentSide: true,
				},
				with: {
					players: {
						columns: {
							steamId: true,
							nameInDemo: true,
						},
						with: {
							player: {
								columns: {
									steamNickname: true,
									customNickname: true,
									avatarUrl: true,
								},
							},
						},
					},
				},
			},
		},
	});
}

export async function getMatchFullById(matchId: string) {
	return db.query.matches.findFirst({
		where: eq(s.matches.id, matchId),
		with: {
			lanEvent: true,
			teams: {
				orderBy: asc(s.matchTeams.letter),
				with: {
					players: {
						orderBy: [
							desc(s.playerMatchStats.killCount),
							desc(s.playerMatchStats.healthDamage),
						],
						with: {
							player: true,
						},
					},
				},
			},
			duels: true,
			clutches: {
				orderBy: asc(s.clutches.roundNumber),
			},
		},
	});
}

export async function getPlayerMatchHistory(
	steamId: string,
	filter?: MatchScopeFilter,
) {
	const matchConditions = buildMatchFilterConditions(filter);
	const statsConditions: SQL[] = [eq(s.playerMatchStats.steamId, steamId)];

	if (matchConditions.length > 0) {
		const matchingMatchIds = db
			.select({ id: s.matches.id })
			.from(s.matches)
			.innerJoin(s.lanEvents, eq(s.lanEvents.id, s.matches.lanEventId))
			.where(and(...matchConditions));
		statsConditions.push(inArray(s.playerMatchStats.matchId, matchingMatchIds));
	}

	const rows = await db.query.playerMatchStats.findMany({
		where: and(...statsConditions),
		columns: {
			matchId: true,
			killCount: true,
			deathCount: true,
			kast: true,
			hltvRating2: true,
		},
		with: {
			team: {
				columns: {
					id: true,
					isWinner: true,
					score: true,
				},
			},
			match: {
				columns: {
					id: true,
					map: true,
					playedAt: true,
				},
				with: {
					teams: {
						orderBy: asc(s.matchTeams.letter),
						columns: {
							id: true,
							isWinner: true,
							score: true,
						},
					},
				},
			},
		},
	});

	return rows.sort(
		(a, b) => b.match.playedAt.getTime() - a.match.playedAt.getTime(),
	);
}

export async function getPlayerClutches(
	steamId: string,
	filter?: MatchScopeFilter,
) {
	const conditions: SQL[] = [
		eq(s.clutches.clutcherSteamId, steamId),
		...buildMatchFilterConditions(filter),
	];

	return db
		.select({
			id: s.clutches.id,
			matchId: s.clutches.matchId,
			roundNumber: s.clutches.roundNumber,
			opponentCount: s.clutches.opponentCount,
			hasWon: s.clutches.hasWon,
			clutcherSteamId: s.clutches.clutcherSteamId,
			clutcherSurvived: s.clutches.clutcherSurvived,
			clutcherKillCount: s.clutches.clutcherKillCount,
		})
		.from(s.clutches)
		.innerJoin(s.matches, eq(s.matches.id, s.clutches.matchId))
		.innerJoin(s.lanEvents, eq(s.lanEvents.id, s.matches.lanEventId))
		.where(and(...conditions));
}

export async function getPlayerDuels(
	filter: Omit<MatchScopeFilter, "map"> & {
		playerASteamId?: string;
		playerBSteamId?: string;
	},
) {
	const conditions: SQL[] = [...buildMatchFilterConditions(filter)];
	if (filter.playerASteamId) {
		conditions.push(eq(s.playerDuels.playerASteamId, filter.playerASteamId));
	}
	if (filter.playerBSteamId) {
		conditions.push(eq(s.playerDuels.playerBSteamId, filter.playerBSteamId));
	}

	const base = db
		.select({
			id: s.playerDuels.id,
			matchId: s.playerDuels.matchId,
			playerASteamId: s.playerDuels.playerASteamId,
			playerBSteamId: s.playerDuels.playerBSteamId,
			kills: s.playerDuels.kills,
			deaths: s.playerDuels.deaths,
		})
		.from(s.playerDuels)
		.innerJoin(s.matches, eq(s.matches.id, s.playerDuels.matchId))
		.innerJoin(s.lanEvents, eq(s.lanEvents.id, s.matches.lanEventId));

	return conditions.length > 0 ? base.where(and(...conditions)) : base;
}
