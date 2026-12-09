/**
 * Data for the borrower, lender and admin dashboards.
 *
 * TEMPORARY: the backend has no dashboard-summary endpoint yet, so summary()
 * returns empty figures in the shape each dashboard reads. That lets the screens
 * render after login. When the endpoint exists, replace the body with e.g.:
 *
 *   const { data } = await client.get(`/dashboard/${role}`)
 *   return data
 */

const EMPTY = {
  borrower: () => ({
    stats: { total_borrowed: 0, loans_count: 0, outstanding: 0, next_repayment: null, on_time_rate: 100 },
    progress: { repaid: 0, percent: 0 },
    applications: { under_review: 0, open_offers: 0 },
    loans: [],
  }),
  lender: () => ({
    stats: {
      total_lent: 0, loans_count: 0, outstanding_principal: 0,
      expected_repayments: 0, overdue_amount: 0, overdue_count: 0,
    },
    progress: { repaid: 0, percent: 0, members_helped: 0 },
    review_queue: { awaiting: 0, verified: 0 },
    loans: [],
  }),
  admin: () => ({
    stats: {
      members: 0, borrowers: 0, lenders: 0, total_disbursed: 0, loans_count: 0,
      outstanding: 0, overdue_amount: 0, overdue_rate: 0, fees_earned: 0,
    },
    verifications: [],
    transactions: [],
  }),
}

export default {
  /** @param {'borrower' | 'lender' | 'admin'} role */
  async summary(role) {
    const empty = EMPTY[role]
    if (!empty) throw new Error(`Unknown dashboard role: ${role}`)
    return empty()
  },
}
