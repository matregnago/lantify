import { notFound } from "next/navigation";
import { PlayersRankingTable } from "@/components/ranking/PlayersRankingTable";
import { getRanking } from "@/features/ranking/queries";

export const dynamic = "force-dynamic";

export default async function MainRankingPage() {
	const { players, playerAmount, totalMatches } = await getRanking();

	if (!players) {
		notFound();
	}

	return (
		<div className="max-w-7xl mx-auto my-12">
			<h1 className="text-4xl font-bold text-center md:text-left">Ranking</h1>
			<p className="text-sm text-muted-foreground text-center md:text-left">
				{playerAmount} jogadores · {totalMatches}{" "}
				{totalMatches === 1 ? "partida" : "partidas"}
			</p>

			<div className="flex flex-col w-full mt-8">
				<PlayersRankingTable players={players} playerAmount={playerAmount} />
			</div>
		</div>
	);
}
