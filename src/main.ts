import { isActorIdentifier } from "@atcute/lexicons/syntax";
import type { OAuthUserAgent } from "@atcute/oauth-browser-client";
import {
	createLog,
	createNui,
	listLogs,
	listNuis,
	type NuiRecord,
	useActor,
	useAgent,
} from "./api";
import {
	addLogButton,
	app,
	emojiDialog,
	emojiInput,
	loginForm,
	logoutButton,
	nuiDialog,
	nuiIcon,
	nuiName,
	photoInput,
	preview,
	signupButton,
} from "./dom";
import { emojiPicker, pickEmojis } from "./emoji";
import { login, logout, restore, signup } from "./oauth";
import { renderIcons, renderLogs, renderNuis, withLoading } from "./view";

let agent: OAuthUserAgent | undefined;
let nuis: NuiRecord[] = [];
let selectedUri = "";
const query = new URLSearchParams(location.search);
const viewHandle = (query.get("handle") ?? "").replace(/^@/, "");

async function loadNuis() {
	nuis = await withLoading("読み込み中", listNuis());
	if (!selectedUri) {
		const name = query.get("name");
		selectedUri = nuis.find((nui) => nui.value.name === name)?.uri ?? "";
	}
	if (!nuis.some((nui) => nui.uri === selectedUri)) {
		selectedUri = nuis[0]?.uri ?? "";
	}
	showNuis();
	await loadLogs();
}

function showNuis() {
	renderNuis(
		nuis,
		selectedUri,
		selectNui,
		viewHandle ? undefined : openNuiDialog,
	);
}

async function loadLogs() {
	renderLogs(await withLoading("読み込み中", listLogs(selectedUri)));
}

function selectNui(nui: NuiRecord) {
	selectedUri = nui.uri;
	showNuis();
	loadLogs();
}

function openNuiDialog() {
	nuiName.value = "";
	nuiIcon.value = "";
	nuiDialog.returnValue = "";
	nuiDialog.showModal();
}

function cleanEmojiInput() {
	emojiInput.value = pickEmojis(emojiInput.value).join("");
}

loginForm.addEventListener("submit", async (event) => {
	event.preventDefault();
	const handle = String(new FormData(loginForm).get("handle"))
		.trim()
		.replace(/^@/, "");
	if (!isActorIdentifier(handle)) {
		alert("ハンドルが正しくありません");
		return;
	}
	await withLoading("ログイン中", login(handle));
});

signupButton.addEventListener("click", async () => {
	await withLoading("移動中", signup());
});

logoutButton.addEventListener("click", async () => {
	if (agent) {
		await withLoading("ログアウト中", logout(agent));
	}
	location.reload();
});

addLogButton.addEventListener("click", () => {
	photoInput.value = "";
	photoInput.click();
});

photoInput.addEventListener("change", () => {
	const file = photoInput.files?.[0];
	if (!file) {
		return;
	}
	preview.src = URL.createObjectURL(file);
	emojiInput.value = "";
	emojiDialog.returnValue = "";
	emojiDialog.showModal();
});

emojiInput.addEventListener("input", (event) => {
	if (event instanceof InputEvent && event.isComposing) {
		return;
	}
	cleanEmojiInput();
});
emojiInput.addEventListener("compositionend", cleanEmojiInput);

emojiInput.after(emojiPicker);
emojiPicker.addEventListener("emoji-click", (event) => {
	emojiInput.value += event.detail.unicode ?? "";
	cleanEmojiInput();
});

emojiDialog.addEventListener("close", async () => {
	URL.revokeObjectURL(preview.src);
	const file = photoInput.files?.[0];
	const nui = nuis.find((item) => item.uri === selectedUri);
	const emojis = pickEmojis(emojiInput.value);
	if (
		emojiDialog.returnValue !== "ok" ||
		!file ||
		!nui ||
		emojis.length === 0
	) {
		return;
	}
	addLogButton.disabled = true;
	try {
		await withLoading("保存中", createLog(nui, file, emojis));
		await loadLogs();
	} finally {
		addLogButton.disabled = false;
	}
});

nuiDialog.addEventListener("close", async () => {
	const file = nuiIcon.files?.[0];
	const name = nuiName.value.trim();
	if (nuiDialog.returnValue !== "ok" || !file || !name) {
		return;
	}
	selectedUri = await withLoading("保存中", createNui(name, file));
	await loadNuis();
});

async function start() {
	renderIcons();
	if (viewHandle) {
		if (!isActorIdentifier(viewHandle)) {
			alert("ハンドルが正しくありません");
			return;
		}
		await withLoading("読み込み中", useActor(viewHandle));
		app.hidden = false;
		await loadNuis();
		return;
	}
	agent = await withLoading("ログイン中", restore());
	if (!agent) {
		loginForm.hidden = false;
		return;
	}
	useAgent(agent);
	app.hidden = false;
	logoutButton.hidden = false;
	await loadNuis();
}

start();
