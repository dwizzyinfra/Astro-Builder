export const SITE_URL = "https://dwizzyinfra.com";
export const SITE_NAME = "Dwizzy Infra";
export const COMPANY_NAME = "Dwizzy Infra Private Limited";
export const DEFAULT_OG_IMAGE = "/photos/monopole-towers-looking-up-cover.webp";
export const LOGO_PATH = "/photos/logos/logo-dwizzy-infra.png";

export const OFFICE_ADDRESS =
	"C2-36, UG Floor, KA-323, Sector-12, Pratap Vihar, Ghaziabad, Uttar Pradesh 201009";

export const company = {
	name: COMPANY_NAME,
	alternateName: SITE_NAME,
	slogan: "WE DO EASY",
	url: `${SITE_URL}/`,
	logo: `${SITE_URL}${LOGO_PATH}`,
	image: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
	email: "info@dwizzyinfra.com",
	telephone: "+91 9217762100",
	address: {
		streetAddress: "C2-36, UG Floor, KA-323, Sector-12, Pratap Vihar",
		addressLocality: "Ghaziabad",
		addressRegion: "Uttar Pradesh",
		postalCode: "201009",
		addressCountry: "IN",
	},
	sameAs: [
		"https://www.facebook.com/profile.php?id=61598416914002",
		"https://www.linkedin.com/company/dwizzy-infra/",
		"https://www.instagram.com/dwizzy_infra/",
		"https://www.indiamart.com/dwizzyinfra/",
		"https://www.tradeindia.com/dwizzy-infra-private-limited-180333316/",
		"https://www.justdial.com/Ghaziabad/Dwizzy-Infra-Private-Limited-Vishal-Mega-Mart-Pratap-Vihar-Sector-12/011PXX11-XX11-261230113413-N3P7_BZDET",
	],
	description:
		"Power transmission and pile foundation contractor working Pan India: monopole foundation and erection from 33–765 kV, lattice and NBT tower foundation and erection, transmission line stringing, pile foundations, DMC piling, sheet piling, rock anchoring, pile load testing, and heavy civil works.",
};

export type Crumb = { name: string; href: string };

export function absoluteUrl(path: string): string {
	if (path.startsWith("http://") || path.startsWith("https://")) return path;
	const normalized = path.startsWith("/") ? path : `/${path}`;
	return `${SITE_URL}${normalized}`;
}

export function canonicalUrl(pathname: string): string {
	const path = pathname === "" ? "/" : pathname;
	return absoluteUrl(path);
}

export function organizationJsonLd() {
	return {
		"@context": "https://schema.org",
		"@type": ["GeneralContractor", "LocalBusiness", "Organization"],
		"@id": `${SITE_URL}/#organization`,
		name: company.name,
		alternateName: company.alternateName,
		slogan: company.slogan,
		url: company.url,
		logo: company.logo,
		image: company.image,
		email: company.email,
		telephone: company.telephone,
		address: {
			"@type": "PostalAddress",
			...company.address,
		},
		areaServed: [
			{ "@type": "Country", name: "India" },
			{ "@type": "AdministrativeArea", name: "Delhi NCR" },
			{ "@type": "AdministrativeArea", name: "Uttar Pradesh" },
			{ "@type": "AdministrativeArea", name: "Gujarat" },
			{ "@type": "AdministrativeArea", name: "Punjab" },
			{ "@type": "AdministrativeArea", name: "Madhya Pradesh" },
			{ "@type": "AdministrativeArea", name: "Maharashtra" },
			{ "@type": "AdministrativeArea", name: "Haryana" },
			{ "@type": "AdministrativeArea", name: "Rajasthan" },
			{ "@type": "AdministrativeArea", name: "Uttarakhand" },
			{ "@type": "AdministrativeArea", name: "Chhattisgarh" },
		],
		openingHoursSpecification: [
			{
				"@type": "OpeningHoursSpecification",
				dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
				opens: "10:00",
				closes: "18:00",
			},
		],
		sameAs: company.sameAs,
		taxID: "09AALCD1974E1ZH",
		description: company.description,
		knowsAbout: [
			"Monopole",
			"Monopole contractor",
			"Monopole foundation",
			"Monopole pile foundation",
			"Monopole erection",
			"Monopole transmission line",
			"Transmission line contractor India",
			"Pile foundation contractor",
			"DMC piling",
		],
	};
}

export function breadcrumbJsonLd(crumbs: Crumb[]) {
	return {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: crumbs.map((crumb, index) => ({
			"@type": "ListItem",
			position: index + 1,
			name: crumb.name,
			item: canonicalUrl(crumb.href),
		})),
	};
}

export function serviceJsonLd(input: {
	name: string;
	description: string;
	url: string;
	serviceType: string;
	areaServed?: string;
}) {
	return {
		"@context": "https://schema.org",
		"@type": "Service",
		name: input.name,
		description: input.description,
		url: canonicalUrl(input.url),
		serviceType: input.serviceType,
		provider: {
			"@type": "Organization",
			"@id": `${SITE_URL}/#organization`,
			name: COMPANY_NAME,
		},
		areaServed: input.areaServed
			? { "@type": "AdministrativeArea", name: input.areaServed }
			: { "@type": "Country", name: "India" },
	};
}

export function videoJsonLd(input: {
	name: string;
	description: string;
	thumbnailUrl: string;
	contentUrl: string;
	uploadDate: string;
}) {
	return {
		"@context": "https://schema.org",
		"@type": "VideoObject",
		name: input.name,
		description: input.description,
		thumbnailUrl: absoluteUrl(input.thumbnailUrl),
		contentUrl: absoluteUrl(input.contentUrl),
		uploadDate: input.uploadDate,
	};
}

export function faqJsonLd(faqs: { question: string; answer: string }[]) {
	return {
		"@context": "https://schema.org",
		"@type": "FAQPage",
		mainEntity: faqs.map((faq) => ({
			"@type": "Question",
			name: faq.question,
			acceptedAnswer: {
				"@type": "Answer",
				text: faq.answer,
			},
		})),
	};
}

export const sitemapPaths = [
	"/",
	"/about/",
	"/services/",
	"/services/monopole-contractor/",
	"/services/transmission-line/",
	"/services/monopole-erection/",
	"/services/monopole-foundation/",
	"/services/pile-foundation/",
	"/services/dmc-piling/",
	"/services/stringing/",
	"/services/liner-driving/",
	"/services/sheet-piling/",
	"/services/rock-anchoring/",
	"/services/steel-caisson-foundations/",
	"/monopole-contractor/delhi-ncr/",
	"/monopole-contractor/uttar-pradesh/",
	"/monopole-contractor/gujarat/",
	"/monopole-contractor/punjab/",
	"/monopole-contractor/madhya-pradesh/",
	"/monopole-contractor/rajasthan/",
	"/monopole-contractor/haryana/",
	"/monopole-contractor/uttarakhand/",
	"/monopole-contractor/chhattisgarh/",
	"/monopole-contractor/maharashtra/",
	"/projects/",
	"/projects/pspcl-ludhiana-66kv/",
	"/projects/jalpura-khurja-400kv/",
	"/projects/becharaji-220kv/",
	"/projects/jaisalmer-33kv/",
	"/projects/kalyan-kalwa-pal-220kv/",
	"/certifications/",
	"/faq/",
	"/careers/",
	"/blog/",
	"/blog/benefits-of-piling-foundations-in-construction-projects/",
	"/blog/advantages-and-disadvantages-of-pile-foundation/",
	"/blog/why-dwizzy-is-the-best-infra-pile-foundation-contractors-india/",
	"/blog/pile-load-testing-guide/",
	"/blog/monopole-vs-lattice-tower/",
	"/blog/monopole-erection-process/",
	"/blog/monopole-towers-complete-guide/",
	"/blog/monopole-foundation-transmission-line-india/",
	"/blog/monopole-foundation-design-pile-caisson-open/",
	"/blog/monopole-rock-pile-foundations-hard-ground/",
	"/blog/how-to-choose-a-monopole-contractor-india/",
	"/author/akshay-panwar/",
	"/contact/",
	"/privacyPolicy/",
	"/terms-and-conditions/",
];
