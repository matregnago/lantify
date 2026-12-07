export const WeaponType = {
	Unknown: "unknown",
	Pistol: "pistol",
	SMG: "smg",
	Shotgun: "shotgun",
	Rifle: "rifle",
	Sniper: "sniper",
	MachineGun: "machine_gun",
	Grenade: "grenade",
	Equipment: "equipment",
	Melee: "melee",
	World: "world",
} as const;

export type WeaponType = (typeof WeaponType)[keyof typeof WeaponType];

export const WeaponName = {
	AK47: "AK-47",
	AUG: "AUG",
	AWP: "AWP",
	Bomb: "C4",
	CZ75: "CZ75 Auto",
	Decoy: "Decoy Grenade",
	Deagle: "Desert Eagle",
	DefuseKit: "Defuse Kit",
	DualBerettas: "Dual Berettas",
	Famas: "FAMAS",
	FiveSeven: "Five-SeveN",
	Flashbang: "Flashbang",
	G3SG1: "G3SG1",
	GalilAR: "Galil AR",
	Glock: "Glock-18",
	HEGrenade: "HE Grenade",
	Helmet: "Kevlar + Helmet",
	Kevlar: "Kevlar Vest",
	Incendiary: "Incendiary Grenade",
	Knife: "Knife",
	M249: "M249",
	M4A1: "M4A1",
	M4A4: "M4A4",
	Mac10: "MAC-10",
	MAG7: "MAG-7",
	Molotov: "Molotov",
	MP5: "MP5-SD",
	MP7: "MP7",
	MP9: "MP9",
	Negev: "Negev",
	Nova: "Nova",
	P2000: "P2000",
	P250: "P250",
	P90: "P90",
	PPBizon: "PP-Bizon",
	Revolver: "R8 Revolver",
	SawedOff: "Sawed-Off",
	Scar20: "SCAR-20",
	Scout: "SSG 08",
	SG553: "SG 553",
	Smoke: "Smoke Grenade",
	Tec9: "Tec-9",
	UMP45: "UMP-45",
	Unknown: "Unknown",
	USP: "USP-S",
	World: "World",
	XM1014: "XM1014",
	Zeus: "Zeus x27",
} as const;

export type WeaponName = (typeof WeaponName)[keyof typeof WeaponName];

export const EconomyType = {
	Pistol: "pistol",
	Eco: "eco",
	Semi: "semi",
	ForceBuy: "force-buy",
	Full: "full",
} as const;

export type EconomyType = (typeof EconomyType)[keyof typeof EconomyType];

export const RoundEndReason = {
	StillInProgress: 0,
	TargetBombed: 1,
	VipEscaped: 2,
	VipKilled: 3,
	TerroristsEscaped: 4,
	CounterTerroristsStoppedEscape: 5,
	TerroristsStopped: 6,
	BombDefused: 7,
	CtWin: 8,
	TerroristWin: 9,
	Draw: 10,
	HostagesRescued: 11,
	TargetSaved: 12,
	HostagesNotRescued: 13,
	TerroristsNotEscaped: 14,
	VipNotEscaped: 15,
	GameStart: 16,
	TerroristsSurrender: 17,
	CounterTerroristsSurrender: 18,
	TerroristsPlanted: 19,
	CounterTerroristsReachedHostage: 20,
} as const;

export type RoundEndReason =
	(typeof RoundEndReason)[keyof typeof RoundEndReason];

export const TeamSide = {
	Unassigned: 0,
	Spectator: 1,
	Terrorist: 2,
	CounterTerrorist: 3,
} as const;

export type TeamSide = (typeof TeamSide)[keyof typeof TeamSide];

export const MapName = {
	Mirage: "de_mirage",
	Inferno: "de_inferno",
	Dust2: "de_dust2",
	Nuke: "de_nuke",
	Overpass: "de_overpass",
	Ancient: "de_ancient",
	Anubis: "de_anubis",
	Train: "de_train",
	Vertigo: "de_vertigo",
	Cache: "de_cache",
	Cobblestone: "de_cbble",
} as const;

export type MapName = (typeof MapName)[keyof typeof MapName];
