import "server-only";
import type {
	ClutchDTO,
	MatchDataDTO,
	MatchSummaryDTO,
	TeamDTO,
} from "@repo/contracts";
import {
	getMatchFullById,
	listMatchesWithDetails,
	resolveDisplayName,
} from "@repo/database";
import {
	type ResolvedPlayerIdentity,
	resolvePlayerIdentities,
} from "@repo/steam";
import { CACHE_TAGS, lanTag, matchTag, withNextCache } from "../cache";
import { mapDuelRow, mapPlayerRowToDTO, mapTeamRecord } from "../mappers";

type FullMatchRow = NonNullable<Awaited<ReturnType<typeof getMatchFullById>>>;

function mapTeamRowToDTO(
	team: FullMatchRow["teams"][number],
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
}): Promise<MatchSummaryDTO[]> {
	const tags: string[] = [CACHE_TAGS.matches];
	if (filter?.lanSlug) tags.push(lanTag(filter.lanSlug));

	const keyParts = [
		"matches-list",
		String(filter?.lanEventId ?? "all"),
		filter?.lanSlug ?? "all",
		filter?.map ?? "all",
	];

	return withNextCache(keyParts, tags, async () => {
		const matches = await listMatchesWithDetails(filter);
		const steamIds = matches.flatMap((m) =>
			m.teams.flatMap((t) => t.players.map((p) => p.steamId)),
		);
		const identities = await resolvePlayerIdentities(steamIds);

		return matches.map((match) => ({
			id: match.id,
			map: match.map,
			date: match.playedAt.toISOString(),
			teams: match.teams.map((t) => ({
				...mapTeamRecord(t),
				players: t.players.map((p) => {
					const identity = identities.get(p.steamId);
					return {
						steamId: p.steamId,
						name:
							identity?.nickName ?? resolveDisplayName(p.player, p.nameInDemo),
						avatarUrl: identity?.avatarUrl ?? p.player?.avatarUrl ?? null,
					};
				}),
			})),
		}));
	});
}

export async function getMatchDetail(
	matchId: string,
): Promise<MatchDataDTO | null> {
	return withNextCache(
		["match-detail", matchId],
		[CACHE_TAGS.matches, matchTag(matchId)],
		async () => {
			const match = await getMatchFullById(matchId);
			if (!match) return null;

			const steamIds = match.teams.flatMap((t) =>
				t.players.map((p) => p.steamId),
			);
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
		},
	);
}
