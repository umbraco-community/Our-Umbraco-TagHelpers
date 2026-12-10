import type { StarlightRouteData } from '@astrojs/starlight/route-data';

type Head = StarlightRouteData['head'];

export const siteName = 'Our Umbraco TagHelpers';

/** What search results show as the home page's title, instead of the site name twice. */
const homeTitle = `${siteName}: Razor tag helpers for Umbraco CMS`;

/**
 * The `<title>` and `og:title` for a page. Like Starlight's own, `og:title` leaves off the site name, which
 * `og:site_name` already gives. A tag helper page's own title is just its name, such as `<our-img>`, which says
 * nothing to someone searching, so it gains "tag helper for Umbraco". Returns undefined to keep Starlight's titles.
 */
export function searchTitle(route: StarlightRouteData): { title: string; ogTitle: string } | undefined {
	if (route.id === '') return { title: homeTitle, ogTitle: homeTitle };
	if (route.entry.data.usage) {
		const ogTitle = `${route.entry.data.title} tag helper for Umbraco`;
		return { title: `${ogTitle} | ${siteName}`, ogTitle };
	}
	return undefined;
}

/** Replaces the page's `<title>` and `og:title`. */
export function setTitle(head: Head, { title, ogTitle }: { title: string; ogTitle: string }) {
	for (const tag of head) {
		if (tag.tag === 'title') tag.content = title;
		else if (tag.tag === 'meta' && tag.attrs?.property === 'og:title') tag.attrs.content = ogTitle;
	}
}

const siteUrl = new URL(import.meta.env.BASE_URL, import.meta.env.SITE).href;
const repo = 'https://github.com/umbraco-community/Our-Umbraco-TagHelpers';
const websiteId = `${siteUrl}#website`;
const packageId = `${siteUrl}#package`;
const community = { '@type': 'Organization', name: 'Umbraco Community', url: 'https://github.com/umbraco-community' };

/**
 * Structured data (schema.org JSON-LD) for search engines and AI answers: the site and the package it documents on
 * the home page, and on every other page an article about the package with its breadcrumb trail.
 */
export function structuredData(route: StarlightRouteData, url: string) {
	const website = {
		'@type': 'WebSite',
		'@id': websiteId,
		url: siteUrl,
		name: siteName,
		description: 'Documentation for Our.Umbraco.TagHelpers, a community package of Razor tag helpers for Umbraco CMS.',
		inLanguage: 'en',
		publisher: community,
	};
	if (route.id === '') {
		const software = {
			'@type': 'SoftwareSourceCode',
			'@id': packageId,
			name: 'Our.Umbraco.TagHelpers',
			description: route.entry.data.description,
			url: siteUrl,
			codeRepository: repo,
			programmingLanguage: 'C#',
			runtimePlatform: '.NET',
			license: `${repo}/blob/v2/dev/LICENSE`,
			author: community,
			sameAs: ['https://www.nuget.org/packages/Our.Umbraco.TagHelpers', 'https://marketplace.umbraco.com/package/our.umbraco.taghelpers'],
		};
		return { '@context': 'https://schema.org', '@graph': [website, software] };
	}

	// Home > (Tag helpers >) this page. Only the tag helpers group has a page of its own to link to.
	const trail = [{ name: 'Home', item: siteUrl }];
	if (route.id.startsWith('tag-helpers/')) trail.push({ name: 'Tag helpers', item: `${siteUrl}tag-helpers/` });
	trail.push({ name: route.entry.data.title, item: url });

	const article = {
		'@type': 'TechArticle',
		headline: route.entry.data.title,
		description: route.entry.data.description,
		url,
		inLanguage: 'en',
		isPartOf: { '@id': websiteId },
		about: { '@id': packageId },
		...(route.lastUpdated ? { dateModified: route.lastUpdated.toISOString() } : {}),
	};
	const breadcrumbs = {
		'@type': 'BreadcrumbList',
		itemListElement: trail.map((crumb, i) => ({ '@type': 'ListItem', position: i + 1, ...crumb })),
	};
	return { '@context': 'https://schema.org', '@graph': [website, article, breadcrumbs] };
}

/** Adds `data` to the page's `<head>` as a JSON-LD script. `<` is escaped so a title such as `<our-img>` can't end the script early. */
export function addStructuredData(head: Head, data: object) {
	head.push({
		tag: 'script',
		attrs: { type: 'application/ld+json' },
		content: JSON.stringify(data).replace(/</g, '\\u003c'),
	});
}

/** The page's canonical address, as Starlight wrote it into the head. */
export function canonicalUrl(head: Head): string | undefined {
	const link = head.find((tag) => tag.tag === 'link' && tag.attrs?.rel === 'canonical');
	return typeof link?.attrs?.href === 'string' ? link.attrs.href : undefined;
}
