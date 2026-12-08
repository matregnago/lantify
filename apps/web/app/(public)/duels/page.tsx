import type {
	DuelDTO,
	MatchSummaryDTO,
	PlayerSummaryDTO,
} from "@repo/contracts";
import { getPlayerDuels } from "@repo/database";
import { DuelsCompleteTable } from "@/components/duels/DuelsCompleteTable";
import { mapDuelRow } from "@/features/mappers";
import { getMatchesList } from "@/features/matches/queries";

export const dynamic = "force-dynamic";

export default async function DuelsPage() {
	const matches: MatchSummaryDTO[] = await getMatchesList();

	const matchMapByMonth = new Map<string, MatchSummaryDTO[]>();
	const playersMap = new Map<string, PlayerSummaryDTO>();

	for (const match of matches) {
		const month = new Date(match.date).toLocaleString("en-GB", {
			month: "short",
			year: "numeric",
		});

		const list = matchMapByMonth.get(month);
		if (list) {
			list.push(match);
		} else {
			matchMapByMonth.set(month, [match]);
		}

		for (const team of match.teams) {
			for (const player of team.players) {
				if (player.steamId && !playersMap.has(player.steamId)) {
					playersMap.set(player.steamId, player);
				}
			}
		}
	}

	const initialPlayers = Array.from(playersMap.values());
	const initialPlayerId = initialPlayers[0]?.steamId ?? null;
	const initialDuels: DuelDTO[] = initialPlayerId
		? (await getPlayerDuels({ playerASteamId: initialPlayerId })).map(
				mapDuelRow,
			)
		: [];

	return (
		<div className="py-12 mx-4">
			<div className="max-w-7xl mx-auto flex flex-col gap-8">
				<h1 className="text-4xl font-bold text-center md:text-left">Duelos</h1>

				<DuelsCompleteTable
					matchMapByMonth={matchMapByMonth}
					initialPlayers={initialPlayers}
					initialPlayerId={initialPlayerId}
					initialDuels={initialDuels}
				/>
			</div>
		</div>
	);
}
