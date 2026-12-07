export type SteamPlayer = {
	personaname: string;
	avatarfull: string;
	steamid: string;
};

type SteamApiResponse = {
	response?: {
		players?: SteamPlayer[];
	};
};

export function getSteamIdentity(
	steamId: string,
	steamData: SteamPlayer[],
): { nickName: string | null; avatarUrl: string | null } {
	const steam = steamData.find((s) => s.steamid === steamId);

	return {
		nickName: steam?.personaname ?? null,
		avatarUrl: steam?.avatarfull ?? null,
	};
}

export async function fetchSteamProfiles(
	steamIds: string[],
): Promise<SteamPlayer[]> {
	const uniqueIds = Array.from(
		new Set(steamIds.filter((id) => typeof id === "string" && id.length > 0)),
	);

	if (uniqueIds.length === 0) return [];

	const apiKey = process.env.STEAM_API_KEY;
	if (!apiKey) return [];

	const steamIdsToFetch = uniqueIds.join(",");
	const url = `https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/?key=${apiKey}&steamids=${steamIdsToFetch}`;

	try {
		const response = await fetch(url, {
			next: { revalidate: 43200 },
		});
		if (!response.ok) {
			return [];
		}

		const data = (await response.json()) as SteamApiResponse;
		return data.response?.players ?? [];
	} catch {
		return [];
	}
}
