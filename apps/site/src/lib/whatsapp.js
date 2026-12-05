import { whatsappNumber } from '../content/site.js'
import { DEFAULT_LOCALE, translate } from '../i18n/index.js'

/**
 * Builds a wa.me link with a pre-filled message.
 * wa.me works on both mobile (opens the app) and desktop (opens WhatsApp Web).
 */
export function whatsappLink(message) {
  const base = `https://wa.me/${whatsappNumber}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

/**
 * A plain "hello, I'd like to ask about booking" opener, for the contact
 * links that are not the booking form (About, the holding page).
 */
export function enquiryMessage({ locale = DEFAULT_LOCALE } = {}) {
  const t = (key) => translate(locale, key)
  return [t('wa.hello'), '', t('wa.enquiry')].join('\n')
}

/**
 * The booking form, as Caroline's own "WAJIB ISI FORM DENGAN LENGKAP" form.
 *
 * The field labels are HER labels, word for word and in Indonesian on both
 * language versions of the site: it is the form she already sends clients by
 * hand, so every booking reaches her in the one shape she (and her assistant)
 * already reads. Only the greeting follows the page's language. The date is
 * written out in Indonesian for the same reason.
 */
export const BOOKING_LABELS = {
  name: 'Nama',
  date: 'Tanggal',
  address: 'Alamat',
  ready: 'Jam harus READY (selesai makeup)',
  event: 'Acara',
  phone: 'No telp',
  instagram: 'Instagram',
}

export function bookingMessage(form, locale = DEFAULT_LOCALE) {
  const t = (key) => translate(locale, key)
  const value = {
    ...form,
    date: form.date ? formatDate(form.date) : '',
    instagram: form.instagram ? `@${form.instagram.replace(/^@+/, '').trim()}` : '-',
  }
  const lines = Object.entries(BOOKING_LABELS).map(
    ([k, label]) => `${label} : ${String(value[k] ?? '').trim()}`,
  )
  return [`${t('wa.hello')} ${t('wa.book')}`, '', ...lines].join('\n')
}

function formatDate(iso) {
  const d = new Date(`${iso}T00:00:00`)
  return isNaN(d)
    ? iso
    : d.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
}
