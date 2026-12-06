/**
 * What an invoice saves, worked out from the generator's form. ONE copy, used by
 * the admin's Generate Invoice (views/InvoiceView.vue) and by the WhatsApp
 * assistant's endpoint (functions/api/invoices.js), so the two can never save
 * different things. Pure: no Firebase, no browser.
 *
 * Moved here unchanged from InvoiceView's getServicesData / calculateSubtotal
 * and the invoiceData literal in generateInvoice; scripts/invoices.test.mjs
 * pins the output.
 */

/** Line items with a description, as stored on the record. */
export function servicesData(items = []) {
  const services = []
  items.forEach((item) => {
    if (item.description) {
      services.push({
        description: item.description,
        quantity: item.quantity,
        total: item.total,
        numericTotal: Number(String(item.total).replace(/[^\d]/g, '')) || 0,
      })
    }
  })
  return services
}

export function subtotalOf(items = []) {
  let subtotal = 0
  items.forEach((item) => {
    if (item.description) {
      const unit = Number(String(item.total).replace(/[^\d]/g, '')) || 0
      const lineTotal = unit * item.quantity
      subtotal += lineTotal
    }
  })
  return subtotal
}

/**
 * The record Generate Invoice writes (updatedAt / createdAt are the caller's,
 * since Firestore and the browser stamp them differently).
 */
export function invoiceRecord({ formData, items, settled, settledDate, invoiceNumber }) {
  const subtotal = subtotalOf(items)
  return {
    invoiceNumber,
    clientName: formData.name.trim(),
    phone: formData.phone.trim(),
    address: formData.address.trim(),
    appointmentDate: formData.appointmentDate,
    appointmentTime: formData.appointmentTime,
    invoiceDate: formData.invoiceDate,
    services: servicesData(items),
    subtotal,
    // `paid` is an AMOUNT, not a flag - the deposit, or the whole lot on
    // an invoice settled on the spot. Whether it is settled is `settled`,
    // which is the field the invoice list reads.
    paid: settled ? subtotal : subtotal / 2,
    balance: settled ? 0 : subtotal / 2,
    settled,
    settledDate,
    bank: formData.bank,
    accountName: formData.accountName,
    accountNo: formData.accountNo,
    hasInvoice: true,
  }
}

/** What marking an invoice settled (or not) writes: the invoice list's Lunas. */
export function settledPatch(settled, settledDate) {
  return { settled, settledDate }
}
