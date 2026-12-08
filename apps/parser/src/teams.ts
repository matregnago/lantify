import type { DemoFile, NewMatchTeam } from "./types";

export function createTeams(data: DemoFile, matchId: string): NewMatchTeam[] {
	const firstRound = data.rounds[0];

	const scoreOvertimeA = Math.max(
		0,
		data.teamA.score - data.teamA.scoreFirstHalf - data.teamA.scoreSecondHalf,
	);
	const scoreOvertimeB = Math.max(
		0,
		data.teamB.score - data.teamB.scoreFirstHalf - data.teamB.scoreSecondHalf,
	);

	const teamAData: NewMatchTeam = {
		matchId,
		letter: data.teamA.letter || "A",
		name: data.teamA.name,
		isWinner: data.winner.letter === data.teamA.letter,
		score: data.teamA.score,
		scoreFirstHalf: data.teamA.scoreFirstHalf,
		scoreSecondHalf: data.teamA.scoreSecondHalf,
		scoreOvertime: scoreOvertimeA,
		startSide: firstRound?.teamASide ?? data.teamA.currentSide,
		currentSide: data.teamA.currentSide,
	};

	const teamBData: NewMatchTeam = {
		matchId,
		letter: data.teamB.letter || "B",
		name: data.teamB.name,
		isWinner: data.winner.letter === data.teamB.letter,
		score: data.teamB.score,
		scoreFirstHalf: data.teamB.scoreFirstHalf,
		scoreSecondHalf: data.teamB.scoreSecondHalf,
		scoreOvertime: scoreOvertimeB,
		startSide: firstRound?.teamBSide ?? data.teamB.currentSide,
		currentSide: data.teamB.currentSide,
	};

	return [teamAData, teamBData];
}

type InsertedTeam = {
	id: number;
	letter: string;
	name: string;
};

export function mapTeamsByLetter(teams: InsertedTeam[]): Map<string, number> {
	const map = new Map<string, number>();
	for (const team of teams) {
		map.set(team.letter, team.id);
	}
	return map;
}
