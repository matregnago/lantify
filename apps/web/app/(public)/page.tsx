import type { MatchSummaryDTO } from "@repo/contracts";
import { MatchPreview } from "@/components/match-list/MatchPreview";
import { SeriesPreview } from "@/components/match-list/SeriesPreview";
import { getMatchesList } from "@/features/matches/queries";
import { alignMatchToSeries, findTeams } from "@/lib/series";

export const dynamic = "force-dynamic";

export default async function Home() {
	const matches: MatchSummaryDTO[] = await getMatchesList();

	const matchMapByMonth = new Map<string, MatchSummaryDTO[]>();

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
	}

	const matchMapEntries = Array.from(matchMapByMonth.entries()).map(
		([month, matchList]) => {
			const seriesTeam = findTeams(matchList);
			const alignedMatches = matchList
				.map((match) =>
					alignMatchToSeries(
						match,
						seriesTeam.teamA.players,
						seriesTeam.teamB.players,
					),
				)
				.filter((m): m is NonNullable<typeof m> => m !== null);

			return {
				month,
				alignedMatches,
				seriesTeam,
			};
		},
	);

	return (
		<div className="max-w-7xl mx-auto py-12">
			<h1 className="text-4xl font-bold text-center md:text-left">Partidas</h1>
			{matches.length === 0 && (
				<p className="text-center md:text-left mt-4 text-muted-foreground">
					Nenhuma partida encontrada.
				</p>
			)}
			<div className="flex flex-col gap-12">
				{matchMapEntries.map(({ month, alignedMatches, seriesTeam }) => (
					<div className="flex flex-col mt-8 md:gap-4 gap-8" key={month}>
						<SeriesPreview month={month} seriesTeam={seriesTeam} />
						{alignedMatches.map((match) => (
							<div key={match.id}>
								<MatchPreview match={match} />
							</div>
						))}
					</div>
				))}
			</div>
		</div>
	);
}
