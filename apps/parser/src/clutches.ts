import type { DemoFile, NewClutch } from "./types";

export function createClutches(
	data: DemoFile,
	matchId: string,
	rosterIds: Set<string>,
): NewClutch[] {
	const clutches: NewClutch[] = [];
	for (const clutch of data.clutches) {
		if (!rosterIds.has(clutch.clutcherSteamId)) continue;
		clutches.push({
			matchId,
			roundNumber: clutch.roundNumber,
			opponentCount: clutch.opponentCount,
			hasWon: clutch.hasWon,
			clutcherSteamId: clutch.clutcherSteamId,
			clutcherSurvived: clutch.clutcherSurvived,
			clutcherKillCount: clutch.clutcherKillCount,
		});
	}
	return clutches;
}
