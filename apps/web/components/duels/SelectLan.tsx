"use client";

import type { MatchSummaryDTO, PlayerSummaryDTO } from "@repo/contracts";
import { useEffect, useMemo } from "react";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../ui/select";

interface SelectLanProps {
	matchMapByMonth: Map<string, MatchSummaryDTO[]>;
	selectedMatchMonth: string;
	setSelectedMatchMonth: (month: string) => void;
	setPlayersInMonth: (players: PlayerSummaryDTO[]) => void;
	disabled?: boolean;
}

export const SelectLan = ({
	matchMapByMonth,
	selectedMatchMonth,
	setSelectedMatchMonth,
	setPlayersInMonth,
	disabled,
}: SelectLanProps) => {
	useEffect(() => {
		const allMatches: MatchSummaryDTO[] =
			selectedMatchMonth === "all"
				? Array.from(matchMapByMonth.values()).flat()
				: (matchMapByMonth.get(selectedMatchMonth) ?? []);

		const playersMap = new Map<string, PlayerSummaryDTO>();

		allMatches.forEach((m) => {
			m.teams.forEach((t) => {
				t.players.forEach((p) => {
					if (p.steamId && !playersMap.has(p.steamId))
						playersMap.set(p.steamId, p);
				});
			});
		});

		setPlayersInMonth(Array.from(playersMap.values()));
	}, [matchMapByMonth, selectedMatchMonth, setPlayersInMonth]);

	const months = useMemo(() => {
		return Array.from(matchMapByMonth.keys()).sort((a, b) => {
			const da = new Date(a).getTime();
			const db = new Date(b).getTime();
			return db - da;
		});
	}, [matchMapByMonth]);

	return (
		<div className="flex flex-col gap-1.5">
			<label
				htmlFor="LAN"
				className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
			>
				LAN
			</label>
			<Select
				value={selectedMatchMonth}
				onValueChange={(v) => {
					setSelectedMatchMonth(v);
				}}
				disabled={disabled}
				name="LAN"
			>
				<SelectTrigger className="w-45">
					<SelectValue placeholder="Selecione a LAN" />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="all">Todas</SelectItem>
					{months.map((m) => (
						<SelectItem key={m} value={m}>
							{m}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</div>
	);
};
