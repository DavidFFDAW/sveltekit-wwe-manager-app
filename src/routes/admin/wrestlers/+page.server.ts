import { WrestlerConstants } from '$lib/constants/wrestler.constants';
import { wrestlers } from '$lib/server/dao/repositories/wrestler.repository.js';
import { Helpers } from '$lib/server/server.helpers.js';
import FormService from '$lib/services/form.service.js';
import type { Prisma } from '@prisma/client';
import { fail } from '@sveltejs/kit';

export async function load({ url }) {
	const search = (url.searchParams.get('search') ?? '').trim().slice(0, 255);
	const requestedPage = Number(url.searchParams.get('page') ?? 1);
	const currentPage = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
	const genderFilter =
		WrestlerConstants.genders.find((option) => option.value === url.searchParams.get('gender'))
			?.value ?? '';
	const statusFilter =
		WrestlerConstants.statuses.find((option) => option.value === url.searchParams.get('status'))
			?.value ?? '';

	const filters: Prisma.WrestlerWhereInput = {};
	if (genderFilter) {
		filters.sex = genderFilter;
	}
	if (search) {
		filters.name = { contains: search };
	}
	if (statusFilter) {
		filters.status = statusFilter;
	}

	const [total, wrestlerList] = await wrestlers.paginate(
		currentPage,
		{
			orderBy: {
				name: 'asc'
			},
			where: filters
		},
		10
	);

	return {
		filters: {
			sex: genderFilter,
			status: statusFilter,
			search: search
		},
		page: currentPage,
		wrestlers: wrestlerList,
		total: total
	};
}

export const actions = {
	quick_create: async ({ request, locals }) => {
		if (!Helpers.hasPermission(locals))
			return fail(403, { success: false, error: 'No tienes permiso para realizar esta acción.' });

		const formData = await FormService.fromRequest(request);
		const name = formData.get('name').slice(0, 255);
		if (!name) return fail(400, { success: false, error: 'El nombre es obligatorio.' });

		const slug = Helpers.slugify(name);
		const existing = await wrestlers.exists({ slug });
		if (existing) return fail(400, { success: false, error: 'El luchador ya existe.' });

		const datas: Prisma.WrestlerCreateInput = {
			name: name,
			slug: Helpers.slugify(name),
			overall: formData.getNumber('overall') ?? 82,
			finisher: formData.get('finisher', 'placeholder').slice(0, 255),
			image_name: '',
			twitter_acc: '',
			twitter_name: '',
			status: 'active',
			brand: 'raw',
			sex: 'm',
		};

		try {
			await wrestlers.create(datas);
			return { success: true };
		} catch (error) {
			return fail(500, { success: false, error: 'Error al crear el luchador.' });
		}
	}
};