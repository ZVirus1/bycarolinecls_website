/**
 * The 2026 pricelist, as printed on Caroline's two PDFs.
 *
 * Owner-approved for the public site (Vincent, 2026-12-05: "list and attach
 * the PDF too, price in IDR"). This file is the SITE's copy and is separate
 * from packages/shared/prices.js, which is the admin's invoice seed.
 *
 * To update: replace the PDFs in public/pricelist/ and change the numbers
 * here. Amounts are whole rupiah. Item names are the trade words she prints,
 * so they stay the same in both languages; anything that reads as a sentence
 * (`includes`) has an `id` translation.
 */
export const pricelistYear = 2026

export const pricelistFiles = {
  wedding: '/pricelist/bycarolinecls-wedding-pricelist-2026.pdf',
  general: '/pricelist/bycarolinecls-makeup-pricelist-2026.pdf',
}

export const weddingPackages = [
  {
    name: 'Wedding Day · Half Day',
    kind: 'Wedding Day',
    variant: 'Half Day',
    price: 5_000_000,
    includes: {
      en: ['Makeup + hairdo', 'Free softlens'],
      id: ['Makeup + hairdo', 'Gratis softlens'],
    },
  },
  {
    name: 'Wedding Day · Full Day',
    kind: 'Wedding Day',
    variant: 'Full Day',
    price: 8_000_000,
    featured: true,
    includes: {
      en: ['Makeup + hairdo, including 1× retouch', 'Free trial', 'Free softlens'],
      id: ['Makeup + hairdo, termasuk 1× retouch', 'Gratis trial', 'Gratis softlens'],
    },
  },
  {
    name: 'Wedding Day · Half Day 2×',
    kind: 'Wedding Day',
    variant: 'Half Day 2×',
    price: 8_500_000,
    includes: {
      en: ['Makeup + hairdo on two different days', 'Free softlens'],
      id: ['Makeup + hairdo di dua hari berbeda', 'Gratis softlens'],
    },
  },
  {
    name: 'Engagement · Sangjit · Holy Matrimony',
    kind: 'Engagement',
    variant: 'Sangjit · Holy Matrimony',
    price: 1_800_000,
    includes: {
      en: ['Makeup + hairdo', 'Free softlens'],
      id: ['Makeup + hairdo', 'Gratis softlens'],
    },
  },
]

export const generalGroups = [
  {
    title: 'Party · Sister · Bridesmaid · Graduation',
    items: [
      { name: 'Makeup + hairdo', price: 1_000_000 },
      { name: 'Retouch', price: 1_750_000 },
    ],
  },
  {
    title: 'Mom · Mature',
    items: [
      { name: 'Makeup + hairdo', price: 1_300_000 },
      { name: 'Retouch', price: 2_000_000 },
    ],
  },
]

/** "Rp 5.000.000", the way the PDFs print it, in both languages. */
export const rupiah = (n) => `Rp ${n.toLocaleString('id-ID')}`

// The true lowest price on each list (the wedding card also names engagement
// and sangjit, so the engagement price is its floor).
export const weddingFrom = Math.min(...weddingPackages.map((p) => p.price))
export const generalFrom = Math.min(...generalGroups.flatMap((g) => g.items.map((i) => i.price)))
