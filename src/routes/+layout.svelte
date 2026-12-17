<script lang="ts">
	import '../css/global.css';
	import 'bootstrap-icons/font/bootstrap-icons.css';
	import 'quill/dist/quill.snow.css';
	import { SvelteToast } from '@zerodevx/svelte-toast';
	import Sidebar from '$lib/components/sidebar/sidebar.svelte';
	import ServiceWorker from '$lib/components/worker/service-worker.svelte';
	import GlobalUtilLinks from './global-admin-links/global-util-links.svelte';
	import { page } from '$app/state';
	import MetaTagsSeo from '$lib/components/seo/meta-tags-seo.svelte';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';

	let { data, children } = $props();

	onMount(() => {
		const hasAlreadyVisited = Boolean(sessionStorage.getItem('isFirstTime'));
		if (data.userIsAdmin && !data.isAdminPage && !hasAlreadyVisited) {
			// when an admin user visits the site for the first time and is not on an admin page, redirect to the admin page
			sessionStorage.setItem('isFirstTime', '1');
			goto('/admin/dashboard');
		}
	});
</script>

<MetaTagsSeo page={page.data} />

{#if data.isAdminPage}
	<Sidebar url={data.path} />
{/if}

<main
	class="app-main-entrypoint page-{data.pageRouteSlug} {data.isAdminPage
		? 'admin-page'
		: 'public-page'}"
>
	<SvelteToast
		options={{
			duration: 4000,
			initial: 40,
			intro: { y: 250 },
			dismissable: true,
			classes: ['wwe-app-toast', 'custom-toast']
		}}
	/>

	<ServiceWorker />
	{@render children()}

	{#if data.userIsAdmin && !data.isAdminPage}
		<GlobalUtilLinks />
	{/if}
</main>
