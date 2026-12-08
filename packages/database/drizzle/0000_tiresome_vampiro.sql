CREATE TABLE "clutch" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "clutch_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"match_id" varchar(64) NOT NULL,
	"round_number" integer NOT NULL,
	"opponent_count" smallint NOT NULL,
	"has_won" boolean NOT NULL,
	"clutcher_steam_id" varchar(32) NOT NULL,
	"clutcher_survived" boolean NOT NULL,
	"clutcher_kill_count" smallint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "kill" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "kill_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"match_id" varchar(64) NOT NULL,
	"round_number" integer NOT NULL,
	"tick" integer NOT NULL,
	"weapon_type" varchar(32) NOT NULL,
	"weapon_name" varchar(64) NOT NULL,
	"killer_steam_id" varchar(32) NOT NULL,
	"killer_side" smallint NOT NULL,
	"victim_steam_id" varchar(32) NOT NULL,
	"victim_side" smallint NOT NULL,
	"assister_steam_id" varchar(32),
	"assister_side" smallint,
	"is_assisted_flash" boolean DEFAULT false NOT NULL,
	"is_headshot" boolean NOT NULL,
	"penetrated_objects" smallint DEFAULT 0 NOT NULL,
	"is_through_smoke" boolean NOT NULL,
	"is_no_scope" boolean NOT NULL,
	"is_killer_airborne" boolean NOT NULL,
	"is_killer_blinded" boolean NOT NULL,
	"is_victim_airborne" boolean NOT NULL,
	"is_victim_blinded" boolean NOT NULL,
	"is_opening_kill" boolean DEFAULT false NOT NULL,
	"is_trade_kill" boolean NOT NULL,
	"is_trade_death" boolean NOT NULL,
	"distance" double precision NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lan_event" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "lan_event_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"slug" varchar(128) NOT NULL,
	"name" varchar(255) NOT NULL,
	"started_at" timestamp with time zone NOT NULL,
	"ended_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "match_team" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "match_team_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"match_id" varchar(64) NOT NULL,
	"letter" varchar(2) NOT NULL,
	"name" varchar(128) NOT NULL,
	"is_winner" boolean NOT NULL,
	"score" integer NOT NULL,
	"score_first_half" integer NOT NULL,
	"score_second_half" integer NOT NULL,
	"score_overtime" integer DEFAULT 0 NOT NULL,
	"start_side" smallint NOT NULL,
	"current_side" smallint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "match" (
	"id" varchar(64) PRIMARY KEY NOT NULL,
	"lan_event_id" integer NOT NULL,
	"map" varchar(64) NOT NULL,
	"played_at" timestamp with time zone NOT NULL,
	"total_rounds" integer NOT NULL,
	"tickrate" integer DEFAULT 64 NOT NULL,
	"demo_file_name" varchar(255) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "player_duel" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "player_duel_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"match_id" varchar(64) NOT NULL,
	"player_a_steam_id" varchar(32) NOT NULL,
	"player_b_steam_id" varchar(32) NOT NULL,
	"kills" integer NOT NULL,
	"deaths" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "player_match_stats" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "player_match_stats_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"match_id" varchar(64) NOT NULL,
	"team_id" integer NOT NULL,
	"steam_id" varchar(32) NOT NULL,
	"name_in_demo" varchar(128) NOT NULL,
	"color" smallint NOT NULL,
	"crosshair_share_code" varchar(128),
	"score" integer NOT NULL,
	"mvp_count" integer NOT NULL,
	"win_count" integer NOT NULL,
	"kill_count" integer NOT NULL,
	"death_count" integer NOT NULL,
	"assist_count" integer NOT NULL,
	"headshot_count" integer NOT NULL,
	"bomb_planted_count" integer NOT NULL,
	"bomb_defused_count" integer NOT NULL,
	"health_damage" integer NOT NULL,
	"armor_damage" integer NOT NULL,
	"utility_damage" integer NOT NULL,
	"one_kill_count" integer NOT NULL,
	"two_kill_count" integer NOT NULL,
	"three_kill_count" integer NOT NULL,
	"four_kill_count" integer NOT NULL,
	"five_kill_count" integer NOT NULL,
	"kast" double precision NOT NULL,
	"hltv_rating" double precision NOT NULL,
	"hltv_rating_2" double precision NOT NULL,
	"total_flashes" integer NOT NULL,
	"total_smokes" integer NOT NULL,
	"total_molotovs" integer NOT NULL,
	"total_hes" integer NOT NULL,
	"flash_assists" integer NOT NULL,
	"enemies_flashed" integer NOT NULL,
	"enemies_blind_time" double precision NOT NULL,
	"self_flashed" integer NOT NULL,
	"self_blind_time" double precision NOT NULL,
	"friends_flashed" integer NOT NULL,
	"friends_blind_time" double precision NOT NULL,
	"he_damage" double precision NOT NULL,
	"he_team_damage" double precision NOT NULL,
	"rounds_played" integer NOT NULL,
	"rounds_won" integer NOT NULL,
	"rounds_lost" integer NOT NULL,
	"kills_in_won_rounds" integer NOT NULL,
	"damage_in_won_rounds" integer NOT NULL,
	"rounds_with_kill" integer NOT NULL,
	"rounds_with_multi_kill" integer NOT NULL,
	"pistol_rounds_played" integer NOT NULL,
	"pistol_kills" integer NOT NULL,
	"pistol_deaths" integer NOT NULL,
	"pistol_assists" integer NOT NULL,
	"pistol_damage" integer NOT NULL,
	"pistol_kast_rounds" integer NOT NULL,
	"trade_kills" integer NOT NULL,
	"trade_deaths" integer NOT NULL,
	"opening_kills" integer NOT NULL,
	"opening_deaths" integer NOT NULL,
	"opening_deaths_traded" integer NOT NULL,
	"opening_rounds_won" integer NOT NULL,
	"saved_teammate_count" integer NOT NULL,
	"saved_by_teammate_count" integer NOT NULL,
	"support_rounds" integer NOT NULL,
	"assisted_kills" integer NOT NULL,
	"attacks_count" integer NOT NULL,
	"clutch_points" integer NOT NULL,
	"last_alive_rounds" integer NOT NULL,
	"one_v_one_attempts" integer NOT NULL,
	"one_v_one_wins" integer NOT NULL,
	"saves_on_round_loss" integer NOT NULL,
	"time_alive_seconds" double precision NOT NULL,
	"sniper_kills" integer NOT NULL,
	"rounds_with_sniper_kill" integer NOT NULL,
	"rounds_with_sniper_multi_kill" integer NOT NULL,
	"sniper_opening_kills" integer NOT NULL,
	"utility_kills" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "player_match_weapon_stats" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "player_match_weapon_stats_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"match_id" varchar(64) NOT NULL,
	"steam_id" varchar(32) NOT NULL,
	"weapon_name" varchar(64) NOT NULL,
	"weapon_type" varchar(32) NOT NULL,
	"kills" integer NOT NULL,
	"headshots" integer NOT NULL,
	"damage" integer NOT NULL,
	"shots_fired" integer NOT NULL,
	"shots_hit" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "player" (
	"steam_id" varchar(32) PRIMARY KEY NOT NULL,
	"steam_nickname" varchar(128) NOT NULL,
	"custom_nickname" varchar(128),
	"avatar_url" text,
	"profile_synced_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "round" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "round_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"match_id" varchar(64) NOT NULL,
	"number" integer NOT NULL,
	"is_pistol" boolean DEFAULT false NOT NULL,
	"start_tick" integer NOT NULL,
	"freeze_time_end_tick" integer NOT NULL,
	"end_tick" integer NOT NULL,
	"end_officially_tick" integer NOT NULL,
	"overtime_number" integer NOT NULL,
	"team_a_id" integer NOT NULL,
	"team_b_id" integer NOT NULL,
	"winner_team_id" integer NOT NULL,
	"team_a_score" integer NOT NULL,
	"team_b_score" integer NOT NULL,
	"team_a_side" smallint NOT NULL,
	"team_b_side" smallint NOT NULL,
	"team_a_equipment_value" integer NOT NULL,
	"team_b_equipment_value" integer NOT NULL,
	"team_a_money_spent" integer NOT NULL,
	"team_b_money_spent" integer NOT NULL,
	"team_a_economy_type" varchar(32) NOT NULL,
	"team_b_economy_type" varchar(32) NOT NULL,
	"team_a_start_money" integer NOT NULL,
	"team_b_start_money" integer NOT NULL,
	"duration" integer NOT NULL,
	"end_reason" smallint NOT NULL,
	"winner_side" smallint NOT NULL
);
--> statement-breakpoint
ALTER TABLE "clutch" ADD CONSTRAINT "clutch_match_id_match_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."match"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "clutch" ADD CONSTRAINT "clutch_clutcher_steam_id_player_steam_id_fk" FOREIGN KEY ("clutcher_steam_id") REFERENCES "public"."player"("steam_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kill" ADD CONSTRAINT "kill_match_id_match_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."match"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_team" ADD CONSTRAINT "match_team_match_id_match_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."match"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match" ADD CONSTRAINT "match_lan_event_id_lan_event_id_fk" FOREIGN KEY ("lan_event_id") REFERENCES "public"."lan_event"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "player_duel" ADD CONSTRAINT "player_duel_match_id_match_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."match"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "player_duel" ADD CONSTRAINT "player_duel_player_a_steam_id_player_steam_id_fk" FOREIGN KEY ("player_a_steam_id") REFERENCES "public"."player"("steam_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "player_duel" ADD CONSTRAINT "player_duel_player_b_steam_id_player_steam_id_fk" FOREIGN KEY ("player_b_steam_id") REFERENCES "public"."player"("steam_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "player_match_stats" ADD CONSTRAINT "player_match_stats_match_id_match_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."match"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "player_match_stats" ADD CONSTRAINT "player_match_stats_team_id_match_team_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."match_team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "player_match_stats" ADD CONSTRAINT "player_match_stats_steam_id_player_steam_id_fk" FOREIGN KEY ("steam_id") REFERENCES "public"."player"("steam_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "player_match_weapon_stats" ADD CONSTRAINT "player_match_weapon_stats_match_id_match_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."match"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "player_match_weapon_stats" ADD CONSTRAINT "player_match_weapon_stats_steam_id_player_steam_id_fk" FOREIGN KEY ("steam_id") REFERENCES "public"."player"("steam_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "round" ADD CONSTRAINT "round_match_id_match_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."match"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "round" ADD CONSTRAINT "round_team_a_id_match_team_id_fk" FOREIGN KEY ("team_a_id") REFERENCES "public"."match_team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "round" ADD CONSTRAINT "round_team_b_id_match_team_id_fk" FOREIGN KEY ("team_b_id") REFERENCES "public"."match_team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "round" ADD CONSTRAINT "round_winner_team_id_match_team_id_fk" FOREIGN KEY ("winner_team_id") REFERENCES "public"."match_team"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "clutch_match_idx" ON "clutch" USING btree ("match_id");--> statement-breakpoint
CREATE INDEX "clutch_player_idx" ON "clutch" USING btree ("clutcher_steam_id");--> statement-breakpoint
CREATE INDEX "kill_match_round_tick_idx" ON "kill" USING btree ("match_id","round_number","tick");--> statement-breakpoint
CREATE INDEX "kill_killer_idx" ON "kill" USING btree ("killer_steam_id");--> statement-breakpoint
CREATE INDEX "kill_victim_idx" ON "kill" USING btree ("victim_steam_id");--> statement-breakpoint
CREATE INDEX "kill_match_weapon_idx" ON "kill" USING btree ("match_id","weapon_name");--> statement-breakpoint
CREATE UNIQUE INDEX "lan_event_slug_unique" ON "lan_event" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "lan_event_started_at_idx" ON "lan_event" USING btree ("started_at");--> statement-breakpoint
CREATE UNIQUE INDEX "match_team_match_letter_unique" ON "match_team" USING btree ("match_id","letter");--> statement-breakpoint
CREATE INDEX "match_team_match_idx" ON "match_team" USING btree ("match_id");--> statement-breakpoint
CREATE INDEX "match_lan_played_at_idx" ON "match" USING btree ("lan_event_id","played_at");--> statement-breakpoint
CREATE INDEX "match_map_idx" ON "match" USING btree ("map");--> statement-breakpoint
CREATE INDEX "match_played_at_idx" ON "match" USING btree ("played_at");--> statement-breakpoint
CREATE UNIQUE INDEX "player_duel_match_pair_unique" ON "player_duel" USING btree ("match_id","player_a_steam_id","player_b_steam_id");--> statement-breakpoint
CREATE INDEX "player_duel_player_a_idx" ON "player_duel" USING btree ("player_a_steam_id");--> statement-breakpoint
CREATE INDEX "player_duel_match_idx" ON "player_duel" USING btree ("match_id");--> statement-breakpoint
CREATE UNIQUE INDEX "pms_match_steam_unique" ON "player_match_stats" USING btree ("match_id","steam_id");--> statement-breakpoint
CREATE INDEX "pms_steam_match_idx" ON "player_match_stats" USING btree ("steam_id","match_id");--> statement-breakpoint
CREATE INDEX "pms_team_idx" ON "player_match_stats" USING btree ("team_id");--> statement-breakpoint
CREATE UNIQUE INDEX "pmws_match_steam_weapon_unique" ON "player_match_weapon_stats" USING btree ("match_id","steam_id","weapon_name");--> statement-breakpoint
CREATE INDEX "pmws_steam_weapon_idx" ON "player_match_weapon_stats" USING btree ("steam_id","weapon_name");--> statement-breakpoint
CREATE INDEX "pmws_match_idx" ON "player_match_weapon_stats" USING btree ("match_id");--> statement-breakpoint
CREATE UNIQUE INDEX "round_match_number_unique" ON "round" USING btree ("match_id","number");