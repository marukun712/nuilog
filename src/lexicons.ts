import * as v from "@atcute/lexicons/validations";

export const nuiSchema = v.object({
	$type: v.literal("blue.maril.nuilog.nui"),
	name: v.string(),
	icon: v.blob(),
	createdAt: v.datetimeString(),
});

export const logSchema = v.object({
	$type: v.literal("blue.maril.nuilog.log"),
	nui: v.object({
		uri: v.resourceUriString(),
		cid: v.cidString(),
	}),
	image: v.blob(),
	emojis: v.array(v.string()),
	createdAt: v.datetimeString(),
});

export type Nui = v.InferOutput<typeof nuiSchema>;
export type Log = v.InferOutput<typeof logSchema>;
