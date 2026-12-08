import { eq, type SQL, sql } from "drizzle-orm";
import * as s from "../db/schema";

export type MatchScopeFilter = {
	lanEventId?: number;
	lanSlug?: string;
	map?: string;
	dateLabel?: string;
};

export function buildMatchFilterConditions(filter?: MatchScopeFilter): SQL[] {
	const conditions: SQL[] = [];
	if (!filter) return conditions;

	if (filter.lanEventId !== undefined) {
		conditions.push(eq(s.matches.lanEventId, filter.lanEventId));
	}
	if (filter.lanSlug) {
		conditions.push(eq(s.lanEvents.slug, filter.lanSlug));
	}
	if (filter.map) {
		conditions.push(eq(s.matches.map, filter.map));
	}
	if (filter.dateLabel && filter.dateLabel !== "all") {
		conditions.push(
			sql`to_char(${s.matches.playedAt}, 'Mon YYYY') = ${filter.dateLabel}`,
		);
	}

	return conditions;
}
