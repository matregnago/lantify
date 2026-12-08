import type { DemoFile, NewMatch } from "./types";

const MATCHZY_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})_(\d{2})-(\d{2})-(\d{2})/;

const PT_MONTH_SLUGS = [
	"jan",
	"fev",
	"mar",
	"abr",
	"mai",
	"jun",
	"jul",
	"ago",
	"set",
	"out",
	"nov",
	"dez",
] as const;

const PT_MONTH_NAMES = [
	"Janeiro",
	"Fevereiro",
	"Março",
	"Abril",
	"Maio",
	"Junho",
	"Julho",
	"Agosto",
	"Setembro",
	"Outubro",
	"Novembro",
	"Dezembro",
] as const;

export function resolveMatchPlayedAt(
	demoFileName: string,
	fallbackDate: string,
): Date {
	const match = MATCHZY_DATE_REGEX.exec(demoFileName);
	if (match) {
		const [, year, month, day, hour, minute, second] = match;
		const parsed = new Date(
			`${year}-${month}-${day}T${hour}:${minute}:${second}-03:00`,
		);
		if (!Number.isNaN(parsed.getTime())) {
			return parsed;
		}
	}

	const fallback = new Date(fallbackDate);
	return Number.isNaN(fallback.getTime()) ? new Date() : fallback;
}

export function deriveDefaultLanMeta(playedAt: Date): {
	slug: string;
	name: string;
} {
	const monthIndex = playedAt.getMonth();
	const year = playedAt.getFullYear();
	const monthSlug = PT_MONTH_SLUGS[monthIndex] ?? "lan";
	const monthName = PT_MONTH_NAMES[monthIndex] ?? "LAN";
	return {
		slug: `lan-${monthSlug}-${year}`,
		name: `LAN ${monthName} ${year}`,
	};
}

export function createMatch(
	data: DemoFile,
	lanEventId: number,
	playedAt: Date,
	tickrate: number,
): NewMatch {
	return {
		id: data.checksum,
		lanEventId,
		map: data.mapName,
		playedAt,
		totalRounds: data.rounds.length,
		tickrate,
		demoFileName: data.demoFileName,
	};
}
