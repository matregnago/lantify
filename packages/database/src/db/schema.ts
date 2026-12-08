import { relations } from "drizzle-orm";
import * as t from "drizzle-orm/pg-core";

export const players = t.pgTable("player", {
	steamId: t.varchar("steam_id", { length: 32 }).primaryKey(),
	steamNickname: t.varchar("steam_nickname", { length: 128 }).notNull(),
	customNickname: t.varchar("custom_nickname", { length: 128 }),
	avatarUrl: t.text("avatar_url"),
	profileSyncedAt: t.timestamp("profile_synced_at", { withTimezone: true }),
	createdAt: t
		.timestamp("created_at", { withTimezone: true })
		.notNull()
		.defaultNow(),
	updatedAt: t
		.timestamp("updated_at", { withTimezone: true })
		.notNull()
		.defaultNow(),
});

export const lanEvents = t.pgTable(
	"lan_event",
	{
		id: t.integer("id").primaryKey().generatedAlwaysAsIdentity(),
		slug: t.varchar("slug", { length: 128 }).notNull(),
		name: t.varchar("name", { length: 255 }).notNull(),
		startedAt: t.timestamp("started_at", { withTimezone: true }).notNull(),
		endedAt: t.timestamp("ended_at", { withTimezone: true }).notNull(),
		createdAt: t
			.timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(table) => [
		t.uniqueIndex("lan_event_slug_unique").on(table.slug),
		t.index("lan_event_started_at_idx").on(table.startedAt),
	],
);

export const matches = t.pgTable(
	"match",
	{
		id: t.varchar("id", { length: 64 }).primaryKey(),
		lanEventId: t
			.integer("lan_event_id")
			.notNull()
			.references(() => lanEvents.id, { onDelete: "restrict" }),
		map: t.varchar("map", { length: 64 }).notNull(),
		playedAt: t.timestamp("played_at", { withTimezone: true }).notNull(),
		totalRounds: t.integer("total_rounds").notNull(),
		tickrate: t.integer("tickrate").notNull().default(64),
		demoFileName: t.varchar("demo_file_name", { length: 255 }).notNull(),
	},
	(table) => [
		t.index("match_lan_played_at_idx").on(table.lanEventId, table.playedAt),
		t.index("match_map_idx").on(table.map),
		t.index("match_played_at_idx").on(table.playedAt),
	],
);

export const matchTeams = t.pgTable(
	"match_team",
	{
		id: t.integer("id").primaryKey().generatedAlwaysAsIdentity(),
		matchId: t
			.varchar("match_id", { length: 64 })
			.notNull()
			.references(() => matches.id, { onDelete: "cascade" }),
		letter: t.varchar("letter", { length: 2 }).notNull(),
		name: t.varchar("name", { length: 128 }).notNull(),
		isWinner: t.boolean("is_winner").notNull(),
		score: t.integer("score").notNull(),
		scoreFirstHalf: t.integer("score_first_half").notNull(),
		scoreSecondHalf: t.integer("score_second_half").notNull(),
		scoreOvertime: t.integer("score_overtime").notNull().default(0),
		startSide: t.smallint("start_side").notNull(),
		currentSide: t.smallint("current_side").notNull(),
	},
	(table) => [
		t
			.uniqueIndex("match_team_match_letter_unique")
			.on(table.matchId, table.letter),
		t.index("match_team_match_idx").on(table.matchId),
	],
);

export const playerMatchStats = t.pgTable(
	"player_match_stats",
	{
		id: t.integer("id").primaryKey().generatedAlwaysAsIdentity(),
		matchId: t
			.varchar("match_id", { length: 64 })
			.notNull()
			.references(() => matches.id, { onDelete: "cascade" }),
		teamId: t
			.integer("team_id")
			.notNull()
			.references(() => matchTeams.id, { onDelete: "cascade" }),
		steamId: t
			.varchar("steam_id", { length: 32 })
			.notNull()
			.references(() => players.steamId, { onDelete: "restrict" }),
		nameInDemo: t.varchar("name_in_demo", { length: 128 }).notNull(),
		color: t.smallint("color").notNull(),
		crosshairShareCode: t.varchar("crosshair_share_code", { length: 128 }),

		score: t.integer("score").notNull(),
		mvpCount: t.integer("mvp_count").notNull(),
		winCount: t.integer("win_count").notNull(),
		killCount: t.integer("kill_count").notNull(),
		deathCount: t.integer("death_count").notNull(),
		assistCount: t.integer("assist_count").notNull(),
		headshotCount: t.integer("headshot_count").notNull(),
		bombPlantedCount: t.integer("bomb_planted_count").notNull(),
		bombDefusedCount: t.integer("bomb_defused_count").notNull(),
		healthDamage: t.integer("health_damage").notNull(),
		armorDamage: t.integer("armor_damage").notNull(),
		utilityDamage: t.integer("utility_damage").notNull(),
		oneKillCount: t.integer("one_kill_count").notNull(),
		twoKillCount: t.integer("two_kill_count").notNull(),
		threeKillCount: t.integer("three_kill_count").notNull(),
		fourKillCount: t.integer("four_kill_count").notNull(),
		fiveKillCount: t.integer("five_kill_count").notNull(),
		kast: t.doublePrecision("kast").notNull(),
		hltvRating: t.doublePrecision("hltv_rating").notNull(),
		hltvRating2: t.doublePrecision("hltv_rating_2").notNull(),

		totalFlashes: t.integer("total_flashes").notNull(),
		totalSmokes: t.integer("total_smokes").notNull(),
		totalMolotovs: t.integer("total_molotovs").notNull(),
		totalHes: t.integer("total_hes").notNull(),
		flashAssists: t.integer("flash_assists").notNull(),
		enemiesFlashed: t.integer("enemies_flashed").notNull(),
		enemiesBlindTime: t.doublePrecision("enemies_blind_time").notNull(),
		selfFlashed: t.integer("self_flashed").notNull(),
		selfBlindTime: t.doublePrecision("self_blind_time").notNull(),
		friendsFlashed: t.integer("friends_flashed").notNull(),
		friendsBlindTime: t.doublePrecision("friends_blind_time").notNull(),
		heDamage: t.doublePrecision("he_damage").notNull(),
		heTeamDamage: t.doublePrecision("he_team_damage").notNull(),

		roundsPlayed: t.integer("rounds_played").notNull(),
		roundsWon: t.integer("rounds_won").notNull(),
		roundsLost: t.integer("rounds_lost").notNull(),
		killsInWonRounds: t.integer("kills_in_won_rounds").notNull(),
		damageInWonRounds: t.integer("damage_in_won_rounds").notNull(),
		roundsWithKill: t.integer("rounds_with_kill").notNull(),
		roundsWithMultiKill: t.integer("rounds_with_multi_kill").notNull(),

		pistolRoundsPlayed: t.integer("pistol_rounds_played").notNull(),
		pistolKills: t.integer("pistol_kills").notNull(),
		pistolDeaths: t.integer("pistol_deaths").notNull(),
		pistolAssists: t.integer("pistol_assists").notNull(),
		pistolDamage: t.integer("pistol_damage").notNull(),
		pistolKastRounds: t.integer("pistol_kast_rounds").notNull(),

		tradeKills: t.integer("trade_kills").notNull(),
		tradeDeaths: t.integer("trade_deaths").notNull(),
		openingKills: t.integer("opening_kills").notNull(),
		openingDeaths: t.integer("opening_deaths").notNull(),
		openingDeathsTraded: t.integer("opening_deaths_traded").notNull(),
		openingRoundsWon: t.integer("opening_rounds_won").notNull(),

		savedTeammateCount: t.integer("saved_teammate_count").notNull(),
		savedByTeammateCount: t.integer("saved_by_teammate_count").notNull(),
		supportRounds: t.integer("support_rounds").notNull(),
		assistedKills: t.integer("assisted_kills").notNull(),
		attacksCount: t.integer("attacks_count").notNull(),

		clutchPoints: t.integer("clutch_points").notNull(),
		lastAliveRounds: t.integer("last_alive_rounds").notNull(),
		oneVOneAttempts: t.integer("one_v_one_attempts").notNull(),
		oneVOneWins: t.integer("one_v_one_wins").notNull(),
		savesOnRoundLoss: t.integer("saves_on_round_loss").notNull(),
		timeAliveSeconds: t.doublePrecision("time_alive_seconds").notNull(),

		sniperKills: t.integer("sniper_kills").notNull(),
		roundsWithSniperKill: t.integer("rounds_with_sniper_kill").notNull(),
		roundsWithSniperMultiKill: t
			.integer("rounds_with_sniper_multi_kill")
			.notNull(),
		sniperOpeningKills: t.integer("sniper_opening_kills").notNull(),

		utilityKills: t.integer("utility_kills").notNull(),
	},
	(table) => [
		t.uniqueIndex("pms_match_steam_unique").on(table.matchId, table.steamId),
		t.index("pms_steam_match_idx").on(table.steamId, table.matchId),
		t.index("pms_team_idx").on(table.teamId),
	],
);

export const playerMatchWeaponStats = t.pgTable(
	"player_match_weapon_stats",
	{
		id: t.integer("id").primaryKey().generatedAlwaysAsIdentity(),
		matchId: t
			.varchar("match_id", { length: 64 })
			.notNull()
			.references(() => matches.id, { onDelete: "cascade" }),
		steamId: t
			.varchar("steam_id", { length: 32 })
			.notNull()
			.references(() => players.steamId, { onDelete: "restrict" }),
		weaponName: t.varchar("weapon_name", { length: 64 }).notNull(),
		weaponType: t.varchar("weapon_type", { length: 32 }).notNull(),
		kills: t.integer("kills").notNull(),
		headshots: t.integer("headshots").notNull(),
		damage: t.integer("damage").notNull(),
		shotsFired: t.integer("shots_fired").notNull(),
		shotsHit: t.integer("shots_hit").notNull(),
	},
	(table) => [
		t
			.uniqueIndex("pmws_match_steam_weapon_unique")
			.on(table.matchId, table.steamId, table.weaponName),
		t.index("pmws_steam_weapon_idx").on(table.steamId, table.weaponName),
		t.index("pmws_match_idx").on(table.matchId),
	],
);

export const rounds = t.pgTable(
	"round",
	{
		id: t.integer("id").primaryKey().generatedAlwaysAsIdentity(),
		matchId: t
			.varchar("match_id", { length: 64 })
			.notNull()
			.references(() => matches.id, { onDelete: "cascade" }),
		number: t.integer("number").notNull(),
		isPistol: t.boolean("is_pistol").notNull().default(false),
		startTick: t.integer("start_tick").notNull(),
		freezeTimeEndTick: t.integer("freeze_time_end_tick").notNull(),
		endTick: t.integer("end_tick").notNull(),
		endOfficiallyTick: t.integer("end_officially_tick").notNull(),
		overtimeNumber: t.integer("overtime_number").notNull(),
		teamAId: t
			.integer("team_a_id")
			.notNull()
			.references(() => matchTeams.id, { onDelete: "cascade" }),
		teamBId: t
			.integer("team_b_id")
			.notNull()
			.references(() => matchTeams.id, { onDelete: "cascade" }),
		winnerTeamId: t
			.integer("winner_team_id")
			.notNull()
			.references(() => matchTeams.id, { onDelete: "cascade" }),
		teamAScore: t.integer("team_a_score").notNull(),
		teamBScore: t.integer("team_b_score").notNull(),
		teamASide: t.smallint("team_a_side").notNull(),
		teamBSide: t.smallint("team_b_side").notNull(),
		teamAEquipmentValue: t.integer("team_a_equipment_value").notNull(),
		teamBEquipmentValue: t.integer("team_b_equipment_value").notNull(),
		teamAMoneySpent: t.integer("team_a_money_spent").notNull(),
		teamBMoneySpent: t.integer("team_b_money_spent").notNull(),
		teamAEconomyType: t
			.varchar("team_a_economy_type", { length: 32 })
			.notNull(),
		teamBEconomyType: t
			.varchar("team_b_economy_type", { length: 32 })
			.notNull(),
		teamAStartMoney: t.integer("team_a_start_money").notNull(),
		teamBStartMoney: t.integer("team_b_start_money").notNull(),
		duration: t.integer("duration").notNull(),
		endReason: t.smallint("end_reason").notNull(),
		winnerSide: t.smallint("winner_side").notNull(),
	},
	(table) => [
		t.uniqueIndex("round_match_number_unique").on(table.matchId, table.number),
	],
);

export const kills = t.pgTable(
	"kill",
	{
		id: t.integer("id").primaryKey().generatedAlwaysAsIdentity(),
		matchId: t
			.varchar("match_id", { length: 64 })
			.notNull()
			.references(() => matches.id, { onDelete: "cascade" }),
		roundNumber: t.integer("round_number").notNull(),
		tick: t.integer("tick").notNull(),
		weaponType: t.varchar("weapon_type", { length: 32 }).notNull(),
		weaponName: t.varchar("weapon_name", { length: 64 }).notNull(),
		killerSteamId: t.varchar("killer_steam_id", { length: 32 }).notNull(),
		killerSide: t.smallint("killer_side").notNull(),
		victimSteamId: t.varchar("victim_steam_id", { length: 32 }).notNull(),
		victimSide: t.smallint("victim_side").notNull(),
		assisterSteamId: t.varchar("assister_steam_id", { length: 32 }),
		assisterSide: t.smallint("assister_side"),
		isAssistedFlash: t.boolean("is_assisted_flash").notNull().default(false),
		isHeadshot: t.boolean("is_headshot").notNull(),
		penetratedObjects: t.smallint("penetrated_objects").notNull().default(0),
		isThroughSmoke: t.boolean("is_through_smoke").notNull(),
		isNoScope: t.boolean("is_no_scope").notNull(),
		isKillerAirborne: t.boolean("is_killer_airborne").notNull(),
		isKillerBlinded: t.boolean("is_killer_blinded").notNull(),
		isVictimAirborne: t.boolean("is_victim_airborne").notNull(),
		isVictimBlinded: t.boolean("is_victim_blinded").notNull(),
		isOpeningKill: t.boolean("is_opening_kill").notNull().default(false),
		isTradeKill: t.boolean("is_trade_kill").notNull(),
		isTradeDeath: t.boolean("is_trade_death").notNull(),
		distance: t.doublePrecision("distance").notNull(),
	},
	(table) => [
		t
			.index("kill_match_round_tick_idx")
			.on(table.matchId, table.roundNumber, table.tick),
		t.index("kill_killer_idx").on(table.killerSteamId),
		t.index("kill_victim_idx").on(table.victimSteamId),
		t.index("kill_match_weapon_idx").on(table.matchId, table.weaponName),
	],
);

export const clutches = t.pgTable(
	"clutch",
	{
		id: t.integer("id").primaryKey().generatedAlwaysAsIdentity(),
		matchId: t
			.varchar("match_id", { length: 64 })
			.notNull()
			.references(() => matches.id, { onDelete: "cascade" }),
		roundNumber: t.integer("round_number").notNull(),
		opponentCount: t.smallint("opponent_count").notNull(),
		hasWon: t.boolean("has_won").notNull(),
		clutcherSteamId: t
			.varchar("clutcher_steam_id", { length: 32 })
			.notNull()
			.references(() => players.steamId, { onDelete: "restrict" }),
		clutcherSurvived: t.boolean("clutcher_survived").notNull(),
		clutcherKillCount: t.smallint("clutcher_kill_count").notNull(),
	},
	(table) => [
		t.index("clutch_match_idx").on(table.matchId),
		t.index("clutch_player_idx").on(table.clutcherSteamId),
	],
);

export const playerDuels = t.pgTable(
	"player_duel",
	{
		id: t.integer("id").primaryKey().generatedAlwaysAsIdentity(),
		matchId: t
			.varchar("match_id", { length: 64 })
			.notNull()
			.references(() => matches.id, { onDelete: "cascade" }),
		playerASteamId: t
			.varchar("player_a_steam_id", { length: 32 })
			.notNull()
			.references(() => players.steamId, { onDelete: "restrict" }),
		playerBSteamId: t
			.varchar("player_b_steam_id", { length: 32 })
			.notNull()
			.references(() => players.steamId, { onDelete: "restrict" }),
		kills: t.integer("kills").notNull(),
		deaths: t.integer("deaths").notNull(),
	},
	(table) => [
		t
			.uniqueIndex("player_duel_match_pair_unique")
			.on(table.matchId, table.playerASteamId, table.playerBSteamId),
		t.index("player_duel_player_a_idx").on(table.playerASteamId),
		t.index("player_duel_match_idx").on(table.matchId),
	],
);

export const playersRelations = relations(players, ({ many }) => ({
	matchStats: many(playerMatchStats),
	weaponStats: many(playerMatchWeaponStats),
	clutches: many(clutches),
}));

export const lanEventsRelations = relations(lanEvents, ({ many }) => ({
	matches: many(matches),
}));

export const matchesRelations = relations(matches, ({ one, many }) => ({
	lanEvent: one(lanEvents, {
		fields: [matches.lanEventId],
		references: [lanEvents.id],
	}),
	teams: many(matchTeams),
	playerStats: many(playerMatchStats),
	weaponStats: many(playerMatchWeaponStats),
	rounds: many(rounds),
	kills: many(kills),
	clutches: many(clutches),
	duels: many(playerDuels),
}));

export const matchTeamsRelations = relations(matchTeams, ({ one, many }) => ({
	match: one(matches, {
		fields: [matchTeams.matchId],
		references: [matches.id],
	}),
	players: many(playerMatchStats),
}));

export const playerMatchStatsRelations = relations(
	playerMatchStats,
	({ one }) => ({
		match: one(matches, {
			fields: [playerMatchStats.matchId],
			references: [matches.id],
		}),
		team: one(matchTeams, {
			fields: [playerMatchStats.teamId],
			references: [matchTeams.id],
		}),
		player: one(players, {
			fields: [playerMatchStats.steamId],
			references: [players.steamId],
		}),
	}),
);

export const playerMatchWeaponStatsRelations = relations(
	playerMatchWeaponStats,
	({ one }) => ({
		match: one(matches, {
			fields: [playerMatchWeaponStats.matchId],
			references: [matches.id],
		}),
		player: one(players, {
			fields: [playerMatchWeaponStats.steamId],
			references: [players.steamId],
		}),
	}),
);

export const roundsRelations = relations(rounds, ({ one }) => ({
	match: one(matches, {
		fields: [rounds.matchId],
		references: [matches.id],
	}),
	winnerTeam: one(matchTeams, {
		fields: [rounds.winnerTeamId],
		references: [matchTeams.id],
	}),
}));

export const killsRelations = relations(kills, ({ one }) => ({
	match: one(matches, {
		fields: [kills.matchId],
		references: [matches.id],
	}),
}));

export const clutchesRelations = relations(clutches, ({ one }) => ({
	match: one(matches, {
		fields: [clutches.matchId],
		references: [matches.id],
	}),
	clutcher: one(players, {
		fields: [clutches.clutcherSteamId],
		references: [players.steamId],
	}),
}));

export const playerDuelsRelations = relations(playerDuels, ({ one }) => ({
	match: one(matches, {
		fields: [playerDuels.matchId],
		references: [matches.id],
	}),
}));
