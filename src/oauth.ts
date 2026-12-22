import {
	CompositeDidDocumentResolver,
	LocalActorResolver,
	PlcDidDocumentResolver,
	WebDidDocumentResolver,
	XrpcHandleResolver,
} from "@atcute/identity-resolver";
import type { ActorIdentifier } from "@atcute/lexicons/syntax";
import { isDid } from "@atcute/lexicons/syntax";
import {
	configureOAuth,
	createAuthorizationUrl,
	finalizeAuthorization,
	getStoredSession,
	OAuthUserAgent,
	signOut,
} from "@atcute/oauth-browser-client";

const scope =
	"atproto repo:blue.maril.nuilog.nui repo:blue.maril.nuilog.log blob:image/*";
const redirectUri = `${location.origin}/`;
const clientId =
	location.hostname === "127.0.0.1"
		? `http://localhost?redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent(scope)}`
		: `${location.origin}/oauth-client-metadata.json`;

export const actorResolver = new LocalActorResolver({
	handleResolver: new XrpcHandleResolver({
		serviceUrl: "https://public.api.bsky.app",
	}),
	didDocumentResolver: new CompositeDidDocumentResolver({
		methods: {
			plc: new PlcDidDocumentResolver(),
			web: new WebDidDocumentResolver(),
		},
	}),
});

configureOAuth({
	metadata: { client_id: clientId, redirect_uri: redirectUri },
	identityResolver: actorResolver,
});

export async function login(handle: ActorIdentifier) {
	const url = await createAuthorizationUrl({
		target: { type: "account", identifier: handle },
		scope,
	});
	await new Promise((resolve) => setTimeout(resolve, 200));
	location.assign(url);
}

export async function signup() {
	const url = await createAuthorizationUrl({
		target: { type: "pds", serviceUrl: "https://bsky.social" },
		scope,
		prompt: "create",
	});
	await new Promise((resolve) => setTimeout(resolve, 200));
	location.assign(url);
}

export async function restore(): Promise<OAuthUserAgent | undefined> {
	const params = new URLSearchParams(location.hash.slice(1));
	if (params.has("state")) {
		history.replaceState(null, "", location.pathname + location.search);
		const { session } = await finalizeAuthorization(params);
		const agent = new OAuthUserAgent(session);
		localStorage.setItem("did", agent.sub);
		return agent;
	}

	const savedDid = localStorage.getItem("did");
	if (!savedDid || !isDid(savedDid)) {
		return undefined;
	}
	const session = getStoredSession(savedDid);
	return session ? new OAuthUserAgent(session) : undefined;
}

export async function logout(agent: OAuthUserAgent) {
	await signOut(agent.sub);
	localStorage.removeItem("did");
}
