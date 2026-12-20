type IndexingSetting = { searchIndexing?: boolean | null }

/** Search engines may index the site unless it is switched off in Site Settings → SEO. */
export const indexingAllowed = (settings: IndexingSetting) => settings.searchIndexing !== false

/** For responses that cannot carry a robots meta tag (feeds, calendar). */
export const robotsHeaders = (settings: IndexingSetting): Record<string, string> =>
  indexingAllowed(settings) ? {} : { 'X-Robots-Tag': 'noindex, nofollow' }
