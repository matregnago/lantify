import type { DemoFile, NewDuel } from "./types";

type DuelsMap = Map<string, Map<string, NewDuel>>;

export function createDuels(data: DemoFile, matchId: string): NewDuel[] {
	const duelsMap: DuelsMap = new Map();
	const playerIds = Object.keys(data.players).map(String);
	const rosterSet = new Set(playerIds);

	for (const playerA of playerIds) {
		const map = new Map<string, NewDuel>();
		for (const playerB of playerIds) {
			if (playerA === playerB) continue;
			map.set(playerB, {
				matchId,
				playerASteamId: playerA,
				playerBSteamId: playerB,
				kills: 0,
				deaths: 0,
			});
		}
		duelsMap.set(playerA, map);
	}

	for (const kill of data.kills) {
		const killerId = kill.killerSteamId;
		const victimId = kill.victimSteamId;

		if (
			kill.killerSide !== kill.victimSide &&
			killerId !== victimId &&
			rosterSet.has(killerId) &&
			rosterSet.has(victimId)
		) {
			const killerDuel = duelsMap.get(killerId)?.get(victimId);
			const victimDuel = duelsMap.get(victimId)?.get(killerId);
			if (killerDuel) killerDuel.kills += 1;
			if (victimDuel) victimDuel.deaths += 1;
		}
	}

	return Array.from(duelsMap.values()).flatMap((duel) =>
		Array.from(duel.values()),
	);
}
