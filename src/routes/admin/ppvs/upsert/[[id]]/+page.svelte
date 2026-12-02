<script lang="ts">
	import Box from '$lib/components/box/box.svelte';
	import AsyncForm from '$lib/components/forms/async-form.svelte';
	import ImageInput from '$lib/components/forms/inputs/image-input.svelte';
	import Input from '$lib/components/forms/inputs/input.svelte';
	import RadioList from '$lib/components/forms/inputs/radio-list.svelte';
	import ToggleInput from '$lib/components/forms/inputs/toggle-input.svelte';

	let { data } = $props();
	let ppv = $derived(data.upsertDatas)!;
	const currentYear = new Date().getFullYear();
</script>

<AsyncForm
	action="upsert"
	method="post"
	classes="admin-form"
	buttonText="Actualizar PPV"
	redirect="/admin/ppvs"
	updateId={data.updateId}
>
	<input type="hidden" name="action" value={data.isUpdate ? 'update' : 'create'} />

	<div class="w1 grid grid-two-column gap-medium responsive">
		<Box title="Datos" icon="info-circle">
			<div class="w1 flex column gap-small">
				<div class="w1 grid grid-two-column gap-small responsive">
					<Input label="Nombre" name="name" required value={ppv.name} />
					<Input
						label="Abreviatura"
						name="abbreviation"
						value={ppv.abbreviation}
						maxLength={10}
						required
					/>
				</div>

				<Input
					label="Combate especifico"
					name="specific_match"
					bind:value={ppv.specific_match_type}
				/>

				<ImageInput label="Imagen" name="image" bind:image={ppv.image as string} />
				<RadioList label="Activo" name="ppv_type" bind:value={ppv.type} options={data.ppvTypes} />

				<div class="w1 grid grid-two-column gap-small">
					<ToggleInput label="Activo" name="active" checked={ppv.active} />
				</div>
			</div>
		</Box>

		<Box title="Calendario" icon="calendar-event">
			<div class="w1 grid grid-two-column gap-small responsive">
				<Input label="Estadio" name="stadium" bind:value={ppv.stadium} />
				<Input label="Ciudad" name="city" bind:value={ppv.city} />
			</div>

			<div class="w1 flatpickr-container" style="padding: 0 10px">
				<label class="label form-label" for="game_date">Fecha de celebración</label>
				<input
					type="date"
					id="game_date"
					name="game_date"
					class="w1 flatpickr-input"
					bind:value={ppv.game_date}
					min={`${currentYear - 1}-01-01`}
					max={`${currentYear + 2}-12-31`}
				/>
			</div>

			<div class="w1 description-block form-item">
				<label class="label form-label" for="description">Descripcion</label>
				<textarea
					id="description"
					class="description"
					placeholder="Descripción"
					name="description"
					bind:value={ppv.description}
				></textarea>
			</div>
		</Box>
	</div>
</AsyncForm>
