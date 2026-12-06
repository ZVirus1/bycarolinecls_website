/**
 * The print page (print.html): one InvoicePreview, filled from the URL fragment.
 *
 * Fragment: base64url of JSON { invoice, paid } where `invoice` is a saved
 * record's shape (lib/invoiceRecord.js) - the same thing the invoice list
 * rebuilds a PDF from. Sets window.__invoiceReady once fonts and the logo are
 * in, so the printer waits for a finished page.
 */
import { createApp, h, nextTick } from 'vue'
import InvoicePreview from './components/InvoicePreview.vue'
import { invoiceToPreviewProps } from './lib/invoicePdf.js'

function readFragment() {
  const raw = (location.hash || '').slice(1)
  if (!raw) return null
  try {
    const b64 = raw.replace(/-/g, '+').replace(/_/g, '/')
    const bin = atob(b64.padEnd(Math.ceil(b64.length / 4) * 4, '='))
    const text = new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)))
    const data = JSON.parse(text)
    return data && typeof data.invoice === 'object' ? data : null
  } catch {
    return null
  }
}

const data = readFragment()
if (!data) {
  document.getElementById('print').textContent = ''
  window.__invoiceReady = 'empty'
} else {
  const props = invoiceToPreviewProps(data.invoice)
  createApp({
    render: () => h(InvoicePreview, { ...props, paid: Boolean(data.paid) }),
  }).mount('#print')
  nextTick(async () => {
    const imgs = [...document.querySelectorAll('#print img')]
    await Promise.all(
      imgs.map((img) =>
        img.complete
          ? null
          : new Promise((res) => img.addEventListener('load', res, { once: true })),
      ),
    )
    await document.fonts.ready
    window.__invoiceReady = true
  })
}
