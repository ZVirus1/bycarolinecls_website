/**
 * Per-page, per-language search metadata, plus the structured data.
 *
 * Imported by BOTH the browser bundle and the Node prerender script, so it
 * stays dependency-free ESM. The prerenderer is what actually matters: social
 * crawlers (facebookexternalhit, LinkedInBot, Twitterbot, WhatsApp) never run
 * JavaScript, so anything set from Vue at runtime is invisible to them.
 */
import { DEFAULT_LOCALE, LOCALES, localePath } from './paths.js'

export const ORIGIN = 'https://bycarolinecls.com'

/** The routes worth indexing. `key` ties a route to its metadata below. */
export const PAGES = [
  { key: 'home', path: '/', priority: '1.0', changefreq: 'weekly' },
  { key: 'portfolio', path: '/portfolio', priority: '0.9', changefreq: 'daily' },
  { key: 'pricelist', path: '/pricelist', priority: '0.9', changefreq: 'monthly' },
  { key: 'about', path: '/about', priority: '0.7', changefreq: 'monthly' },
  { key: 'book', path: '/book', priority: '0.9', changefreq: 'monthly' },
]

/**
 * Titles stay under ~60 characters and descriptions under ~155 so Google
 * shows them whole rather than truncating mid-sentence.
 *
 * The Indonesian set is not a translation of the English - it targets what
 * brides in Medan actually type: "MUA Medan", "makeup pengantin Medan",
 * "makeup artist pengantin". Translating the English titles literally would
 * have produced pages that rank for nothing.
 *
 * The one exception is the Indonesian home title, which carries "Bridal Makeup
 * Artist" rather than "Makeup Artist Pengantin" so that it matches the heading
 * on the page. "MUA Medan" - by far the higher-volume of the two terms - is
 * still first in the title, and "makeup pengantin" is still in the description,
 * the body copy and the other three Indonesian titles.
 */
export const SEO = {
  en: {
    home: {
      title: 'Bridal Makeup Artist in Medan | Bycarolinecls',
      description:
        'Bridal makeup by Caroline in Medan, Indonesia: weddings, sangjit, holy matrimony and parties. See recent work, check the pricelist and book on WhatsApp.',
    },
    portfolio: {
      title: 'Bridal Makeup Portfolio, Medan | Bycarolinecls',
      description:
        'Recent bridal, wedding and prewedding makeup by Caroline in Medan, straight from Instagram. Tap any look to open the post.',
    },
    pricelist: {
      title: 'Pricelist 2026: Bridal & Party Makeup Medan | Bycarolinecls',
      description:
        'Wedding, engagement, sangjit, party and family makeup prices in Medan for 2026, in rupiah. Download the PDF pricelist and book on WhatsApp.',
    },
    about: {
      title: 'About Caroline, Bridal Makeup Artist in Medan',
      description:
        'Meet Caroline, a bridal makeup artist in Medan, certified in Bangkok, Australia and Indonesia. How she works and how to book your date.',
    },
    book: {
      title: 'Book Your Makeup | Bycarolinecls, Medan',
      description:
        'Fill in the booking form and send it to Caroline on WhatsApp: your name, date, address and ready time. Reply within 24 hours.',
    },
  },
  id: {
    home: {
      title: 'MUA Medan | Bridal Makeup Artist - Bycarolinecls',
      description:
        'Makeup pengantin oleh Caroline di Medan: wedding, sangjit, holy matrimony, dan pesta. Lihat hasil terbaru, cek pricelist, dan booking lewat WhatsApp.',
    },
    portfolio: {
      title: 'Portofolio Makeup Pengantin Medan | Bycarolinecls',
      description:
        'Hasil makeup pengantin, wedding, dan sangjit terbaru oleh Caroline di Medan, langsung dari Instagram. Klik foto untuk membuka postingannya.',
    },
    pricelist: {
      title: 'Pricelist MUA Medan 2026 | Bycarolinecls',
      description:
        'Harga makeup wedding, engagement, sangjit, pesta, dan keluarga di Medan tahun 2026. Download pricelist PDF dan booking lewat WhatsApp.',
    },
    about: {
      title: 'Tentang Caroline, MUA Pengantin di Medan',
      description:
        'Kenalan sama Caroline, MUA pengantin di Medan, bersertifikat dari Bangkok, Australia, dan Indonesia. Cara kerjanya dan cara booking tanggalmu.',
    },
    book: {
      title: 'Booking Makeup | MUA Medan - Bycarolinecls',
      description:
        'Isi form booking makeup dan kirim langsung ke Caroline lewat WhatsApp: nama, tanggal, alamat, dan jam ready. Dibalas dalam 24 jam.',
    },
  },
}

/**
 * The social card image.
 *
 * One image for both languages. It was two, until the strapline on the page
 * itself became English in both - a card reading "MAKEUP ARTIST PENGANTIN"
 * over a page headed "Bridal Makeup Artist" is a mismatch a visitor sees.
 * Callers still pass a locale; it is ignored here so a second card can come
 * back later without touching every call site.
 */
export const ogImage = () => `${ORIGIN}/og-image.png`

export const canonicalFor = (locale, path) => `${ORIGIN}${localePath(locale, path)}`

/**
 * LocalBusiness structured data.
 *
 * City-level address only, by choice: Caroline travels to clients and there is
 * no public studio street address to publish. `areaServed` carries the local
 * signal instead, which is what a service-area business is supposed to use.
 * Prices come from content/pricelist.js, the same numbers the pricelist page
 * and the PDFs show. No telephone: the site offers WhatsApp, not calls.
 */
export function jsonLd(locale, services) {
  const isID = locale === 'id'
  return {
    '@context': 'https://schema.org',
    '@type': 'BeautySalon',
    '@id': `${ORIGIN}/#business`,
    name: 'Bycarolinecls',
    alternateName: isID ? 'Bycarolinecls - MUA Pengantin Medan' : 'Bycarolinecls Bridal Makeup',
    description: SEO[locale].home.description,
    url: canonicalFor(locale, '/'),
    image: ogImage(locale),
    logo: `${ORIGIN}/icon-512.png`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Medan',
      addressRegion: isID ? 'Sumatera Utara' : 'North Sumatra',
      addressCountry: 'ID',
    },
    areaServed: [
      { '@type': 'City', name: 'Medan' },
      { '@type': 'AdministrativeArea', name: isID ? 'Sumatera Utara' : 'North Sumatra' },
    ],
    knowsLanguage: ['id-ID', 'en'],
    // Spelled out rather than imported from content/site.js: this file is also
    // run by scripts/prerender.js in Node, and it stays free of the site's
    // content module on purpose. Keep in step with `socials` there.
    sameAs: ['https://www.instagram.com/bycarolinecls/', 'https://www.tiktok.com/@bycarolinecls'],
    founder: {
      '@type': 'Person',
      name: 'Caroline',
      jobTitle: 'Bridal Makeup Artist',
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: isID ? 'Layanan' : 'Services',
      itemListElement: services.map((s) => ({
        '@type': 'Offer',
        price: s.price,
        priceCurrency: 'IDR',
        itemOffered: { '@type': 'Service', name: s.name, serviceType: s.category },
      })),
    },
  }
}

/** Every language version of one page, for hreflang and the sitemap. */
export const alternatesFor = (path) =>
  LOCALES.map((l) => ({ locale: l, href: `${ORIGIN}${localePath(l, path)}` }))

export { DEFAULT_LOCALE, LOCALES }
