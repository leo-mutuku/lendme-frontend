import client from '@/services'

/** Loan applications: /api/v1/applications */
export default {
  /** Borrower applies to an offer: { offerId, amount, termMonths, purpose } */
  async apply(application) {
    const { data } = await client.post('/applications', application)
    return data
  },

  /** Applications I sent (borrower). */
  async mine(status) {
    const { data } = await client.get('/applications/mine', { params: { status, size: 100 } })
    return data.content
  },

  /** Applications to my offers (lender). */
  async received(status) {
    const { data } = await client.get('/applications/received', { params: { status, size: 100 } })
    return data.content
  },

  async withdraw(id) {
    return (await client.post(`/applications/${id}/withdraw`)).data
  },

  async startReview(id) {
    return (await client.post(`/applications/${id}/review`)).data
  },

  /** receipt: { method, reference } of the money the lender sent. */
  async approve(id, receipt) {
    return (await client.post(`/applications/${id}/approve`, {
      paymentMethod: receipt.method, paymentReference: receipt.reference.trim(),
    })).data
  },

  async reject(id, reason) {
    return (await client.post(`/applications/${id}/reject`, { reason })).data
  },
}
