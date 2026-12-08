export type MapMeta = {
	name: string;
	icon: string;
	image: string;
};

const MAPS: Record<string, MapMeta> = {
	de_ancient: {
		name: "Ancient",
		icon: "/ancient_logo.webp",
		image: "/ancient_map.webp",
	},
	de_anubis: {
		name: "Anubis",
		icon: "/anubis_logo.webp",
		image: "/anubis_map.webp",
	},
	de_cache: {
		name: "Cache",
		icon: "/cache_logo.webp",
		image: "/cache_map.webp",
	},
	de_cache_d: {
		name: "Cache",
		icon: "/cache_logo.webp",
		image: "/cache_map.webp",
	},
	de_cbble: {
		name: "Cobblestone",
		icon: "/cobble_logo.webp",
		image: "/cobble_map.webp",
	},
	de_cbble_d: {
		name: "Cobblestone",
		icon: "/cobble_logo.webp",
		image: "/cobble_map.webp",
	},
	de_dust2: {
		name: "Dust2",
		icon: "/dust2_logo.webp",
		image: "/dust2_map.webp",
	},
	de_inferno: {
		name: "Inferno",
		icon: "/inferno_logo.webp",
		image: "/inferno_map.webp",
	},
	de_mirage: {
		name: "Mirage",
		icon: "/mirage_logo.webp",
		image: "/mirage_map.webp",
	},
	de_nuke: {
		name: "Nuke",
		icon: "/nuke_logo.webp",
		image: "/nuke_map.webp",
	},
	de_overpass: {
		name: "Overpass",
		icon: "/overpass_logo.webp",
		image: "/overpass_map.webp",
	},
	de_train: {
		name: "Train",
		icon: "/train_logo.webp",
		image: "/train_map.webp",
	},
};

export const MapName: Record<string, string> = Object.fromEntries(
	Object.entries(MAPS).map(([key, meta]) => [key, meta.name]),
);

export const MapIcons: Record<string, string> = Object.fromEntries(
	Object.entries(MAPS).map(([key, meta]) => [key, meta.icon]),
);

export const MapImages: Record<string, string> = Object.fromEntries(
	Object.entries(MAPS).map(([key, meta]) => [key, meta.image]),
);
