import type {} from "@atcute/atproto";
import { Client, ok, simpleFetchHandler } from "@atcute/client";
import { type Blob as LexBlob, safeParse } from "@atcute/lexicons";
import type { ActorIdentifier, Did } from "@atcute/lexicons/syntax";
import type { OAuthUserAgent } from "@atcute/oauth-browser-client";
import { type Log, logSchema, type Nui, nuiSchema } from "./lexicons";
import { actorResolver } from "./oauth";

export type NuiRecord = { uri: string; cid: string; value: Nui };

let rpc: Client;
let did: Did;
const blobUrls = new Map<string, string>();

export function useAgent(agent: OAuthUserAgent) {
	rpc = new Client({ handler: agent });
	did = agent.sub;
}

export async function useActor(actor: ActorIdentifier) {
	const resolved = await actorResolver.resolve(actor);
	rpc = new Client({ handler: simpleFetchHandler({ service: resolved.pds }) });
	did = resolved.did;
}

export async function blobUrl(blob: LexBlob): Promise<string> {
	const cid = blob.ref.$link;
	const cached = blobUrls.get(cid);
	if (cached) {
		return cached;
	}
	const data = await ok(
		rpc.get("com.atproto.sync.getBlob", { params: { did, cid }, as: "blob" }),
	);
	const url = URL.createObjectURL(data);
	blobUrls.set(cid, url);
	return url;
}

export async function listNuis(): Promise<NuiRecord[]> {
	const data = await ok(
		rpc.get("com.atproto.repo.listRecords", {
			params: { repo: did, collection: "blue.maril.nuilog.nui", limit: 100 },
		}),
	);
	const nuis: NuiRecord[] = [];
	for (const record of data.records) {
		const result = safeParse(nuiSchema, record.value);
		if (result.ok) {
			nuis.push({ uri: record.uri, cid: record.cid, value: result.value });
		}
	}
	return nuis;
}

export async function listLogs(nuiUri: string): Promise<Log[]> {
	const data = await ok(
		rpc.get("com.atproto.repo.listRecords", {
			params: { repo: did, collection: "blue.maril.nuilog.log", limit: 100 },
		}),
	);
	const logs: Log[] = [];
	for (const record of data.records) {
		const result = safeParse(logSchema, record.value);
		if (result.ok && result.value.nui.uri === nuiUri) {
			logs.push(result.value);
		}
	}
	return logs;
}

export async function createNui(name: string, icon: File): Promise<string> {
	const upload = await ok(
		rpc.post("com.atproto.repo.uploadBlob", { input: icon }),
	);
	const data = await ok(
		rpc.post("com.atproto.repo.createRecord", {
			input: {
				repo: did,
				collection: "blue.maril.nuilog.nui",
				record: {
					$type: "blue.maril.nuilog.nui",
					name,
					icon: upload.blob,
					createdAt: new Date().toISOString(),
				},
			},
		}),
	);
	return data.uri;
}

export async function createLog(nui: NuiRecord, image: File, emojis: string[]) {
	const upload = await ok(
		rpc.post("com.atproto.repo.uploadBlob", { input: image }),
	);
	await ok(
		rpc.post("com.atproto.repo.createRecord", {
			input: {
				repo: did,
				collection: "blue.maril.nuilog.log",
				record: {
					$type: "blue.maril.nuilog.log",
					nui: { uri: nui.uri, cid: nui.cid },
					image: upload.blob,
					emojis,
					createdAt: new Date().toISOString(),
				},
			},
		}),
	);
}
