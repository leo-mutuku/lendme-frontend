/**
 * Help content. Plain data, so it can be edited without touching the page.
 * Each section says who it is for: 'all', 'borrower' or 'lender'.
 */
export default [
  {
    for: 'all',
    title: 'Your account',
    questions: [
      {
        q: 'Why do I get a code every time I log in?',
        a: 'For your safety, after your password we email a 6-digit code. It proves the person logging in can read your email. The code works for 10 minutes.',
      },
      {
        q: 'Can I both borrow and lend?',
        a: 'Yes. Under Profile & settings, turn on Borrow and Lend. Each time you log in you choose one, and you can switch any time from the menu at the top right.',
      },
      {
        q: 'What is identity verification (KYC)?',
        a: 'An administrator checks that your name and ID number belong to you. You need it before you can lend. Until then your account shows “Not verified yet” under Profile & settings.',
      },
      {
        q: 'Is real money moved?',
        a: 'No. Members pay each other directly (M-Pesa, bank transfer or cash) and record the receipt in LendMe. There is no payment gateway. A receipt can be recorded only once.',
      },
      {
        q: 'I forgot my password.',
        a: 'On the login page choose “Forgot password”. We email a code you can use to set a new one. Every device is then signed out.',
      },
    ],
  },
  {
    for: 'borrower',
    title: 'Borrowing',
    questions: [
      {
        q: 'How do I get a loan?',
        a: 'Open Find offers, filter by the amount, term and interest you want, then Apply. The lender reviews your request and approves or rejects it. You get an email either way.',
      },
      {
        q: 'How much will I repay?',
        a: 'Interest is flat: amount × rate. Borrowing KES 10,000 at 10% means repaying KES 11,000 in total by the due date. The form shows the total before you send it.',
      },
      {
        q: 'Can I cancel a request?',
        a: 'Yes, under My applications, while it is still “Submitted”. Once the lender starts reviewing it, it can no longer be withdrawn.',
      },
      {
        q: 'How do I repay?',
        a: 'Pay the lender first, for example by M-Pesa. Then open My loans, choose Repay, and enter the amount and the M-Pesa receipt from the SMS (e.g. SLK4H7X2PQ). You can pay part or all of the balance while the loan is active or overdue.',
      },
      {
        q: 'What happens if I pay late?',
        a: 'The day after the due date the loan becomes Overdue. If it is still unpaid 30 days after the due date it becomes Defaulted and can no longer be repaid on LendMe. You and the lender are emailed at each step.',
      },
    ],
  },
  {
    for: 'lender',
    title: 'Lending',
    questions: [
      {
        q: 'How do I start lending?',
        a: 'Once your identity is verified, open Offers and create one: the amounts you lend, your total budget, the interest rate and the terms in months. Members can then apply.',
      },
      {
        q: 'How do I decide on a request?',
        a: 'Open Review requests. Start review to show the borrower you are looking at it. To approve, first send the money (for example by M-Pesa), then Approve and enter the receipt; the loan starts today. Or Reject with a reason, which is emailed to them.',
      },
      {
        q: 'Can I stop receiving requests?',
        a: 'Pause an offer to stop new requests for a while, and resume it later. Close it to end it for good. An offer whose budget is used up shows “Fully lent”.',
      },
      {
        q: 'How do I know when I am repaid?',
        a: 'You get an email for every repayment. Transactions lists them all, and My loans shows what each borrower still owes.',
      },
    ],
  },
]

/** What each status means, as shown on the chips around the app. */
export const statuses = [
  { group: 'Offers', items: [['OPEN', 'Members can apply.'], ['PAUSED', 'Hidden for now; can be resumed.'], ['EXHAUSTED', 'The budget is used up.'], ['CLOSED', 'Ended for good.']] },
  { group: 'Requests', items: [['SUBMITTED', 'Sent; the lender has not looked yet.'], ['UNDER_REVIEW', 'The lender is looking at it.'], ['APPROVED', 'Accepted; the loan has started.'], ['REJECTED', 'Not accepted; see the reason.'], ['WITHDRAWN', 'Cancelled by the borrower.']] },
  { group: 'Loans', items: [['ACTIVE', 'Running, before the due date.'], ['OVERDUE', 'Past the due date and not fully repaid.'], ['COMPLETED', 'Fully repaid.'], ['DEFAULTED', 'Unpaid 30 days after the due date.']] },
]
