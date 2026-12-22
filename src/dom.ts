function getElement<T extends HTMLElement>(id: string, type: new () => T): T {
	const element = document.getElementById(id);
	if (!(element instanceof type)) {
		throw new Error(`#${id} not found`);
	}
	return element;
}

export const loginForm = getElement("login", HTMLFormElement);
export const signupButton = getElement("signup", HTMLButtonElement);
export const logoutButton = getElement("logout", HTMLButtonElement);
export const app = getElement("app", HTMLElement);
export const nuisNav = getElement("nuis", HTMLElement);
export const emptyText = getElement("empty", HTMLParagraphElement);
export const logsDiv = getElement("logs", HTMLDivElement);
export const addLogButton = getElement("add-log", HTMLButtonElement);
export const photoInput = getElement("photo", HTMLInputElement);
export const emojiDialog = getElement("emoji-dialog", HTMLDialogElement);
export const preview = getElement("preview", HTMLImageElement);
export const emojiInput = getElement("emoji", HTMLInputElement);
export const nuiDialog = getElement("nui-dialog", HTMLDialogElement);
export const nuiName = getElement("nui-name", HTMLInputElement);
export const nuiIcon = getElement("nui-icon", HTMLInputElement);
export const imageDialog = getElement("image-dialog", HTMLDialogElement);
export const fullImage = getElement("full-image", HTMLImageElement);
export const loading = getElement("loading", HTMLSpanElement);
export const loadingText = getElement("loading-text", HTMLSpanElement);
