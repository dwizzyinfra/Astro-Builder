const CANONICAL_HOSTS = new Set(["dwizzyinfra-site.pages.dev", "dwizzy-infra.pages.dev"]);

export async function onRequest(context) {
	const url = new URL(context.request.url);
	if (CANONICAL_HOSTS.has(url.hostname)) {
		url.protocol = "https:";
		url.hostname = "dwizzyinfra.com";
		return Response.redirect(url.toString(), 301);
	}
	return context.next();
}
