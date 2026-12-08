import { notFound } from "next/navigation";
import { PlayerProfile } from "@/components/player-profile/PlayerProfile";
import { getPlayerProfilePageData } from "@/features/players/queries";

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

	const data = await getPlayerProfilePageData(id, { dateLabel: date });

	if (!data) {
		notFound();
	}

	return (
		<div className="py-12 mx-4">
			<PlayerProfile
				profile={data.profile}
				statRanks={data.statRanks}
				playerAmount={data.playerAmount}
				date={date}
			/>
		</div>
	);
}
