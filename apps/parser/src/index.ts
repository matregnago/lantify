import "./bootstrap";
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";
import {
	analyzeDemo,
	DemoSource,
	ExportFormat,
} from "@akiver/cs-demo-analyzer";
import { saveDemoData } from "./save-demo-data.js";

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
			"skip-demo-parse": {
				type: "boolean",
			},
			concurrency: {
				type: "string",
				default: "3",
			},
		},
		strict: true,
		allowPositionals: true,
	});
	const concurrency = Math.max(1, Number(values.concurrency) || 3);
	const demosFolderPath = join(import.meta.dir, "../demos");
	const outputFolderPath = join(import.meta.dir, "../output");

	if (!values["skip-demo-parse"]) {
		const files = (await readdir(demosFolderPath))
			.filter((f) => f.endsWith(".dem"))
			.sort();

		await runWithConcurrency(files, concurrency, async (file) => {
			const demoPath = join(demosFolderPath, file);
			const demoName = file.replace(/\.dem$/i, "");
			const jsonOutputPath = join(outputFolderPath, `${demoName}.json`);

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

			try {
				console.log(
					`Parse da demo ${file} concluído. Salvando dados no banco...`,
				);
				await saveDemoData(jsonOutputPath);
			} catch (error) {
				console.error(`Erro ao salvar dados da demo ${file} no banco:`, error);
			}
		});
	} else {
		const files = (await readdir(outputFolderPath))
			.filter((f) => f.endsWith(".json"))
			.sort();

		await runWithConcurrency(files, concurrency, async (file) => {
			const jsonPath = join(outputFolderPath, file);
			try {
				await saveDemoData(jsonPath);
			} catch (error) {
				console.error(`Erro ao salvar ${file}:`, error);
			}
		});
	}

	process.exit(0);
}

main().catch((error) => {
	console.error("Erro fatal no parser:", error);
	process.exit(1);
});
