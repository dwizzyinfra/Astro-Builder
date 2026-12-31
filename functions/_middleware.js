const CANONICAL_HOSTS = new Set(["dwizzyinfra-site.pages.dev", "dwizzy-infra.pages.dev"]);
const FILE_PATH = /\.[a-zA-Z0-9]+$/;

function canonicalPath(pathname) {
	if (pathname === "/" || pathname.endsWith("/") || FILE_PATH.test(pathname)) return pathname;
	return `${pathname}/`;
}

export async function onRequest(context) {
	const url = new URL(context.request.url);
	const host = url.hostname;
	const nextPath = canonicalPath(url.pathname);
	const needsHostRedirect = CANONICAL_HOSTS.has(host) || host === "www.dwizzyinfra.com";
	const needsSlash = nextPath !== url.pathname;

	if (needsHostRedirect || needsSlash) {
		url.protocol = "https:";
		if (needsHostRedirect) url.hostname = "dwizzyinfra.com";
		url.pathname = nextPath;
		return Response.redirect(url.toString(), 301);
	}
	const response = await context.next();
	if (host.endsWith(".pages.dev")) {
		const headers = new Headers(response.headers);
		headers.set("X-Robots-Tag", "noindex, nofollow");
		return new Response(response.body, { status: response.status, headers });
	}
	return response;
}
