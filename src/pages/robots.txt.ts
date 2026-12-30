import type { APIRoute } from "astro";
import { SITE_URL } from "../lib/seo";

const robotsTxt = `\
User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;

export const GET: APIRoute = () => {
	return new Response(robotsTxt, {
		headers: {
			"Content-Type": "text/plain; charset=utf-8",
		},
	});
};
