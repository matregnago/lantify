import type { WeaponName, WeaponType } from "./enums";

export type { WeaponName, WeaponType };
export * from "./enums";

export type MatchRecordDTO = {
	id: string;
	map: string;
	date: string;
};

export type TeamRecordDTO = {
	id: number;
	matchId: string | null;
	name: string;
	isWinner: boolean;
	score: number;
	scoreFirstHalf: number;
	scoreSecondHalf: number;
	currentSide: number;
};

export type PlayerMatchRecordDTO = {
	id?: number;
	steamId: string;
	matchId?: string | null;
	teamId?: number | null;
	name: string;
	score: number;
	mvpCount: number;
	winCount: number;
	crosshairShareCode?: string | null;
	color: number;
	killCount: number;
	deathCount: number;
	assistCount: number;
	killDeathRatio: number;
	kast: number;
	bombDefusedCount: number;
	bombPlantedCount: number;
	healthDamage: number;
	armorDamage: number;
	utilityDamage: number;
	headshotCount: number;
	headshotPercent: number;
	hostageRescuedCount: number;
	averageKillPerRound: number;
	averageDeathPerRound: number;
	averageDamagePerRound: number;
	utilityDamagePerRound: number;
	firstKillCount: number;
	firstDeathCount: number;
	firstTradeDeathCount: number;
	tradeDeathCount: number;
	tradeKillCount: number;
	firstTradeKillCount: number;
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

export type PlayerMatchHistoryTeamDTO = {
	id: number;
	isWinner: boolean;
	score: number;
};

export type PlayerMatchHistoryDTO = {
	matchId: string;
	killCount: number;
	deathCount: number;
	killDeathRatio: number;
	kast: number;
	hltvRating2: number;
	team: PlayerMatchHistoryTeamDTO | null;
	match: {
		id: string;
		map: string;
		date: string;
		teams: PlayerMatchHistoryTeamDTO[];
	} | null;
};

export type RankingTableRowDTO = {
	steamId: string;
	nickName: string | null;
	avatarUrl: string | null;
	rating2: number;
	killDeathRatio: number;
	averageDamagePerRound: number;
	totalMatches: number;
};

export type PlayerStatRanksDTO = Partial<Record<keyof PlayerStatsDTO, number>>;

export type PlayerRankingDTO = {
	steamId: string;
	stats: PlayerStatsDTO;
	nickName?: string | null;
	avatarUrl?: string | null;
};

export type PlayerStatsDTO = {
	steamId: string;

	killDeathRatio: number;
	headshotPercent: number;

	totalMatches: number;

	killsPerMatch: number;
	killsPerRound: number;

	rating2: number;

	totalKills: number;
	totalDeaths: number;
	totalAssists: number;
	totalHeadshots: number;
	totalMvps: number;

	totalBombPlants: number;
	totalBombDefuses: number;
	totalMultiKills: number;

	totalFirstKills: number;
	totalFirstDeaths: number;

	utilityDamage: number;
	kast: number;

	averageDamagePerRound: number;
	averageDeathPerRound: number;

	firePowerScore: number;
	killsPerRoundWin: number;
	damagePerRoundWin: number;
	roundsWithKillPercent: number;
	roundsWithMultiKillPercent: number;
	damagePerRound: number;
	pistolRoundRating2: number;

	entryingScore: number;
	savedByTeammatePerRound: number;
	tradedDeathsPerRound: number;
	tradedDeathsPercent: number;
	openingDeathsTradedPercent: number;
	assistsPerRound: number;
	supportRoundsPercent: number;

	tradingScore: number;
	savedTeammatePerRound: number;
	tradeKillsPerRound: number;
	tradeKillsPercent: number;
	assistedKillsPercent: number;
	damagePerKill: number;

	openingScore: number;
	openingKillsPerRound: number;
	openingDeathsPerRound: number;
	openingAttemptsPercent: number;
	openingSuccessPercent: number;
	winPercentAfterOpeningKill: number;
	attacksPerRound: number;

	clutchingScore: number;
	clutchPointsPerRound: number;
	lastAlivePercent: number;
	oneVOneWinPercent: number;
	timeAlivePerRoundSeconds: number;
	savesPerRoundLossPercent: number;

	snipingScore: number;
	sniperKillsPerRound: number;
	sniperKillsPercent: number;
	roundsWithSniperKillsPercent: number;
	sniperMultiKillRoundsPerRound: number;
	sniperOpeningKillsPerRound: number;

	utilityScore: number;
	utilityDamagePerRound: number;
	utilityKillsPer100Rounds: number;
	flashesThrownPerRound: number;
	flashAssistsPerRound: number;
	timeOpponentsFlashedPerRoundSeconds: number;
};

export type PlayerProfileDTO = {
	steamId: string;
	nickName?: string | null;
	avatarUrl?: string | null;
	stats: PlayerStatsDTO;
	matchHistory: PlayerMatchHistoryDTO[];
	clutches: ClutchDTO[];
	winRate: number;
	totalRounds: number;
};

export type PlayerDTO = Required<Pick<PlayerMatchRecordDTO, "id">> &
	Omit<
		PlayerMatchRecordDTO,
		"id" | "matchId" | "teamId" | "crosshairShareCode"
	> & {
		matchId: string | null;
		teamId: number | null;
		crosshairShareCode: string | null;
		avatarUrl?: string | null;
		steamNickname?: string | null;
	};

export type PlayerSummaryDTO = {
	steamId: string;
	name: string;
	avatarUrl: string | null;
};

export type MatchTeamSummaryDTO = TeamRecordDTO & {
	players: PlayerSummaryDTO[];
};

export type MatchSummaryDTO = MatchRecordDTO & {
	teams: MatchTeamSummaryDTO[];
};

export type TeamDTO = TeamRecordDTO & {
	players?: PlayerDTO[];
};

export type MatchDTO = MatchRecordDTO & {
	teams: TeamDTO[];
};

export type DuelDTO = {
	id: number;
	matchId: string | null;
	playerA_steamId: string;
	playerB_steamId: string;
	kills: number;
	deaths: number;
};

export type ClutchDTO = {
	id: number;
	matchId: string | null;
	roundNumber: number;
	opponentCount: number;
	hasWon: boolean;
	clutcherSteamId: string;
	clutcherSurvived: boolean;
	clutcherKillCount: number;
};

export type MatchDataDTO = MatchRecordDTO & {
	teams: TeamDTO[];
	duels: DuelDTO[];
	clutches: ClutchDTO[];
};
