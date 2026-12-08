import {
	getPlayersBySteamIds,
	resolveDisplayName,
	updateSteamProfiles,
} from "@repo/database";
import {
	type FetchSteamOptions,
	fetchSteamPlayerSummaries,
	getSteamApiKey,
} from "./client";

export type ResolvedPlayerIdentity = {
	steamId: string;
	nickName: string;
	avatarUrl: string | null;
};

export type ResolveIdentitiesOptions = {
	maxAgeHours?: number;
	timeoutMs?: number;
};

const inFlightSteamIds = new Set<string>();

export async function syncSteamProfiles(
	steamIds: string[],
	options?: FetchSteamOptions,
): Promise<number> {
	const profiles = await fetchSteamPlayerSummaries(steamIds, {
		timeoutMs: 8000,
		...options,
	});
	if (profiles.length === 0) return 0;

	await updateSteamProfiles(
		profiles.map((p) => ({
			steamId: p.steamId,
			steamNickname: p.personaName,
			avatarUrl: p.avatarUrl,
		})),
	);

	return profiles.length;
}

export async function resolvePlayerIdentities(
	steamIds: string[],
	options?: ResolveIdentitiesOptions,
): Promise<Map<string, ResolvedPlayerIdentity>> {
	const uniqueIds = Array.from(new Set(steamIds.filter(Boolean)));
	const result = new Map<string, ResolvedPlayerIdentity>();
	if (uniqueIds.length === 0) return result;

	const dbPlayers = await getPlayersBySteamIds(uniqueIds);
	const dbBySteamId = new Map(dbPlayers.map((p) => [p.steamId, p]));

	for (const p of dbPlayers) {
		result.set(p.steamId, {
			steamId: p.steamId,
			nickName: resolveDisplayName(p),
			avatarUrl: p.avatarUrl,
		});
	}

	if (getSteamApiKey()) {
		const maxAgeHours = options?.maxAgeHours ?? 24;
		const cutoff = Date.now() - maxAgeHours * 60 * 60 * 1000;
		const staleIds = uniqueIds.filter((id) => {
			if (inFlightSteamIds.has(id)) return false;
			const row = dbBySteamId.get(id);
			if (!row || !row.profileSyncedAt) return true;
			return row.profileSyncedAt.getTime() < cutoff;
		});

		if (staleIds.length > 0) {
			for (const id of staleIds) inFlightSteamIds.add(id);

			void syncSteamProfiles(staleIds, {
				timeoutMs: options?.timeoutMs ?? 4000,
			})
				.catch(() => {})
				.finally(() => {
					for (const id of staleIds) inFlightSteamIds.delete(id);
				});
		}
	}

	return result;
}
