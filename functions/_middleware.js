const CANONICAL_HOSTS = new Set(["dwizzyinfra-site.pages.dev", "dwizzy-infra.pages.dev"]);
const FILE_PATH = /\.[a-zA-Z0-9]+$/;

function canonicalPath(pathname) {
	if (pathname === "/" || pathname.endsWith("/") || FILE_PATH.test(pathname)) return pathname;
	return `${pathname}/`;
}

function passThrough(response, extra) {
	const headers = new Headers(response.headers);
	if (extra) {
		for (const [key, value] of Object.entries(extra)) headers.set(key, value);
	}
	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers,
	});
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

	try {
		const response = await context.next();
		if (host.endsWith(".pages.dev")) {
			return passThrough(response, { "X-Robots-Tag": "noindex, nofollow" });
		}
		return passThrough(response);
	} catch {
		return new Response(JSON.stringify({
			ok: false,
			error: "The enquiry could not be delivered. Please call +91 9217762100 or use WhatsApp.",
		}), {
			status: 502,
			headers: { "Content-Type": "application/json; charset=utf-8" },
		});
	}
}
