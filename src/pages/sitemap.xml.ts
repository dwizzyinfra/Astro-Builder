import type { APIRoute } from "astro";
import { canonicalUrl, sitemapPaths } from "../lib/seo";
import pageLastmod from "../lib/pageLastmod.json";

export const prerender = true;

export const GET: APIRoute = () => {
	const urls = sitemapPaths
		.map((path) => {
			const lastmod = pageLastmod[path as keyof typeof pageLastmod];
			const lastmodLine = lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : "";
			return `  <url>\n    <loc>${canonicalUrl(path)}</loc>${lastmodLine}\n  </url>`;
		})
		.join("\n");

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

	return new Response(body, {
		headers: {
			"Content-Type": "application/xml; charset=utf-8",
		},
	});
};
