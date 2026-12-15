import client from '@/services'

/** Approved loans: /api/v1/loans */
export default {
  /** My loans in the current mode: borrowed (borrower) or lent (lender). */
  async mine() {
    return (await client.get('/loans/mine')).data
  },

  /** One loan with its repayments. */
  async get(id) {
    return (await client.get(`/loans/${id}`)).data
  },

  /** receipt: { method, reference } of the payment the borrower made. */
  async repay(id, amount, receipt) {
    return (await client.post(`/loans/${id}/repayments`, {
      amount, paymentMethod: receipt.method, paymentReference: receipt.reference.trim(),
    })).data
  },

  /** Admin: run the daily status check now, optionally for another date ("YYYY-MM-DD"). */
  async runStatusCheck(date) {
    return (await client.post('/admin/loans/status-check', null, { params: { date } })).data
  },
}
