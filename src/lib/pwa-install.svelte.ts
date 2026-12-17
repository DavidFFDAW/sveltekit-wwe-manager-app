interface InstallPromptEvent extends Event {
	prompt(): Promise<void>;
	userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export const pwaInstall = $state({
	prompt: null as InstallPromptEvent | null,
	standalone: false,
	installed: false,
	error: ''
});

// Capture the event for the whole app, including visits that start outside the home page.
export function initializePwaInstall() {
	const displayMode = window.matchMedia('(display-mode: standalone)');
	const updateDisplayMode = () => {
		pwaInstall.standalone = displayMode.matches ||
			(navigator as Navigator & { standalone?: boolean }).standalone === true;
	};
	updateDisplayMode();
	displayMode.addEventListener('change', updateDisplayMode);

	window.addEventListener('beforeinstallprompt', (event) => {
		event.preventDefault();
		pwaInstall.prompt = event as InstallPromptEvent;
		pwaInstall.error = '';
	});
	window.addEventListener('appinstalled', () => {
		pwaInstall.installed = true;
		pwaInstall.prompt = null;
		pwaInstall.error = '';
	});
}

export async function installPwa() {
	const prompt = pwaInstall.prompt;
	if (!prompt) return;
	// Each event can only be used once, including when the user dismisses it.
	pwaInstall.prompt = null;
	pwaInstall.error = '';
	try {
		await prompt.prompt();
		const choice = await prompt.userChoice;
		if (choice.outcome === 'accepted') pwaInstall.installed = true;
	} catch {
		pwaInstall.error = 'No se pudo abrir la instalación. Inténtalo desde el menú del navegador.';
	}
}
