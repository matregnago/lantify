import type { DemoFile, NewRound } from "./types";

export function createRounds(
	data: DemoFile,
	matchId: string,
	teamAId: number,
	teamBId: number,
	pistolRoundNumbers: Set<number>,
): NewRound[] {
	return data.rounds.map((round) => {
		const winnerTeamId =
			round.winnerName === round.teamAName ? teamAId : teamBId;

		return {
			matchId,
			number: round.number,
			isPistol: pistolRoundNumbers.has(round.number),
			startTick: round.startTick,
			freezeTimeEndTick: round.freezeTimeEndTick,
			endTick: round.endTick,
			endOfficiallyTick: round.endOfficiallyTick,
			overtimeNumber: round.overtimeNumber,
			teamAId,
			teamBId,
			winnerTeamId,
			teamAScore: round.teamAScore,
			teamBScore: round.teamBScore,
			teamASide: round.teamASide,
			teamBSide: round.teamBSide,
			teamAEquipmentValue: round.teamAEquipmentValue,
			teamBEquipmentValue: round.teamBEquipmentValue,
			teamAMoneySpent: round.teamAMoneySpent,
			teamBMoneySpent: round.teamBmoneySpent,
			teamAEconomyType: round.teamAEconomyType,
			teamBEconomyType: round.teamBEconomyType,
			teamAStartMoney: round.teamAStartMoney,
			teamBStartMoney: round.teamBStartMoney,
			duration: round.duration,
			endReason: round.endReason,
			winnerSide: round.winnerSide,
		};
	});
}
