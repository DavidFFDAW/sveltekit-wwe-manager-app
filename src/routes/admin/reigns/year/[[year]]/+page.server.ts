import { error } from '@sveltejs/kit';
import { reigns } from '$lib/server/dao/repositories/reigns.repository.js';
import type { PageServerLoad } from './$types';

export const load = (async ({ params }) => {
	const currentYear = new Date().getFullYear();
	const year = Number(params.year ?? currentYear);
	if (!Number.isInteger(year) || year < 1000 || year > 9998) {
		error(400, 'El año debe ser un número entre 1000 y 9998.');
	}
	const startOfYear = new Date(Date.UTC(year, 0, 1));
	const startOfNextYear = new Date(Date.UTC(year + 1, 0, 1));
	const firstReign = await reigns.getRow({
		select: { id: true, won_date: true },
		orderBy: { won_date: 'asc' }
	});
	const firstYear = Math.min(firstReign?.won_date.getUTCFullYear() ?? currentYear, year);
	const lastYear = Math.max(currentYear, year);
	const availableYears = Array.from({ length: lastYear - firstYear + 1 }, (_, i) => firstYear + i);

	// El intervalo del reinado debe solaparse con el año consultado.
	const yearReigns = await reigns.get({
		where: {
			won_date: { lt: startOfNextYear },
			OR: [{ lost_date: { gte: startOfYear } }, { lost_date: null }]
		},
		include: {
			Championship: { select: { id: true, name: true, image: true } },
			Wrestler: { select: { id: true, name: true, image_name: true } },
			Partner: { select: { id: true, name: true, image_name: true } },
			Team: { select: { id: true, name: true } }
		},
		orderBy: [{ won_date: 'asc' }, { lost_date: 'asc' }, { id: 'asc' }]
	});
	return { year, yearReigns, availableYears };
}) satisfies PageServerLoad;
