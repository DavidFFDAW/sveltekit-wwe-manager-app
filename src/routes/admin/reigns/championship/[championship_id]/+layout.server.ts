import { championship } from '$lib/server/dao/repositories/championship.repository.js';
import { reigns } from '$lib/server/dao/repositories/reigns.repository';

export const load = async ({ params }) => {
	console.count('[LAYOUT] Carga de estadísticas');
	const championshipId = Number(params.championship_id);
	const [longestReign, shortestReign, moreDefencesReign, wrestlerRanking] = await Promise.all([
		reigns.getLongestReignForChampionship(championshipId),
		reigns.getShortestReignForChampionship(championshipId),
		reigns.getMoreDefencesReignForChampionship(championshipId),
		reigns.getWrestlerRankingForChampionship(championshipId)
	]);

	const championshipData = await championship.getById(championshipId);

	const firstReign = await reigns.getRow({
		select: {
			won_date: true
		},
		where: {
			Championship: { id: championshipId }
		},
		orderBy: { won_date: 'asc' },
		take: 1
	});
	const currentYear = new Date().getFullYear();
	const firstYear = firstReign?.won_date ? firstReign.won_date.getFullYear() : currentYear;
	const differentYears = Array.from(
		{ length: Math.abs(currentYear + 1 - firstYear) },
		(_, i) => firstYear + i
	);

	return {
		championshipId,
		championshipData,
		years: differentYears,
		championship_stats: {
			longestReign,
			shortestReign,
			moreDefencesReign,
			mostTimesChampion: wrestlerRanking[0] ?? null
		}
	};
};
