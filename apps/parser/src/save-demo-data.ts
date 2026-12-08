import {
	db,
	findOrCreateLanEvent,
	matchExists,
	upsertPlayersFromDemo,
} from "@repo/database";
import * as schema from "@repo/database/schema";
import { type DemoMatchInput, extractMatchMetricsFromDemo } from "@repo/stats";
import JSONbig from "json-bigint";
import { createClutches } from "./clutches";
import { createDuels } from "./duels";
import { createKills } from "./kills";
import {
	createMatch,
	deriveDefaultLanMeta,
	resolveMatchPlayedAt,
} from "./match";
import { createRounds } from "./rounds";
import { createTeams, mapTeamsByLetter } from "./teams";
import type {
	DemoFile,
	NewPlayerMatchStats,
	NewPlayerMatchWeaponStats,
} from "./types";

export type SaveDemoOptions = {
	lanSlug?: string;
	lanName?: string;
};

export type SaveDemoResult =
	| { status: "skipped"; matchId: string; demoFileName: string }
	| {
			status: "inserted";
			matchId: string;
			demoFileName: string;
			lanSlug: string;
			steamIds: string[];
	  };

function adaptDemoToStatsInput(data: DemoFile): DemoMatchInput {
	return {
		tickrate: data.tickrate,
		winner: data.winner,
		teamA: data.teamA,
		teamB: data.teamB,
		players: data.players,
		rounds: data.rounds.map((r) => ({
			...r,
			teamBMoneySpent: r.teamBmoneySpent,
		})),
		kills: data.kills.map((k) => ({
			roundNumber: k.roundNumber,
			tick: k.tick,
			weaponType: k.weaponType,
			weaponName: k.weaponName,
			killerSteamId: k.killerSteamId,
			killerSide: k.killerSide,
			killerTeamName: k.killerTeamName,
			victimSteamId: k.victimSteamId,
			victimSide: k.victimSide,
			victimTeamName: k.victimTeamName,
			assisterSteamId: k.assisterSteamId,
			assisterSide: k.assisterSide,
			assisterTeamName: k.assisterTeamName,
			isAssistedFlash: k.isAssistedFlash,
			isHeadshot: k.isHeadshot,
			penetratedObjects: k.penetratedObjects,
			isThroughSmoke: k.isThroughSmoke,
			isNoScope: k.isNoScope,
			isKillerAirborne: k.is_killer_airborne,
			isKillerBlinded: k.is_killer_blinded,
			isVictimAirborne: k.is_victim_airborne,
			isVictimBlinded: k.is_victim_blinded,
			isTradeKill: k.isTradeKill,
			isTradeDeath: k.isTradeDeath,
			distance: k.distance,
		})),
		damages: data.damages,
		shots: data.shots,
		playersFlashed: data.playersFlashed,
		clutches: data.clutches,
	};
}

async function insertChunked<T>(
	rows: T[],
	insertFn: (chunk: T[]) => Promise<unknown>,
	chunkSize = 500,
) {
	for (let i = 0; i < rows.length; i += chunkSize) {
		await insertFn(rows.slice(i, i + chunkSize));
	}
}

export async function saveDemoData(
	fileName: string,
	options: SaveDemoOptions = {},
): Promise<SaveDemoResult> {
	const raw = await Bun.file(fileName).text();
	const data = JSONbig({ storeAsString: true }).parse(raw) as DemoFile;

	if (!data || !data.checksum) {
		throw new Error(`Arquivo JSON de demo inválido: ${fileName}`);
	}

	if (await matchExists(data.checksum)) {
		console.log(`Partida já existe no banco (ignorada): ${data.demoFileName}`);
		return {
			status: "skipped",
			matchId: data.checksum,
			demoFileName: data.demoFileName,
		};
	}

	const playedAt = resolveMatchPlayedAt(data.demoFileName, data.date);
	const defaultLan = deriveDefaultLanMeta(playedAt);
	const lanSlug = options.lanSlug?.trim() || defaultLan.slug;
	const lanName = options.lanName?.trim() || defaultLan.name;

	const lanEvent = await findOrCreateLanEvent({
		slug: lanSlug,
		name: lanName,
		startedAt: playedAt,
		endedAt: playedAt,
	});

	const extracted = extractMatchMetricsFromDemo(adaptDemoToStatsInput(data));
	const matchData = createMatch(
		data,
		lanEvent.id,
		playedAt,
		extracted.tickrate,
	);

	const rosterEntries = Object.entries(data.players).map(([steamId, p]) => ({
		steamId,
		nameInDemo: p.name,
	}));
	const rosterIds = new Set(rosterEntries.map((r) => r.steamId));

	await upsertPlayersFromDemo(rosterEntries);

	await db.transaction(async (tx) => {
		await tx.insert(schema.matches).values(matchData);

		const teamRows = createTeams(data, matchData.id);
		const insertedTeams = await tx
			.insert(schema.matchTeams)
			.values(teamRows)
			.returning({
				id: schema.matchTeams.id,
				letter: schema.matchTeams.letter,
				name: schema.matchTeams.name,
			});

		const teamIdByLetter = mapTeamsByLetter(insertedTeams);
		const teamAId = teamIdByLetter.get(data.teamA.letter || "A");
		const teamBId = teamIdByLetter.get(data.teamB.letter || "B");

		if (teamAId === undefined || teamBId === undefined) {
			throw new Error(`Falha ao mapear times da partida ${data.demoFileName}`);
		}

		const playerStatsRows: NewPlayerMatchStats[] = extracted.playerStats.map(
			(ps) => {
				const teamId = teamIdByLetter.get(ps.teamLetter);
				if (teamId === undefined) {
					throw new Error(
						`Time ${ps.teamLetter} não encontrado para jogador ${ps.steamId}`,
					);
				}
				const { teamLetter: _unused, ...rest } = ps;
				return {
					matchId: matchData.id,
					teamId,
					...rest,
				};
			},
		);

		const weaponStatsRows: NewPlayerMatchWeaponStats[] = extracted.weaponStats
			.filter((w) => rosterIds.has(w.steamId))
			.map((w) => ({
				matchId: matchData.id,
				...w,
			}));

		const roundsRows = createRounds(
			data,
			matchData.id,
			teamAId,
			teamBId,
			extracted.pistolRoundNumbers,
		);
		const killsRows = createKills(
			data,
			matchData.id,
			extracted.openingKillIndices,
		);
		const clutchesRows = createClutches(data, matchData.id, rosterIds);
		const duelsRows = createDuels(data, matchData.id);

		await insertChunked(playerStatsRows, (chunk) =>
			tx.insert(schema.playerMatchStats).values(chunk),
		);
		await insertChunked(weaponStatsRows, (chunk) =>
			tx.insert(schema.playerMatchWeaponStats).values(chunk),
		);
		await insertChunked(roundsRows, (chunk) =>
			tx.insert(schema.rounds).values(chunk),
		);
		await insertChunked(killsRows, (chunk) =>
			tx.insert(schema.kills).values(chunk),
		);
		await insertChunked(clutchesRows, (chunk) =>
			tx.insert(schema.clutches).values(chunk),
		);
		await insertChunked(duelsRows, (chunk) =>
			tx.insert(schema.playerDuels).values(chunk),
		);
	});

	console.log(
		`Demo salva com sucesso: ${data.demoFileName} (LAN: ${lanEvent.slug}, ${extracted.totalRounds} rounds)`,
	);

	return {
		status: "inserted",
		matchId: matchData.id,
		demoFileName: data.demoFileName,
		lanSlug: lanEvent.slug,
		steamIds: Array.from(rosterIds),
	};
}
