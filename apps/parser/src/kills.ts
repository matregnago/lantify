import type { DemoFile, NewKill } from "./types";

export function createKills(
	data: DemoFile,
	matchId: string,
	openingKillIndices: Set<number>,
): NewKill[] {
	return data.kills.map((kill, index) => {
		const assisterSteamId =
			kill.assisterSteamId && kill.assisterSteamId !== "0"
				? kill.assisterSteamId
				: null;

		return {
			matchId,
			roundNumber: kill.roundNumber,
			tick: kill.tick,
			weaponType: kill.weaponType,
			weaponName: kill.weaponName,
			killerSteamId: kill.killerSteamId,
			killerSide: kill.killerSide,
			victimSteamId: kill.victimSteamId,
			victimSide: kill.victimSide,
			assisterSteamId,
			assisterSide: assisterSteamId ? (kill.assisterSide ?? null) : null,
			isAssistedFlash: Boolean(kill.isAssistedFlash),
			isHeadshot: kill.isHeadshot,
			penetratedObjects: kill.penetratedObjects,
			isThroughSmoke: kill.isThroughSmoke,
			isNoScope: kill.isNoScope,
			isKillerAirborne: kill.is_killer_airborne,
			isKillerBlinded: kill.is_killer_blinded,
			isVictimAirborne: kill.is_victim_airborne,
			isVictimBlinded: kill.is_victim_blinded,
			isOpeningKill: openingKillIndices.has(index),
			isTradeKill: kill.isTradeKill,
			isTradeDeath: kill.isTradeDeath,
			distance: kill.distance,
		};
	});
}
