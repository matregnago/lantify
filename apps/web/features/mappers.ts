import "server-only";
import type {
	DuelDTO,
	PlayerDTO,
	PlayerMatchRecordDTO,
	TeamRecordDTO,
} from "@repo/contracts";
import { resolveDisplayName } from "@repo/database";
import { safeDivide } from "@repo/stats";
import type { ResolvedPlayerIdentity } from "@repo/steam";

type PlayerMatchStatsRow = {
	id: number;
	steamId: string;
	matchId: string;
	teamId: number;
	nameInDemo: string;
	score: number;
	mvpCount: number;
	winCount: number;
	crosshairShareCode: string | null;
	color: number;
	roundsPlayed: number;
	killCount: number;
	deathCount: number;
	assistCount: number;
	kast: number;
	bombDefusedCount: number;
	bombPlantedCount: number;
	healthDamage: number;
	armorDamage: number;
	utilityDamage: number;
	headshotCount: number;
	openingKills: number;
	openingDeaths: number;
	openingDeathsTraded: number;
	tradeDeaths: number;
	tradeKills: number;
	oneKillCount: number;
	twoKillCount: number;
	threeKillCount: number;
	fourKillCount: number;
	fiveKillCount: number;
	hltvRating: number;
	hltvRating2: number;
	totalFlashes: number;
	totalSmokes: number;
	totalMolotovs: number;
	totalHes: number;
	flashAssists: number;
	enemiesFlashed: number;
	enemiesBlindTime: number;
	selfFlashed: number;
	selfBlindTime: number;
	friendsFlashed: number;
	friendsBlindTime: number;
	heDamage: number;
	heTeamDamage: number;
};

type MatchTeamRow = {
	id: number;
	matchId: string;
	name: string;
	isWinner: boolean;
	score: number;
	scoreFirstHalf: number;
	scoreSecondHalf: number;
	currentSide: number;
};

type PlayerDuelRow = {
	id: number;
	matchId: string;
	playerASteamId: string;
	playerBSteamId: string;
	kills: number;
	deaths: number;
};

export function mapPlayerMatchRecord(
	row: PlayerMatchStatsRow,
): PlayerMatchRecordDTO {
	const rounds = row.roundsPlayed || 1;
	const kdr =
		row.deathCount === 0
			? row.killCount
			: safeDivide(row.killCount, row.deathCount);

	return {
		id: row.id,
		steamId: row.steamId,
		matchId: row.matchId,
		teamId: row.teamId,
		name: row.nameInDemo,
		score: row.score,
		mvpCount: row.mvpCount,
		winCount: row.winCount,
		crosshairShareCode: row.crosshairShareCode,
		color: row.color,
		killCount: row.killCount,
		deathCount: row.deathCount,
		assistCount: row.assistCount,
		killDeathRatio: kdr,
		kast: row.kast,
		bombDefusedCount: row.bombDefusedCount,
		bombPlantedCount: row.bombPlantedCount,
		healthDamage: row.healthDamage,
		armorDamage: row.armorDamage,
		utilityDamage: row.utilityDamage,
		headshotCount: row.headshotCount,
		headshotPercent: safeDivide(row.headshotCount * 100, row.killCount),
		hostageRescuedCount: 0,
		averageKillPerRound: safeDivide(row.killCount, rounds),
		averageDeathPerRound: safeDivide(row.deathCount, rounds),
		averageDamagePerRound: safeDivide(row.healthDamage, rounds),
		utilityDamagePerRound: safeDivide(row.utilityDamage, rounds),
		firstKillCount: row.openingKills,
		firstDeathCount: row.openingDeaths,
		firstTradeDeathCount: row.openingDeathsTraded,
		tradeDeathCount: row.tradeDeaths,
		tradeKillCount: row.tradeKills,
		firstTradeKillCount: 0,
		oneKillCount: row.oneKillCount,
		twoKillCount: row.twoKillCount,
		threeKillCount: row.threeKillCount,
		fourKillCount: row.fourKillCount,
		fiveKillCount: row.fiveKillCount,
		hltvRating: row.hltvRating,
		hltvRating2: row.hltvRating2,
		totalFlashes: row.totalFlashes,
		totalSmokes: row.totalSmokes,
		totalMolotovs: row.totalMolotovs,
		totalHes: row.totalHes,
		flashAssists: row.flashAssists,
		enemiesFlashed: row.enemiesFlashed,
		enemiesBlindTime: row.enemiesBlindTime,
		selfFlashed: row.selfFlashed,
		selfBlindTime: row.selfBlindTime,
		friendsFlashed: row.friendsFlashed,
		friendsBlindTime: row.friendsBlindTime,
		heDamage: row.heDamage,
		heTeamDamage: row.heTeamDamage,
	};
}

export function mapPlayerRowToDTO(
	row: PlayerMatchStatsRow & {
		player?: {
			customNickname: string | null;
			steamNickname: string;
			avatarUrl: string | null;
		} | null;
	},
	identity?: Pick<ResolvedPlayerIdentity, "nickName" | "avatarUrl">,
): PlayerDTO {
	const displayName =
		identity?.nickName ?? resolveDisplayName(row.player, row.nameInDemo);

	return {
		...mapPlayerMatchRecord(row),
		id: row.id,
		matchId: row.matchId,
		teamId: row.teamId,
		crosshairShareCode: row.crosshairShareCode,
		avatarUrl: identity?.avatarUrl ?? row.player?.avatarUrl ?? null,
		steamNickname: displayName,
	};
}

export function mapTeamRecord(team: MatchTeamRow): TeamRecordDTO {
	return {
		id: team.id,
		matchId: team.matchId,
		name: team.name,
		isWinner: team.isWinner,
		score: team.score,
		scoreFirstHalf: team.scoreFirstHalf,
		scoreSecondHalf: team.scoreSecondHalf,
		currentSide: team.currentSide,
	};
}

export function mapDuelRow(duel: PlayerDuelRow): DuelDTO {
	return {
		id: duel.id,
		matchId: duel.matchId,
		playerA_steamId: duel.playerASteamId,
		playerB_steamId: duel.playerBSteamId,
		kills: duel.kills,
		deaths: duel.deaths,
	};
}
