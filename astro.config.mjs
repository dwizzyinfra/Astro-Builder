import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import sitemap from "@astrojs/sitemap";
import { execFileSync } from "node:child_process";

function sourceFile(pathname) {
	const path = pathname.endsWith("/") || pathname === "" ? pathname || "/" : `${pathname}/`;
	if (path === "/") return "src/pages/index.astro";
	if (path === "/blog/") return "src/pages/blog/index.astro";
	if (path.startsWith("/monopole-contractor/")) return "src/pages/monopole-contractor/[region].astro";
	return `src/pages${path.replace(/\/$/, "")}.astro`;
}

function lastmodFor(pathname) {
	try {
		const date = execFileSync("git", ["log", "-1", "--format=%cs", "--", sourceFile(pathname)], {
			encoding: "utf8",
		}).trim();
		return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined;
	} catch {
		return undefined;
	}
}

export default defineConfig({
	integrations: [
		tailwind(),
		sitemap({
			serialize(item) {
				const lastmod = lastmodFor(new URL(item.url).pathname);
				return lastmod ? { ...item, lastmod } : item;
			},
		}),
	],
	site: "https://dwizzyinfra.com/",
});
