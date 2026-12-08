import "server-only";
import type {
	ClutchDTO,
	MatchDataDTO,
	MatchDTO,
	TeamDTO,
} from "@repo/contracts";
import { getMatchFullById, listMatchesWithDetails } from "@repo/database";
import {
	type ResolvedPlayerIdentity,
	resolvePlayerIdentities,
} from "@repo/steam";
import { mapDuelRow, mapPlayerRowToDTO, mapTeamRecord } from "../mappers";

type ListedMatchRow = Awaited<
	ReturnType<typeof listMatchesWithDetails>
>[number];

function mapTeamRowToDTO(
	team: ListedMatchRow["teams"][number],
	identities: Map<string, ResolvedPlayerIdentity>,
): TeamDTO {
	return {
		...mapTeamRecord(team),
		players: team.players.map((p) =>
			mapPlayerRowToDTO(p, identities.get(p.steamId)),
		),
	};
}

export async function getMatchesList(filter?: {
	lanEventId?: number;
	lanSlug?: string;
	map?: string;
}): Promise<MatchDTO[]> {
	const matches = await listMatchesWithDetails(filter);
	const steamIds = matches.flatMap((m) =>
		m.teams.flatMap((t) => t.players.map((p) => p.steamId)),
	);
	const identities = await resolvePlayerIdentities(steamIds);

	return matches.map((match) => ({
		id: match.id,
		map: match.map,
		date: match.playedAt.toISOString(),
		teams: match.teams.map((t) => mapTeamRowToDTO(t, identities)),
	}));
}

export async function getMatchDetail(
	matchId: string,
): Promise<MatchDataDTO | null> {
	const match = await getMatchFullById(matchId);
	if (!match) return null;

	const steamIds = match.teams.flatMap((t) => t.players.map((p) => p.steamId));
	const identities = await resolvePlayerIdentities(steamIds);

	const clutches: ClutchDTO[] = match.clutches.map((c) => ({
		id: c.id,
		matchId: c.matchId,
		roundNumber: c.roundNumber,
		opponentCount: c.opponentCount,
		hasWon: c.hasWon,
		clutcherSteamId: c.clutcherSteamId,
		clutcherSurvived: c.clutcherSurvived,
		clutcherKillCount: c.clutcherKillCount,
	}));

	return {
		id: match.id,
		map: match.map,
		date: match.playedAt.toISOString(),
		teams: match.teams.map((t) => mapTeamRowToDTO(t, identities)),
		duels: match.duels.map(mapDuelRow),
		clutches,
	};
}
