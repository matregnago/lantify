import {
	and,
	asc,
	avg,
	count,
	countDistinct,
	DrizzleQueryError,
	desc,
	eq,
	gt,
	gte,
	inArray,
	isNotNull,
	lte,
	ne,
	or,
	SQL,
	sql,
	sum,
} from "drizzle-orm";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import * as pgCore from "drizzle-orm/pg-core";
import { Pool } from "pg";
import * as schema from "./db/schema";

export type Database = NodePgDatabase<typeof schema>;

const globalForDb = globalThis as unknown as {
	__lantifyPgPool?: Pool;
	__lantifyDb?: Database;
};

export function getDb(): Database {
	if (!globalForDb.__lantifyDb) {
		const connectionString = process.env.DATABASE_URL;
		if (!connectionString) {
			throw new Error("DATABASE_URL is not set");
		}
		const pool =
			globalForDb.__lantifyPgPool ??
			new Pool({
				connectionString,
				max: 10,
			});
		globalForDb.__lantifyPgPool = pool;
		globalForDb.__lantifyDb = drizzle(pool, { schema });
	}
	return globalForDb.__lantifyDb;
}

export const db: Database = new Proxy({} as Database, {
	get(_target, prop, receiver) {
		const instance = getDb();
		const value = Reflect.get(instance, prop, receiver);
		return typeof value === "function" ? value.bind(instance) : value;
	},
});

export const alias = pgCore.alias;
export const unionAll = pgCore.unionAll;

export {
	eq,
	asc,
	desc,
	avg,
	sum,
	sql,
	count,
	and,
	inArray,
	countDistinct,
	gte,
	lte,
	ne,
	isNotNull,
	gt,
	or,
	SQL,
	DrizzleQueryError,
};
