// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightLlmsTxt from 'starlight-llms-txt';

const repo = 'https://github.com/umbraco-community/Our-Umbraco-TagHelpers';

// Served from GitHub Pages at https://umbraco-community.github.io/Our-Umbraco-TagHelpers/
// To move to a custom domain later, set `site` to it and make the default `base` '/'.
// Pull request previews (docs-preview.yml) are served from the root of their own address, so they build
// with DOCS_BASE=/ and DOCS_SITE set to that address (the share image and canonical links then point there).
const site = process.env.DOCS_SITE || 'https://umbraco-community.github.io';
const base = process.env.DOCS_BASE || '/Our-Umbraco-TagHelpers';

// The picture LinkedIn, Slack, Discord and others show when a page is shared (public/og-image.png,
// 1200 x 630). Without it they pick the first image on the page, such as a contributor's avatar.
const shareImage = new URL(`${base.replace(/\/$/, '')}/og-image.png`, site).href;
// A pull request preview (DOCS_SITE set) mustn't show up in search results next to the real site.
const isPreview = Boolean(process.env.DOCS_SITE);

const shareImageAlt = 'Our Umbraco TagHelpers: less C# in your Razor, more HTML. Razor tag helpers for Umbraco 16, 17, 18 and 19.';

export default defineConfig({
	site,
	base,
	trailingSlash: 'always',
	// Contributors' GitHub avatars are downloaded and resized at build time
	image: { remotePatterns: [{ protocol: 'https', hostname: 'avatars.githubusercontent.com' }] },
	integrations: [
		starlight({
			title: 'Our Umbraco TagHelpers',
			description:
				'A community package of ASP.NET Core Razor tag helpers for Umbraco CMS 16, 17, 18 and 19.',
			favicon: '/favicon.png',
			head: [
				{ tag: 'meta', attrs: { property: 'og:image', content: shareImage } },
				{ tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
				{ tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
				{ tag: 'meta', attrs: { property: 'og:image:alt', content: shareImageAlt } },
				{ tag: 'meta', attrs: { name: 'twitter:image', content: shareImage } },
				...(isPreview ? [{ tag: /** @type {const} */ ('meta'), attrs: { name: 'robots', content: 'noindex' } }] : []),
			],
			social: [{ icon: 'github', label: 'GitHub', href: repo }],
			editLink: { baseUrl: `${repo}/edit/v2/dev/docs-site/` },
			// The date each page last changed in git. Shown at the foot of the page and given to search engines.
			lastUpdated: true,
			customCss: [
				'@fontsource-variable/literata/opsz.css',
				'@fontsource-variable/source-sans-3/wght.css',
				'@fontsource-variable/jetbrains-mono/wght.css',
				'./src/styles/brand.css',
			],
			components: {
				SiteTitle: './src/components/SiteTitle.astro',
				PageTitle: './src/components/PageTitle.astro',
				ThemeProvider: './src/components/ThemeProvider.astro',
				ThemeSelect: './src/components/ThemeSelect.astro',
			},
			routeMiddleware: './src/route-middleware.ts',
			// llms.txt, llms-full.txt and llms-small.txt: the docs as plain text for AI assistants (llmstxt.org)
			plugins: [
				starlightLlmsTxt({
					projectName: 'Our.Umbraco.TagHelpers',
					description:
						'A community NuGet package of ASP.NET Core Razor tag helpers for Umbraco CMS 16, 17, 18 and 19 (one package, multi-targeted net9.0, net10.0 and net11.0).',
					details: [
						'- Install with `dotnet add package Our.Umbraco.TagHelpers`, then add `@addTagHelper *, Our.Umbraco.TagHelpers` to `Views/_ViewImports.cshtml`.',
						'- Tag helpers are used in Razor views either as their own element (such as `<our-img>`) or as an attribute on any element (such as `our-if`).',
						'- Version 1.x is for Umbraco 9 to 15; this documentation is for version 2.',
					].join('\n'),
					customSets: [
						{ label: 'Tag helpers', paths: ['tag-helpers/**'], description: 'every tag helper, its attributes and examples' },
					],
					promote: ['index*', 'getting-started/**', 'tag-helpers/**'],
					// Avatars and names only
					exclude: ['contributors'],
				}),
			],
			// Code block themes and styles are in ec.config.mjs
			sidebar: [
				{ label: 'Getting started', items: [{ autogenerate: { directory: 'getting-started' } }] },
				{ label: 'Tag helpers', items: [{ autogenerate: { directory: 'tag-helpers' } }] },
				{ label: 'Release notes', slug: 'release-notes' },
				{ label: 'Contributors', slug: 'contributors' },
				{ label: 'Contributing', items: [{ autogenerate: { directory: 'contributing' } }] },
			],
		}),
	],
});
