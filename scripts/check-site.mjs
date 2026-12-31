import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";

const dist = new URL("../dist", import.meta.url).pathname;
const errors = [];

function walk(dir, files = []) {
	for (const name of readdirSync(dir)) {
		const path = join(dir, name);
		if (statSync(path).isDirectory()) walk(path, files);
		else files.push(path);
	}
	return files;
}

const htmlFiles = walk(dist).filter((file) => file.endsWith(".html"));
const hrefs = new Set();

for (const file of htmlFiles) {
	const html = readFileSync(file, "utf8");
	const titles = html.match(/<title>/g) || [];
	const h1s = html.match(/<h1[\s>]/g) || [];
	const canonicals = html.match(/rel="canonical"/g) || [];
	if (titles.length !== 1) errors.push(`${file}: expected one title, found ${titles.length}`);
	if (h1s.length !== 1) errors.push(`${file}: expected one h1, found ${h1s.length}`);
	if (!file.endsWith("404.html") && canonicals.length !== 1) errors.push(`${file}: expected one canonical`);
	for (const match of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
		try {
			JSON.parse(match[1]);
		} catch {
			errors.push(`${file}: invalid JSON-LD`);
		}
	}
	for (const match of html.matchAll(/(?:href|src)="(\/[^"#?]*)"/g)) hrefs.add(match[1]);
}

for (const href of hrefs) {
	const target = join(dist, href);
	const ok =
		existsSync(target) ||
		existsSync(join(target, "index.html")) ||
		existsSync(`${target}.html`);
	if (!ok) errors.push(`missing ${href}`);
}

const sitemap = readFileSync(join(dist, "sitemap.xml"), "utf8");
for (const match of sitemap.matchAll(/<loc>https:\/\/dwizzyinfra\.com([^<]*)<\/loc>/g)) {
	const path = match[1];
	if (!existsSync(join(dist, path, "index.html")) && path !== "/") {
		if (!(path === "/" && existsSync(join(dist, "index.html")))) errors.push(`sitemap missing ${path}`);
	}
}
if (!sitemap.includes("https://dwizzyinfra.com/</loc>") && !existsSync(join(dist, "index.html"))) {
	errors.push("sitemap missing homepage");
}

if (errors.length) {
	console.error(errors.join("\n"));
	process.exit(1);
}
console.log(`Checked ${htmlFiles.length} pages, ${hrefs.size} internal URLs, sitemap OK`);
