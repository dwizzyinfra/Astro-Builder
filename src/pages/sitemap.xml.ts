import type { APIRoute } from "astro";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { canonicalUrl, sitemapPaths } from "../lib/seo";

export const prerender = true;

function sourceFile(path: string): string {
	if (path === "/") return "src/pages/index.astro";
	if (path.startsWith("/monopole-contractor/")) return "src/pages/monopole-contractor/[region].astro";
	const trimmed = path.replace(/\/$/, "");
	const direct = `src/pages${trimmed}.astro`;
	if (existsSync(direct)) return direct;
	return `src/pages${trimmed}/index.astro`;
}

function lastmodFor(path: string): string | null {
	try {
		const date = execFileSync("git", ["log", "-1", "--format=%cs", "--", sourceFile(path)], {
			encoding: "utf8",
		}).trim();
		return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null;
	} catch {
		return null;
	}
}

export const GET: APIRoute = () => {
	const urls = sitemapPaths
		.map((path) => {
			const lastmod = lastmodFor(path);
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
