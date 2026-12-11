import "./bootstrap";
import { readdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import {
	analyzeDemo,
	DemoSource,
	ExportFormat,
} from "@akiver/cs-demo-analyzer";
import { syncSteamProfiles } from "@repo/steam";
import { type SaveDemoResult, saveDemoData } from "./save-demo-data";

async function runWithConcurrency<T>(
	items: T[],
	concurrency: number,
	worker: (item: T) => Promise<void>,
) {
	let index = 0;
	const runners = Array.from(
		{ length: Math.min(concurrency, items.length) },
		async () => {
			while (index < items.length) {
				const current = items[index++];
				if (current !== undefined) {
					await worker(current);
				}
			}
		},
	);
	await Promise.all(runners);
}

async function main() {
	const { values } = parseArgs({
		args: Bun.argv,
		options: {
			"skip-demo-parse": { type: "boolean", default: false },
			concurrency: { type: "string", default: "3" },
			lan: { type: "string" },
			"lan-name": { type: "string" },
			dir: { type: "string" },
			"no-steam-sync": { type: "boolean", default: false },
			"no-revalidate": { type: "boolean", default: false },
		},
		strict: true,
		allowPositionals: true,
	});

	const concurrency = Math.max(1, Number(values.concurrency) || 3);
	const demosFolderPath = values.dir
		? resolve(values.dir)
		: join(import.meta.dir, "../demos");
	const outputFolderPath = join(import.meta.dir, "../output");

	const saveOpts = {
		lanSlug: values.lan,
		lanName: values["lan-name"],
	};

	const results: SaveDemoResult[] = [];
	let failed = 0;

	if (!values["skip-demo-parse"]) {
		const files = (await readdir(demosFolderPath))
			.filter((f) => f.endsWith(".dem"))
			.sort();

		console.log(
			`Encontradas ${files.length} demos em ${demosFolderPath} (concorrência: ${concurrency}).`,
		);

		await runWithConcurrency(files, concurrency, async (file) => {
			const demoPath = join(demosFolderPath, file);
			const demoName = file.replace(/\.dem$/i, "");
			const jsonOutputPath = join(outputFolderPath, `${demoName}.json`);

			try {
				await analyzeDemo({
					demoPath,
					outputFolderPath,
					format: ExportFormat.JSON,
					source: DemoSource.MatchZy,
					analyzePositions: false,
					minify: false,
					onStderr: console.error,
					onStdout: console.log,
					onStart: () => {
						console.log(`Fazendo o parse da demo ${file}...`);
					},
				});

				const res = await saveDemoData(jsonOutputPath, saveOpts);
				results.push(res);
			} catch (error) {
				failed += 1;
				console.error(`Erro ao processar demo ${file}:`, error);
			}
		});
	} else {
		const jsonFolderPath = values.dir ? resolve(values.dir) : outputFolderPath;
		const files = (await readdir(jsonFolderPath))
			.filter((f) => f.endsWith(".json"))
			.sort();

		console.log(
			`Encontrados ${files.length} JSONs em ${jsonFolderPath} (concorrência: ${concurrency}).`,
		);

		await runWithConcurrency(files, concurrency, async (file) => {
			const jsonPath = join(jsonFolderPath, file);
			try {
				const res = await saveDemoData(jsonPath, saveOpts);
				results.push(res);
			} catch (error) {
				failed += 1;
				console.error(`Erro ao salvar ${file}:`, error);
			}
		});
	}

	const inserted = results.filter((r) => r.status === "inserted");
	const skipped = results.filter((r) => r.status === "skipped");

	if (!values["no-steam-sync"] && inserted.length > 0) {
		const allSteamIds = inserted.flatMap((r) => r.steamIds);
		const synced = await syncSteamProfiles(allSteamIds, {
			onBatchError: (error) => {
				console.warn(
					"Falha ao sincronizar lote de perfis na Steam API:",
					error,
				);
			},
		});
		if (synced > 0) {
			console.log(`Perfis Steam sincronizados: ${synced}`);
		}
	}

	if (!values["no-revalidate"] && inserted.length > 0) {
		await triggerWebRevalidation(inserted);
	}

	console.log(
		`\nResumo: ${inserted.length} inseridas · ${skipped.length} já existentes · ${failed} falhas`,
	);
	process.exit(failed > 0 ? 1 : 0);
}

async function triggerWebRevalidation(
	inserted: Extract<SaveDemoResult, { status: "inserted" }>[],
) {
	const appUrl = process.env.APP_URL?.trim().replace(/\/+$/, "");
	const secret = process.env.REVALIDATE_SECRET?.trim();
	if (!appUrl || !secret) return;

	const tags = Array.from(
		new Set([
			"matches",
			"ranking",
			"players",
			"duels",
			...inserted.map((r) => `lan:${r.lanSlug}`),
			...inserted.map((r) => `match:${r.matchId}`),
		]),
	);

	try {
		const res = await fetch(`${appUrl}/api/revalidate`, {
			method: "POST",
			headers: {
				Authorization: `Bearer ${secret}`,
				"Content-Type": "application/json",
			},
			body: JSON.stringify({ tags }),
			signal: AbortSignal.timeout(5000),
		});

		if (res.ok) {
			console.log(`Cache web revalidado (${tags.length} tags).`);
		} else {
			console.warn(`Aviso: falha ao revalidar cache web (HTTP ${res.status}).`);
		}
	} catch (error) {
		console.warn(
			"Aviso: não foi possível contatar /api/revalidate:",
			error instanceof Error ? error.message : error,
		);
	}
}

main().catch((error) => {
	console.error("Erro fatal no parser:", error);
	process.exit(1);
});
