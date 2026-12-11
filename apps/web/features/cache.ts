import "server-only";
import { unstable_cache } from "next/cache";

export const CACHE_REVALIDATE_SECONDS = 60 * 60 * 24; // 24h fallback; invalidated on-demand via /api/revalidate

export const CACHE_TAGS = {
	matches: "matches",
	ranking: "ranking",
	players: "players",
	duels: "duels",
} as const;

export const ALL_CACHE_TAGS: readonly string[] = Object.values(CACHE_TAGS);

export function matchTag(matchId: string): string {
	return `match:${matchId}`;
}

export function playerTag(steamId: string): string {
	return `player:${steamId}`;
}

export function lanTag(lanSlug: string): string {
	return `lan:${lanSlug}`;
}

export function dateTag(dateLabel: string): string {
	return `date:${dateLabel.trim().toLowerCase()}`;
}

export function withNextCache<T>(
	keyParts: string[],
	tags: string[],
	fn: () => Promise<T>,
	revalidate: number = CACHE_REVALIDATE_SECONDS,
): Promise<T> {
	const uniqueTags = Array.from(new Set(tags.filter(Boolean)));
	return unstable_cache(fn, keyParts, {
		tags: uniqueTags,
		revalidate,
	})();
}
