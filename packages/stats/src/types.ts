export type AdditivePlayerCounters = {
	steamId: string;
	matchesPlayed: number;
	matchesWon: number;
	roundsPlayed: number;
	roundsWon: number;
	roundsLost: number;

	kills: number;
	deaths: number;
	assists: number;
	headshots: number;
	mvps: number;
	bombPlants: number;
	bombDefuses: number;
	multiKills: number;
	firstKills: number;
	firstDeaths: number;

	healthDamage: number;
	utilityDamage: number;

	rating2WeightedSum: number;
	kastWeightedSum: number;

	killsInWonRounds: number;
	damageInWonRounds: number;
	roundsWithKill: number;
	roundsWithMultiKill: number;

	pistolRoundsPlayed: number;
	pistolKills: number;
	pistolDeaths: number;
	pistolAssists: number;
	pistolDamage: number;
	pistolKastRounds: number;

	tradeKills: number;
	tradeDeaths: number;
	openingKills: number;
	openingDeaths: number;
	openingDeathsTraded: number;
	openingRoundsWon: number;

	savedTeammateCount: number;
	savedByTeammateCount: number;
	supportRounds: number;
	assistedKills: number;
	attacksCount: number;

	clutchPoints: number;
	lastAliveRounds: number;
	oneVOneAttempts: number;
	oneVOneWins: number;
	savesOnRoundLoss: number;
	timeAliveSeconds: number;

	sniperKills: number;
	roundsWithSniperKill: number;
	roundsWithSniperMultiKill: number;
	sniperOpeningKills: number;

	utilityKills: number;
	flashesThrown: number;
	flashAssists: number;
	enemiesBlindTime: number;
};

export type DemoTeamInput = {
	name: string;
	letter: string;
	score: number;
	scoreFirstHalf: number;
	scoreSecondHalf: number;
	currentSide: number;
};

export type DemoPlayerInput = {
	steamId: string;
	name: string;
	team: {
		name: string;
		letter: string;
	};
	score: number;
	mvpCount: number;
	winCount: number;
	crosshairShareCode: string | null;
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
};

export type DemoRoundInput = {
	number: number;
	startTick: number;
	freezeTimeEndTick: number;
	endTick: number;
	endOfficiallyTick: number;
	overtimeNumber: number;
	teamAName: string;
	teamBName: string;
	teamAScore: number;
	teamBScore: number;
	teamASide: number;
	teamBSide: number;
	teamAEquipmentValue: number;
	teamBEquipmentValue: number;
	teamAMoneySpent: number;
	teamBMoneySpent: number;
	teamAEconomyType: string;
	teamBEconomyType: string;
	duration: number;
	endReason: number;
	winnerName: string;
	winnerSide: number;
	teamAStartMoney: number;
	teamBStartMoney: number;
};

export type DemoKillInput = {
	roundNumber: number;
	tick: number;
	weaponType: string;
	weaponName: string;
	killerSteamId: string;
	killerSide: number;
	killerTeamName: string;
	victimSteamId: string;
	victimSide: number;
	victimTeamName: string;
	assisterSteamId?: string | null;
	assisterSide?: number | null;
	assisterTeamName?: string | null;
	isAssistedFlash?: boolean | null;
	isHeadshot: boolean;
	penetratedObjects: number;
	isThroughSmoke: boolean;
	isNoScope: boolean;
	isKillerAirborne: boolean;
	isKillerBlinded: boolean;
	isVictimAirborne: boolean;
	isVictimBlinded: boolean;
	isTradeKill: boolean;
	isTradeDeath: boolean;
	distance: number;
};

export type DemoDamageInput = {
	tick: number;
	roundNumber: number;
	healthDamage: number;
	armorDamage: number;
	attackerSteamId: string;
	attackerSide: number;
	attackerTeamName: string;
	victimSteamId: string;
	victimSide: number;
	victimTeamName: string;
	weaponName: string;
	weaponType: string;
};

export type DemoShotInput = {
	playerSteamId: string;
	weaponName: string;
};

export type DemoPlayerFlashedInput = {
	flasherSteamId: string;
	flashedSteamId: string;
	flasherSide: number;
	flashedSide: number;
	duration: number;
};

export type DemoClutchInput = {
	roundNumber: number;
	opponentCount: number;
	hasWon: boolean;
	clutcherSteamId: string;
	clutcherSurvived: boolean;
	clutcherKillCount: number;
};

export type DemoMatchInput = {
	tickrate?: number;
	winner?: { name: string; letter?: string } | null;
	teamA: DemoTeamInput;
	teamB: DemoTeamInput;
	players: Record<string, DemoPlayerInput>;
	rounds: DemoRoundInput[];
	kills: DemoKillInput[];
	damages: DemoDamageInput[];
	shots: DemoShotInput[];
	playersFlashed: DemoPlayerFlashedInput[];
	clutches: DemoClutchInput[];
};

export type ExtractedPlayerMatchStats = {
	steamId: string;
	nameInDemo: string;
	teamLetter: string;
	color: number;
	crosshairShareCode: string | null;
	score: number;
	mvpCount: number;
	winCount: number;
	killCount: number;
	deathCount: number;
	assistCount: number;
	headshotCount: number;
	bombPlantedCount: number;
	bombDefusedCount: number;
	healthDamage: number;
	armorDamage: number;
	utilityDamage: number;
	oneKillCount: number;
	twoKillCount: number;
	threeKillCount: number;
	fourKillCount: number;
	fiveKillCount: number;
	kast: number;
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

	roundsPlayed: number;
	roundsWon: number;
	roundsLost: number;
	killsInWonRounds: number;
	damageInWonRounds: number;
	roundsWithKill: number;
	roundsWithMultiKill: number;
	pistolRoundsPlayed: number;
	pistolKills: number;
	pistolDeaths: number;
	pistolAssists: number;
	pistolDamage: number;
	pistolKastRounds: number;
	tradeKills: number;
	tradeDeaths: number;
	openingKills: number;
	openingDeaths: number;
	openingDeathsTraded: number;
	openingRoundsWon: number;
	savedTeammateCount: number;
	savedByTeammateCount: number;
	supportRounds: number;
	assistedKills: number;
	attacksCount: number;
	clutchPoints: number;
	lastAliveRounds: number;
	oneVOneAttempts: number;
	oneVOneWins: number;
	savesOnRoundLoss: number;
	timeAliveSeconds: number;
	sniperKills: number;
	roundsWithSniperKill: number;
	roundsWithSniperMultiKill: number;
	sniperOpeningKills: number;
	utilityKills: number;
};

export type ExtractedWeaponMatchStats = {
	steamId: string;
	weaponName: string;
	weaponType: string;
	kills: number;
	headshots: number;
	damage: number;
	shotsFired: number;
	shotsHit: number;
};

export type ExtractedMatchResult = {
	tickrate: number;
	totalRounds: number;
	pistolRoundNumbers: Set<number>;
	openingKillIndices: Set<number>;
	playerStats: ExtractedPlayerMatchStats[];
	weaponStats: ExtractedWeaponMatchStats[];
};
