import { notFound } from "next/navigation";
import { PlayerProfile } from "@/components/player-profile/PlayerProfile";
import { getPlayerProfile } from "@/features/players/queries";
import { getRanking } from "@/features/ranking/queries";

export const dynamic = "force-dynamic";

export default async function ProfilePage({
	params,
	searchParams,
}: {
	params: Promise<{ id: string }>;
	searchParams: Promise<{ date?: string }>;
}) {
	const { id } = await params;
	const { date } = await searchParams;

	const [profileData, rankingData] = await Promise.all([
		getPlayerProfile(id, { dateLabel: date }),
		getRanking({ dateLabel: date }),
	]);

	if (!profileData) {
		notFound();
	}

	return (
		<div className="py-12 mx-4">
			<PlayerProfile
				profile={profileData}
				playersRanking={rankingData.players}
				playerAmount={rankingData.playerAmount}
				date={date}
			/>
		</div>
	);
}
