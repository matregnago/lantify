import { EconomyType, WeaponName, WeaponType } from "@repo/contracts/enums";
import { pointsPerClutch } from "./constants";
import type {
	DemoDamageInput,
	DemoKillInput,
	DemoMatchInput,
	DemoRoundInput,
	ExtractedMatchResult,
	ExtractedPlayerMatchStats,
	ExtractedWeaponMatchStats,
} from "./types";

const TRADE_WINDOW_SECONDS = 5;
const SAVE_WINDOW_SECONDS = 1;

function isValidSteamId(steamId: string | null | undefined): steamId is string {
	return typeof steamId === "string" && steamId.length > 0 && steamId !== "0";
}

function isEnemyKill(k: DemoKillInput): boolean {
	return (
		isValidSteamId(k.killerSteamId) &&
		isValidSteamId(k.victimSteamId) &&
		k.killerSteamId !== k.victimSteamId &&
		k.killerTeamName !== k.victimTeamName
	);
}

function isEnemyDamage(d: DemoDamageInput): boolean {
	return (
		isValidSteamId(d.attackerSteamId) &&
		isValidSteamId(d.victimSteamId) &&
		d.attackerSteamId !== d.victimSteamId &&
		d.attackerTeamName !== d.victimTeamName
	);
}

function detectPistolRounds(rounds: DemoRoundInput[]): Set<number> {
	const pistolRounds = new Set<number>();
	for (const r of rounds) {
		if (
			r.teamAEconomyType === EconomyType.Pistol ||
			r.teamBEconomyType === EconomyType.Pistol
		) {
			pistolRounds.add(r.number);
		}
	}
	if (pistolRounds.size === 0) {
		for (const r of rounds) {
			if (r.number === 1 || r.number === 13) {
				pistolRounds.add(r.number);
			}
		}
	}
	return pistolRounds;
}

export function extractMatchMetricsFromDemo(
	demo: DemoMatchInput,
): ExtractedMatchResult {
	const tickrate =
		demo.tickrate && demo.tickrate > 0 ? Math.round(demo.tickrate) : 64;
	const tradeWindowTicks = TRADE_WINDOW_SECONDS * tickrate;
	const saveWindowTicks = SAVE_WINDOW_SECONDS * tickrate;

	const rounds = demo.rounds ?? [];
	const totalRounds = rounds.length;
	const pistolRoundNumbers = detectPistolRounds(rounds);

	const roundByNumber = new Map<number, DemoRoundInput>();
	for (const round of rounds) {
		roundByNumber.set(round.number, round);
	}

	const rosterPlayers = Object.entries(demo.players ?? {});
	const playerTeamName = new Map<string, string>();
	const statsMap = new Map<string, ExtractedPlayerMatchStats>();

	for (const [steamId, p] of rosterPlayers) {
		playerTeamName.set(steamId, p.team.name);

		let roundsWon = 0;
		let roundsLost = 0;
		for (const r of rounds) {
			if (r.winnerName === p.team.name) {
				roundsWon++;
			} else {
				roundsLost++;
			}
		}

		statsMap.set(steamId, {
			steamId,
			nameInDemo: p.name,
			teamLetter: p.team.letter,
			color: p.color,
			crosshairShareCode: p.crosshairShareCode ?? null,
			score: p.score,
			mvpCount: p.mvpCount,
			winCount: p.winCount,
			killCount: p.killCount,
			deathCount: p.deathCount,
			assistCount: p.assistCount,
			headshotCount: p.headshotCount,
			bombPlantedCount: p.bombPlantedCount,
			bombDefusedCount: p.bombDefusedCount,
			healthDamage: p.healthDamage,
			armorDamage: p.armorDamage,
			utilityDamage: p.utilityDamage,
			oneKillCount: p.oneKillCount,
			twoKillCount: p.twoKillCount,
			threeKillCount: p.threeKillCount,
			fourKillCount: p.fourKillCount,
			fiveKillCount: p.fiveKillCount,
			kast: p.kast,
			hltvRating: p.hltvRating,
			hltvRating2: p.hltvRating2,

			totalFlashes: 0,
			totalSmokes: 0,
			totalMolotovs: 0,
			totalHes: 0,
			flashAssists: 0,
			enemiesFlashed: 0,
			enemiesBlindTime: 0,
			selfFlashed: 0,
			selfBlindTime: 0,
			friendsFlashed: 0,
			friendsBlindTime: 0,
			heDamage: 0,
			heTeamDamage: 0,

			roundsPlayed: totalRounds,
			roundsWon,
			roundsLost,
			killsInWonRounds: 0,
			damageInWonRounds: 0,
			roundsWithKill: 0,
			roundsWithMultiKill: 0,
			pistolRoundsPlayed: pistolRoundNumbers.size,
			pistolKills: 0,
			pistolDeaths: 0,
			pistolAssists: 0,
			pistolDamage: 0,
			pistolKastRounds: 0,
			tradeKills: 0,
			tradeDeaths: 0,
			openingKills: 0,
			openingDeaths: 0,
			openingDeathsTraded: 0,
			openingRoundsWon: 0,
			savedTeammateCount: 0,
			savedByTeammateCount: 0,
			supportRounds: 0,
			assistedKills: 0,
			attacksCount: 0,
			clutchPoints: 0,
			lastAliveRounds: 0,
			oneVOneAttempts: 0,
			oneVOneWins: 0,
			savesOnRoundLoss: 0,
			timeAliveSeconds: 0,
			sniperKills: 0,
			roundsWithSniperKill: 0,
			roundsWithSniperMultiKill: 0,
			sniperOpeningKills: 0,
			utilityKills: 0,
		});
	}

	const weaponMap = new Map<string, ExtractedWeaponMatchStats>();
	const getOrCreateWeapon = (
		steamId: string,
		weaponName: string,
		weaponType = "unknown",
	): ExtractedWeaponMatchStats => {
		const key = `${steamId}:${weaponName}`;
		let entry = weaponMap.get(key);
		if (!entry) {
			entry = {
				steamId,
				weaponName,
				weaponType,
				kills: 0,
				headshots: 0,
				damage: 0,
				shotsFired: 0,
				shotsHit: 0,
			};
			weaponMap.set(key, entry);
		} else if (entry.weaponType === "unknown" && weaponType !== "unknown") {
			entry.weaponType = weaponType;
		}
		return entry;
	};

	for (const shot of demo.shots ?? []) {
		const player = statsMap.get(shot.playerSteamId);
		if (!player) continue;

		switch (shot.weaponName) {
			case WeaponName.Smoke:
				player.totalSmokes += 1;
				break;
			case WeaponName.Flashbang:
				player.totalFlashes += 1;
				break;
			case WeaponName.Molotov:
			case WeaponName.Incendiary:
				player.totalMolotovs += 1;
				break;
			case WeaponName.HEGrenade:
				player.totalHes += 1;
				break;
			default:
				break;
		}

		if (shot.weaponName) {
			const w = getOrCreateWeapon(shot.playerSteamId, shot.weaponName);
			w.shotsFired += 1;
		}
	}

	for (const flash of demo.playersFlashed ?? []) {
		const player = statsMap.get(flash.flasherSteamId);
		if (!player) continue;

		if (flash.flasherSide === flash.flashedSide) {
			if (flash.flashedSteamId === flash.flasherSteamId) {
				player.selfFlashed += 1;
				player.selfBlindTime += flash.duration;
			} else {
				player.friendsFlashed += 1;
				player.friendsBlindTime += flash.duration;
			}
		} else {
			player.enemiesFlashed += 1;
			player.enemiesBlindTime += flash.duration;
		}
	}

	const enemyDamagesByRound = new Map<number, DemoDamageInput[]>();
	for (const d of demo.damages ?? []) {
		const attacker = statsMap.get(d.attackerSteamId);
		if (!attacker) continue;

		if (d.weaponName === WeaponName.HEGrenade) {
			if (d.attackerSide !== d.victimSide) {
				attacker.heDamage += d.healthDamage;
			} else if (d.attackerSteamId !== d.victimSteamId) {
				attacker.heTeamDamage += d.healthDamage;
			}
		}

		if (!isEnemyDamage(d)) continue;

		const round = roundByNumber.get(d.roundNumber);
		const attackerTeam = playerTeamName.get(d.attackerSteamId);

		if (d.healthDamage > 0) {
			attacker.attacksCount += 1;
			if (round && attackerTeam && round.winnerName === attackerTeam) {
				attacker.damageInWonRounds += d.healthDamage;
			}
			if (pistolRoundNumbers.has(d.roundNumber)) {
				attacker.pistolDamage += d.healthDamage;
			}

			const w = getOrCreateWeapon(
				d.attackerSteamId,
				d.weaponName,
				d.weaponType,
			);
			w.damage += d.healthDamage;
			w.shotsHit += 1;
		}

		let list = enemyDamagesByRound.get(d.roundNumber);
		if (!list) {
			list = [];
			enemyDamagesByRound.set(d.roundNumber, list);
		}
		list.push(d);
	}

	const kills = demo.kills ?? [];
	const killsByRound = new Map<
		number,
		{ kill: DemoKillInput; index: number }[]
	>();
	for (let i = 0; i < kills.length; i++) {
		const kill = kills[i];
		if (!kill) continue;
		let list = killsByRound.get(kill.roundNumber);
		if (!list) {
			list = [];
			killsByRound.set(kill.roundNumber, list);
		}
		list.push({ kill, index: i });
	}

	const openingKillIndices = new Set<number>();

	for (const round of rounds) {
		const roundKills = (killsByRound.get(round.number) ?? []).sort(
			(a, b) => a.kill.tick - b.kill.tick,
		);
		const roundDamages = enemyDamagesByRound.get(round.number) ?? [];
		const isPistol = pistolRoundNumbers.has(round.number);

		const killCountInRound = new Map<string, number>();
		const sniperKillCountInRound = new Map<string, number>();
		const hasAssistInRound = new Map<string, boolean>();
		const deathTickInRound = new Map<string, number>();
		const tradedDeathInRound = new Set<string>();

		const firstEnemy = roundKills.find(({ kill }) => isEnemyKill(kill));
		let openingKillIndex: number | null = null;

		if (firstEnemy) {
			openingKillIndex = firstEnemy.index;
			openingKillIndices.add(firstEnemy.index);

			const ok = firstEnemy.kill;
			const opener = statsMap.get(ok.killerSteamId);
			const victim = statsMap.get(ok.victimSteamId);

			if (opener) {
				opener.openingKills += 1;
				if (ok.killerTeamName === round.winnerName) {
					opener.openingRoundsWon += 1;
				}
				if (ok.weaponType === WeaponType.Sniper) {
					opener.sniperOpeningKills += 1;
				}
			}
			if (victim) {
				victim.openingDeaths += 1;
			}
		}

		const tradeKillIndices = new Set<number>();
		const tradeDeathIndices = new Set<number>();

		for (let i = 0; i < roundKills.length; i++) {
			const k2Item = roundKills[i];
			if (!k2Item || !isEnemyKill(k2Item.kill)) continue;
			const k2 = k2Item.kill;

			for (let j = i + 1; j < roundKills.length; j++) {
				const k1Item = roundKills[j];
				if (!k1Item) continue;
				const k1 = k1Item.kill;
				const delta = k1.tick - k2.tick;
				if (delta > tradeWindowTicks) break;
				if (!isEnemyKill(k1)) continue;

				if (k1.victimSteamId === k2.killerSteamId) {
					tradeKillIndices.add(k1Item.index);
					tradeDeathIndices.add(k2Item.index);
					tradedDeathInRound.add(k2.victimSteamId);
				}
			}
		}

		for (const item of roundKills) {
			const k = item.kill;

			if (isValidSteamId(k.victimSteamId)) {
				const prevDeath = deathTickInRound.get(k.victimSteamId);
				if (prevDeath === undefined || k.tick < prevDeath) {
					deathTickInRound.set(k.victimSteamId, k.tick);
				}
				if (isPistol) {
					const victim = statsMap.get(k.victimSteamId);
					if (victim) victim.pistolDeaths += 1;
				}
			}

			if (isValidSteamId(k.assisterSteamId) && k.isAssistedFlash) {
				const assister = statsMap.get(k.assisterSteamId);
				if (assister) assister.flashAssists += 1;
			}

			if (
				isValidSteamId(k.assisterSteamId) &&
				k.assisterTeamName !== k.victimTeamName
			) {
				hasAssistInRound.set(k.assisterSteamId, true);
				if (isPistol) {
					const assister = statsMap.get(k.assisterSteamId);
					if (assister) assister.pistolAssists += 1;
				}
			}

			if (!isEnemyKill(k)) continue;

			const killer = statsMap.get(k.killerSteamId);
			const victim = statsMap.get(k.victimSteamId);

			if (killer) {
				killCountInRound.set(
					k.killerSteamId,
					(killCountInRound.get(k.killerSteamId) ?? 0) + 1,
				);

				if (k.killerTeamName === round.winnerName) {
					killer.killsInWonRounds += 1;
				}
				if (isPistol) {
					killer.pistolKills += 1;
				}
				if (isValidSteamId(k.assisterSteamId)) {
					killer.assistedKills += 1;
				}
				if (tradeKillIndices.has(item.index)) {
					killer.tradeKills += 1;
				}
				if (k.weaponType === WeaponType.Sniper) {
					killer.sniperKills += 1;
					sniperKillCountInRound.set(
						k.killerSteamId,
						(sniperKillCountInRound.get(k.killerSteamId) ?? 0) + 1,
					);
				}
				if (k.weaponType === WeaponType.Grenade) {
					killer.utilityKills += 1;
				}

				const w = getOrCreateWeapon(
					k.killerSteamId,
					k.weaponName,
					k.weaponType,
				);
				w.kills += 1;
				if (k.isHeadshot) {
					w.headshots += 1;
				}

				const savedVictims = new Set<string>();
				for (const d of roundDamages) {
					if (
						d.attackerSteamId === k.victimSteamId &&
						d.victimSteamId !== k.killerSteamId &&
						d.victimTeamName === k.killerTeamName
					) {
						const delta = k.tick - d.tick;
						if (delta >= 0 && delta <= saveWindowTicks) {
							savedVictims.add(d.victimSteamId);
						}
					}
				}
				if (savedVictims.size > 0) {
					killer.savedTeammateCount += 1;
					for (const savedId of savedVictims) {
						const savedPlayer = statsMap.get(savedId);
						if (savedPlayer) {
							savedPlayer.savedByTeammateCount += 1;
						}
					}
				}
			}

			if (victim && tradeDeathIndices.has(item.index)) {
				victim.tradeDeaths += 1;
				if (openingKillIndex === item.index) {
					victim.openingDeathsTraded += 1;
				}
			}
		}

		const roundDurationTicks = Math.max(0, round.endTick - round.startTick);
		for (const [steamId, player] of statsMap) {
			const roundK = killCountInRound.get(steamId) ?? 0;
			const roundSniperK = sniperKillCountInRound.get(steamId) ?? 0;
			const hasAssist = hasAssistInRound.get(steamId) ?? false;
			const deathTick = deathTickInRound.get(steamId);
			const survived = deathTick === undefined;
			const wasTraded = tradedDeathInRound.has(steamId);

			if (roundK >= 1) player.roundsWithKill += 1;
			if (roundK >= 2) player.roundsWithMultiKill += 1;
			if (roundSniperK >= 1) player.roundsWithSniperKill += 1;
			if (roundSniperK >= 2) player.roundsWithSniperMultiKill += 1;

			if (roundK === 0 && (hasAssist || survived || wasTraded)) {
				player.supportRounds += 1;
			}

			if (isPistol && (roundK >= 1 || hasAssist || survived || wasTraded)) {
				player.pistolKastRounds += 1;
			}

			const rawAliveTicks =
				deathTick !== undefined
					? deathTick - round.startTick
					: roundDurationTicks;
			const clampedAliveTicks = Math.min(
				Math.max(rawAliveTicks, 0),
				roundDurationTicks,
			);
			player.timeAliveSeconds += clampedAliveTicks / tickrate;
		}
	}

	for (const clutch of demo.clutches ?? []) {
		const player = statsMap.get(clutch.clutcherSteamId);
		if (!player) continue;

		player.lastAliveRounds += 1;
		if (clutch.hasWon) {
			player.clutchPoints += pointsPerClutch(clutch.opponentCount);
		} else if (clutch.clutcherSurvived) {
			player.savesOnRoundLoss += 1;
		}
		if (clutch.opponentCount === 1) {
			player.oneVOneAttempts += 1;
			if (clutch.hasWon) {
				player.oneVOneWins += 1;
			}
		}
	}

	return {
		tickrate,
		totalRounds,
		pistolRoundNumbers,
		openingKillIndices,
		playerStats: Array.from(statsMap.values()),
		weaponStats: Array.from(weaponMap.values()),
	};
}
