/**
 * Payment methods, matching the backend's PaymentMethod enum. Money moves outside LendMe
 * (no gateway); members record the receipt. The server checks the format again.
 */
export const paymentMethods = [
  { value: 'MPESA', title: 'M-Pesa', hint: 'The 10-character code in the M-Pesa SMS, e.g. SLK4H7X2PQ', pattern: /^[A-Z0-9]{10}$/ },
  { value: 'BANK_TRANSFER', title: 'Bank transfer', hint: 'The bank reference (4–30 letters, digits or -)', pattern: /^[A-Z0-9-]{4,30}$/ },
  { value: 'CASH', title: 'Cash', hint: 'The receipt number', pattern: /^[A-Z0-9 /-]{1,30}$/ },
]

export const methodOf = (value) => paymentMethods.find((m) => m.value === value)

/** "M-Pesa SLK4H7X2PQ", or a dash for payments recorded before receipts existed. */
export const describeReceipt = (receipt) => (receipt ? `${methodOf(receipt.method)?.title ?? receipt.method} ${receipt.reference}` : '—')
