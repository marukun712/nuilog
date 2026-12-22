import index from "./index.html";

const server = Bun.serve({
	hostname: "127.0.0.1",
	port: 3000,
	routes: {
		"/": index,
		"/:handle": index,
		"/oauth-client-metadata.json": Bun.file(
			"./public/oauth-client-metadata.json",
		),
	},
	development: true,
});

console.log(`nuilog: ${server.url}`);
