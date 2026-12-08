const STEAM_PLAYER_SUMMARIES_URL =
	"https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/";
const STEAM_BATCH_SIZE = 100;

type RawSteamPlayerSummary = {
	steamid: string;
	personaname: string;
	avatarfull?: string;
};

type RawSteamApiResponse = {
	response?: {
		players?: RawSteamPlayerSummary[];
	};
};

export type SteamPlayerSummary = {
	steamId: string;
	personaName: string;
	avatarUrl: string | null;
};

export type FetchSteamOptions = {
	apiKey?: string;
	timeoutMs?: number;
	onBatchError?: (error: unknown, batch: string[]) => void;
};

export function getSteamApiKey(override?: string): string | undefined {
	const key = (override ?? process.env.STEAM_API_KEY)?.trim();
	return key ? key : undefined;
}

export async function fetchSteamPlayerSummaries(
	steamIds: string[],
	options?: FetchSteamOptions,
): Promise<SteamPlayerSummary[]> {
	const apiKey = getSteamApiKey(options?.apiKey);
	const uniqueIds = Array.from(new Set(steamIds.filter(Boolean)));
	if (!apiKey || uniqueIds.length === 0) return [];

	const timeoutMs = options?.timeoutMs ?? 5000;
	const results: SteamPlayerSummary[] = [];

	for (let i = 0; i < uniqueIds.length; i += STEAM_BATCH_SIZE) {
		const batch = uniqueIds.slice(i, i + STEAM_BATCH_SIZE);
		const url = `${STEAM_PLAYER_SUMMARIES_URL}?key=${encodeURIComponent(apiKey)}&steamids=${batch.join(",")}`;

		try {
			const response = await fetch(url, {
				signal: AbortSignal.timeout(timeoutMs),
			});
			if (!response.ok) {
				options?.onBatchError?.(
					new Error(`Steam API HTTP ${response.status}`),
					batch,
				);
				continue;
			}

			const data = (await response.json()) as RawSteamApiResponse;
			const players = data.response?.players ?? [];
			for (const p of players) {
				results.push({
					steamId: p.steamid,
					personaName: p.personaname,
					avatarUrl: p.avatarfull || null,
				});
			}
		} catch (error) {
			options?.onBatchError?.(error, batch);
		}
	}

	return results;
}
