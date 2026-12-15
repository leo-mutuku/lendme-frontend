import client from '@/services'

/** Simulated money movements (disbursements and repayments). */
export default {
  /** Mine in the current mode; each has direction 'IN' or 'OUT'. */
  async mine() {
    return (await client.get('/transactions/mine')).data
  },

  /** Admin: every transaction on the platform. */
  async all() {
    return (await client.get('/admin/transactions')).data
  },
}
