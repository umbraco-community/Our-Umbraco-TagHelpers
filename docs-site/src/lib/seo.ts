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
