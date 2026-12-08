type ValueTier = {
	minPercent: number;
	color: string;
	label: string;
};

const VALUE_TIERS: readonly ValueTier[] = [
	{ minPercent: 90, color: "#22c55e", label: "Excelente" },
	{ minPercent: 75, color: "#4ade80", label: "Ótimo" },
	{ minPercent: 60, color: "#84cc16", label: "Bom" },
	{ minPercent: 50, color: "#facc15", label: "Ok" },
	{ minPercent: 40, color: "#fb923c", label: "Ruim" },
	{ minPercent: 35, color: "#ea580c", label: "Péssimo" },
	{ minPercent: 25, color: "#dc2626", label: "Terrível" },
	{
		minPercent: Number.NEGATIVE_INFINITY,
		color: "#991b1b",
		label: "Desastroso",
	},
];

const FALLBACK_TIER = VALUE_TIERS[VALUE_TIERS.length - 1] as ValueTier;

function getTier(value: number, maxValue: number): ValueTier {
	if (!Number.isFinite(value) || !Number.isFinite(maxValue) || maxValue <= 0) {
		return FALLBACK_TIER;
	}
	const percentage = (value / maxValue) * 100;
	return VALUE_TIERS.find((t) => percentage >= t.minPercent) ?? FALLBACK_TIER;
}

export const colorByMaxValue = (value: number, maxValue: number): string =>
	getTier(value, maxValue).color;

export const labelByMaxValue = (value: number, maxValue: number): string =>
	getTier(value, maxValue).label;
