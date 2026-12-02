import { Helpers } from "$lib/server/server.helpers";
import { ppv } from "$lib/server/dao/repositories/ppv.repository.js";
import FormService from "$lib/services/form.service.js";
import type { PPV, Prisma } from "@prisma/client";

export async function load({ params }) {
	const slug = Number(params.id);
	const upsertData = !isNaN(slug)
		? await ppv.getById(slug)
		: {} as PPV;
	const active = await ppv.getActivePPVs();
	const isUpdate = Boolean(slug) && !isNaN(slug);

	return {
		ppvs: active,
		updateId: slug,
		upsertDatas: upsertData,
		isUpdate: isUpdate,
		ppvTypes: ppv.types
	};
}

export const actions = {
	upsert: async ({ request, params }) => {
		try {
			const id = Number(params.id);
			const form = await FormService.fromRequest(request);
			const { updateId, isUpdate } = form.getUpsertState();
			if (id !== updateId) return Helpers.error('El id no coincide');

			const { error, message } = form.checkRequiredFields(ppv.getRequiredFields());
			if (error) return Helpers.error(message);

			const upsertData: Prisma.PPVCreateInput = {
				name: form.get('name'),
				abbreviation: form.get('abbreviation'),
				specific_match_type: form.get('specific_match'),
				image: form.get('image'),
				type: form.get('ppv_type'),
				description: form.get('description'),
				active: form.getToggle('active'),
				stadium: form.get('stadium'),
				city: form.get('city'),
				game_date: form.getDatePPV('game_date')
			};

			const databaseOperation: () => Promise<PPV | null> = isUpdate
				? () => ppv.updateById(updateId, upsertData)
				: () => ppv.create(upsertData);

			const upserted = await databaseOperation();
			if (!upserted) return Helpers.error('Algo salió mal al intentar guardar el PPV');
			return Helpers.success('Operación completada con éxito');
		} catch (error) {
			console.error(error);
			return Helpers.error('Ocurrió un error al procesar el formulario');
		}
	}
};