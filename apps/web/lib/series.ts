import type { MatchSummaryDTO, PlayerSummaryDTO } from "@repo/contracts";

function pushUniquePlayers(
	target: PlayerSummaryDTO[],
	incoming: PlayerSummaryDTO[],
) {
	incoming.forEach((p) => {
		if (!target.some((tp) => tp.steamId === p.steamId)) target.push(p);
	});
}

export function overlapCount(
	team: PlayerSummaryDTO[],
	roster: PlayerSummaryDTO[],
) {
	const rosterIds = new Set(roster.map((p) => p.steamId));
	let count = 0;
	for (const p of team) if (rosterIds.has(p.steamId)) count++;
	return count;
}

export function isStrongMatch(overlap: number, teamSize: number) {
	return overlap >= 3 || (teamSize > 0 && overlap / teamSize >= 0.6);
}

type SeriesPlayers = {
	teamA: { players: PlayerSummaryDTO[]; score: number };
	teamB: { players: PlayerSummaryDTO[]; score: number };
};

export function findTeams(series: MatchSummaryDTO[]): SeriesPlayers {
	const firstMatch = series[0];
	if (!firstMatch) throw new Error("findTeams: empty series");

	const teamA0 = firstMatch.teams[0];
	const teamB0 = firstMatch.teams[1];
	if (!teamA0 || !teamB0) throw new Error("findTeams: empty teams");

	const playersA: PlayerSummaryDTO[] = teamA0.players.slice();
	const playersB: PlayerSummaryDTO[] = teamB0.players.slice();

	let scoreA = 0;
	let scoreB = 0;

	if (teamA0.isWinner) scoreA++;
	else scoreB++;

	series.slice(1).forEach((match) => {
		const t1 = match.teams[0];
		const t2 = match.teams[1];
		if (!t1 || !t2) return;

		const p1 = t1.players ?? [];
		const p2 = t2.players ?? [];

		const t1A = overlapCount(p1, playersA);
		const t1B = overlapCount(p1, playersB);
		const t2A = overlapCount(p2, playersA);
		const t2B = overlapCount(p2, playersB);

		const t1StrongA = isStrongMatch(t1A, p1.length);
		const t1StrongB = isStrongMatch(t1B, p1.length);
		const t2StrongA = isStrongMatch(t2A, p2.length);
		const t2StrongB = isStrongMatch(t2B, p2.length);

		if (t1StrongA && !t2StrongA) {
			pushUniquePlayers(playersA, p1);
			pushUniquePlayers(playersB, p2);
			if (t1.isWinner) scoreA++;
			else scoreB++;
			return;
		}
		if (t2StrongA && !t1StrongA) {
			pushUniquePlayers(playersA, p2);
			pushUniquePlayers(playersB, p1);
			if (t2.isWinner) scoreA++;
			else scoreB++;
			return;
		}

		if (t1StrongB && !t2StrongB) {
			pushUniquePlayers(playersB, p1);
			pushUniquePlayers(playersA, p2);
			if (t2.isWinner) scoreA++;
			else scoreB++;
			return;
		}
		if (t2StrongB && !t1StrongB) {
			pushUniquePlayers(playersB, p2);
			pushUniquePlayers(playersA, p1);
			if (t1.isWinner) scoreA++;
			else scoreB++;
			return;
		}
	});

	return {
		teamA: { players: playersA, score: scoreA },
		teamB: { players: playersB, score: scoreB },
	};
}

export type AlignedMatchPreview = {
	id: string;
	map: string;
	date: string;
	teamA: { name: string; score: number; isWinner: boolean };
	teamB: { name: string; score: number; isWinner: boolean };
};

export function alignMatchToSeries(
	match: MatchSummaryDTO,
	teamA0: PlayerSummaryDTO[],
	teamB0: PlayerSummaryDTO[],
): AlignedMatchPreview | null {
	const firstTeam = match.teams[0];
	const secondTeam = match.teams[1];
	if (!firstTeam || !secondTeam) return null;

	const p1 = firstTeam.players ?? [];
	const p2 = secondTeam.players ?? [];

	const t1StrongA = isStrongMatch(overlapCount(p1, teamA0), p1.length);
	const t1StrongB = isStrongMatch(overlapCount(p1, teamB0), p1.length);
	const t2StrongA = isStrongMatch(overlapCount(p2, teamA0), p2.length);
	const t2StrongB = isStrongMatch(overlapCount(p2, teamB0), p2.length);

	let teamA = firstTeam;
	let teamB = secondTeam;

	if (t1StrongA && t2StrongB) {
		teamA = firstTeam;
		teamB = secondTeam;
	} else if (t1StrongB && t2StrongA) {
		teamA = secondTeam;
		teamB = firstTeam;
	} else {
		return null;
	}

	return {
		id: match.id,
		map: match.map,
		date: match.date,
		teamA: {
			name: teamA.name,
			score: teamA.score,
			isWinner: teamA.isWinner,
		},
		teamB: {
			name: teamB.name,
			score: teamB.score,
			isWinner: teamB.isWinner,
		},
	};
}
