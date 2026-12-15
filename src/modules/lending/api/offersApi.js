import client from '@/services'

/** Lender offers: /api/v1/offers */
export default {
  /** Open offers for borrowers. filters: { amount, termMonths, maxRate } (all optional) */
  async browse(filters = {}) {
    const { data } = await client.get('/offers', { params: { ...filters, size: 100 } })
    return data.content
  },

  async mine() {
    const { data } = await client.get('/offers/mine', { params: { size: 100 } })
    return data.content
  },

  async create(offer) {
    const { data } = await client.post('/offers', offer)
    return data
  },

  /** action: 'pause' | 'resume' | 'close' */
  async changeStatus(offerId, action) {
    const { data } = await client.post(`/offers/${offerId}/${action}`)
    return data
  },
}
