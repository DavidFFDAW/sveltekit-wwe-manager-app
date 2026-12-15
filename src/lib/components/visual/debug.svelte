<script>
	let { datas, full = true } = $props();
	let jsonData = $derived(JSON.stringify(datas, null, 4));

	const exportData = () => {
		const blob = new Blob([jsonData], { type: 'application/json' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = 'data.json';
		a.click();
		setTimeout(() => {
			URL.revokeObjectURL(url);
			a.remove();
		}, 100);
	};
</script>

<pre class="dev" class:full>
	<button type="button" onclick={exportData}>
		Exportar
	</button>
{jsonData}
</pre>

<style>
	pre.dev {
		color: greenyellow;
		background: #001722;
		font-family: monospace;
		padding: 1rem;
		border-radius: 8px;
		border: 1px solid greenyellow;
		overflow: auto;
		opacity: 0.8;
	}

	pre.dev.full {
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		z-index: 9999;
	}
</style>
