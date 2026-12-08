import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./db/schema";

export type Database = NodePgDatabase<typeof schema>;

const globalForDb = globalThis as unknown as {
	__lantifyPgPool?: Pool;
};

let cachedDb: Database | undefined;

export function getDb(): Database {
	if (!cachedDb) {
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
		cachedDb = drizzle(pool, { schema });
	}
	return cachedDb;
}

export const db: Database = new Proxy({} as Database, {
	get(_target, prop, receiver) {
		const instance = getDb();
		const value = Reflect.get(instance, prop, receiver);
		return typeof value === "function" ? value.bind(instance) : value;
	},
});

export * from "./repositories";
