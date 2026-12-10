import client from '@/services'

/** Approved loans: /api/v1/loans */
export default {
  /** Loans where I am the borrower or the lender. */
  async mine() {
    return (await client.get('/loans/mine')).data
  },

  /** One loan with its repayments. */
  async get(id) {
    return (await client.get(`/loans/${id}`)).data
  },

  async repay(id, amount) {
    return (await client.post(`/loans/${id}/repayments`, { amount })).data
  },

  /** Admin: run the daily status check now, optionally for another date ("YYYY-MM-DD"). */
  async runStatusCheck(date) {
    return (await client.post('/admin/loans/status-check', null, { params: { date } })).data
  },
}
