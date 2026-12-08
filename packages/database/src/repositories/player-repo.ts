import { inArray, sql } from "drizzle-orm";
import * as s from "../db/schema";
import { db } from "../index";

export type PlayerIdentityRecord = typeof s.players.$inferSelect;

export function resolveDisplayName(
	player:
		| Pick<PlayerIdentityRecord, "customNickname" | "steamNickname">
		| null
		| undefined,
	fallbackName?: string,
): string {
	return (
		player?.customNickname?.trim() ||
		player?.steamNickname?.trim() ||
		fallbackName ||
		"Unknown"
	);
}

export async function upsertPlayersFromDemo(
	entries: { steamId: string; nameInDemo: string }[],
) {
	if (entries.length === 0) return;

	const uniqueBySteam = new Map<string, string>();
	for (const entry of entries) {
		if (entry.steamId && !uniqueBySteam.has(entry.steamId)) {
			uniqueBySteam.set(entry.steamId, entry.nameInDemo || entry.steamId);
		}
	}

	const values = Array.from(uniqueBySteam.entries()).map(
		([steamId, nameInDemo]) => ({
			steamId,
			steamNickname: nameInDemo,
		}),
	);

	await db.insert(s.players).values(values).onConflictDoNothing({
		target: s.players.steamId,
	});
}

export async function updateSteamProfiles(
	profiles: {
		steamId: string;
		steamNickname: string;
		avatarUrl: string | null;
	}[],
) {
	if (profiles.length === 0) return;

	const deduped = new Map<
		string,
		{ steamId: string; steamNickname: string; avatarUrl: string | null }
	>();
	for (const profile of profiles) {
		if (profile.steamId) {
			deduped.set(profile.steamId, profile);
		}
	}
	if (deduped.size === 0) return;

	const now = new Date();
	const values = Array.from(deduped.values()).map((profile) => ({
		steamId: profile.steamId,
		steamNickname: profile.steamNickname,
		avatarUrl: profile.avatarUrl,
		profileSyncedAt: now,
		updatedAt: now,
	}));

	await db
		.insert(s.players)
		.values(values)
		.onConflictDoUpdate({
			target: s.players.steamId,
			set: {
				steamNickname: sql`excluded.steam_nickname`,
				avatarUrl: sql`excluded.avatar_url`,
				profileSyncedAt: sql`excluded.profile_synced_at`,
				updatedAt: sql`excluded.updated_at`,
			},
		});
}

export async function getPlayersBySteamIds(steamIds: string[]) {
	const uniqueIds = Array.from(new Set(steamIds.filter(Boolean)));
	if (uniqueIds.length === 0) return [];
	return db
		.select()
		.from(s.players)
		.where(inArray(s.players.steamId, uniqueIds));
}
