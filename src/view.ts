import {
	Check,
	createIcons,
	HeartPlus,
	LoaderCircle,
	LogIn,
	LogOut,
	Plus,
	UserPlus,
	X,
} from "lucide";
import { blobUrl, type NuiRecord } from "./api";
import {
	addLogButton,
	emptyText,
	fullImage,
	imageDialog,
	loading,
	loadingText,
	logsDiv,
	nuisNav,
} from "./dom";
import type { Log } from "./lexicons";

let loadingCount = 0;

export function renderIcons() {
	createIcons({
		icons: { Check, HeartPlus, LoaderCircle, LogIn, LogOut, Plus, UserPlus, X },
	});
}

export async function withLoading<T>(label: string, task: Promise<T>) {
	loadingCount++;
	loadingText.textContent = label;
	loading.hidden = false;
	try {
		return await task;
	} finally {
		loadingCount--;
		loading.hidden = loadingCount === 0;
	}
}

export function renderNuis(
	nuis: NuiRecord[],
	selectedUri: string,
	onSelect: (nui: NuiRecord) => void,
	onAdd?: () => void,
) {
	nuisNav.replaceChildren();
	for (const nui of nuis) {
		const button = document.createElement("button");
		button.type = "button";
		button.setAttribute("aria-pressed", String(nui.uri === selectedUri));
		const icon = document.createElement("img");
		icon.alt = "";
		blobUrl(nui.value.icon).then((url) => (icon.src = url));
		button.append(icon, " ", nui.value.name);
		button.addEventListener("click", () => onSelect(nui));
		nuisNav.append(button);
	}

	if (onAdd) {
		const addButton = document.createElement("button");
		addButton.type = "button";
		addButton.title = "ぬいを追加";
		addButton.innerHTML = '<i data-lucide="heart-plus"></i>';
		addButton.addEventListener("click", onAdd);
		nuisNav.append(addButton);
	}

	emptyText.hidden = nuis.length > 0 || !onAdd;
	addLogButton.hidden = nuis.length === 0 || !onAdd;
	renderIcons();
}

export function renderLogs(logs: Log[]) {
	logsDiv.replaceChildren();
	for (const log of logs) {
		const figure = document.createElement("figure");
		const image = document.createElement("img");
		image.alt = "";
		blobUrl(log.image).then((url) => (image.src = url));
		image.addEventListener("click", () => {
			fullImage.src = image.src;
			imageDialog.showModal();
		});
		const emojis = document.createElement("h1");
		emojis.textContent = log.emojis.join(" ");
		figure.append(image, emojis);
		logsDiv.append(figure);
	}
}
