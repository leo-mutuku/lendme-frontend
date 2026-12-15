import client from '@/services'

/**
 * Data for the borrower, lender and admin dashboards.
 *
 * Adapter: the backend sends camelCase records (GET /dashboard/borrower, /dashboard/lender,
 * /admin/dashboard); the dashboard components read the snake_case shape below.
 * Keeping the translation here means the components don't change when the API does.
 */

const shortRef = (id) => `#${id.slice(0, 8)}`

/** A backend LoanRow as LoansTable shows it. Loans are repaid by their due date, so the whole balance is "next". */
const toTableLoan = (row) => ({
  id: shortRef(row.id),
  title: row.offerTitle,
  counterparty: row.counterparty,
  principal: row.principal,
  to_repay: row.balance,
  next_payment_date: row.dueDate,
  next_payment_amount: row.balance,
  status: row.status === 'COMPLETED' ? 'repaid' : row.status.toLowerCase(),
})

const adapters = {
  borrower: (d) => ({
    stats: {
      total_borrowed: d.totalBorrowed,
      loans_count: d.loansCount,
      outstanding: d.outstanding,
      next_repayment: d.nextRepayment, // { amount, date, loan } or null
      on_time_rate: d.onTimeRate,
    },
    progress: { repaid: d.repaid, percent: d.percentRepaid },
    applications: { under_review: d.applicationsAwaitingDecision, open_offers: d.openOffers },
    loans: d.loans.map(toTableLoan),
  }),

  lender: (d) => ({
    stats: {
      total_lent: d.totalLent,
      loans_count: d.loansCount,
      outstanding_principal: d.outstandingPrincipal,
      expected_repayments: d.expectedRepayments,
      overdue_amount: d.overdueAmount,
      overdue_count: d.overdueCount,
    },
    progress: { repaid: d.repaid, percent: d.percentRepaid, members_helped: d.membersHelped },
    review_queue: { awaiting: d.requestsAwaiting, verified: d.requestsFromVerifiedMembers },
    loans: d.loans.map(toTableLoan),
  }),

  admin: (d) => ({
    stats: {
      members: d.members,
      borrowers: d.borrowers,
      lenders: d.lenders,
      total_disbursed: d.totalDisbursed,
      loans_count: d.loansCount,
      outstanding: d.outstanding,
      overdue_amount: d.overdueAmount,
      overdue_rate: d.overdueRate,
      fees_earned: 0, // LendMe charges no platform fees
    },
    verifications: d.awaitingVerification.map((m) => ({
      id: m.id,
      name: `${m.firstName} ${m.lastName}`,
      role: m.accountTypes.includes('LENDER') ? 'lender' : 'borrower',
      submitted_at: m.joinedAt,
    })),
    transactions: d.latestTransactions.map((t) => ({
      ref: shortRef(t.id),
      date: t.date,
      type: t.type === 'REPAYMENT' ? 'Repayment' : 'Loan paid out',
      member: `${t.from} → ${t.to}`,
      amount: t.amount,
      status: 'completed',
    })),
  }),
}

const endpoints = {
  borrower: '/dashboard/borrower',
  lender: '/dashboard/lender',
  admin: '/admin/dashboard',
}

export default {
  /** @param {'borrower' | 'lender' | 'admin'} role */
  async summary(role) {
    if (!endpoints[role]) throw new Error(`Unknown dashboard role: ${role}`)
    const { data } = await client.get(endpoints[role])
    return adapters[role](data)
  },
}
