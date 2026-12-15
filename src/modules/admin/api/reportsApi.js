import client from '@/services'

/** Admin: reports and platform settings. */
export default {
  /** from/to: "YYYY-MM-DD" */
  async portfolio(from, to) {
    return (await client.get('/admin/reports/portfolio', { params: { from, to } })).data
  },

  async settings() {
    return (await client.get('/admin/settings')).data
  },
}
