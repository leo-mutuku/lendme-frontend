export default {
  admin: {
    workspace: 'Admin console',
    account: 'Administrator',
    items: [
      { title: 'Overview', icon: 'mdi-view-dashboard-outline', to: '/dashboard' },
      { title: 'Members', icon: 'mdi-account-group-outline', to: '/admin/members' },
      { title: 'Verifications', icon: 'mdi-shield-account-outline', to: '/admin/verifications' },
      { title: 'Loans', icon: 'mdi-file-document-outline', to: '/admin/loans' },
      { title: 'Transactions', icon: 'mdi-swap-horizontal', to: '/admin/transactions' },
      { title: 'Reports', icon: 'mdi-chart-box-outline', to: '/admin/reports' },
      { title: 'Settings', icon: 'mdi-cog-outline', to: '/admin/settings' },
    ],
  },
  lender: {
    workspace: 'Lender workspace',
    account: 'Lender account',
    items: [
      { title: 'Overview', icon: 'mdi-view-dashboard-outline', to: '/dashboard' },
      { title: 'My loans', icon: 'mdi-wallet-outline', to: '/lender/loans' },
      { title: 'Offers', icon: 'mdi-handshake-outline', to: '/lender/offers' },
      { title: 'Review requests', icon: 'mdi-clipboard-text-outline', to: '/lender/requests' },
      { title: 'Transactions', icon: 'mdi-swap-horizontal', to: '/transactions' },
      { title: 'Members', icon: 'mdi-account-group-outline', to: '/lender/members' },
      { title: 'Profile & settings', icon: 'mdi-account-circle-outline', to: '/profile' },
      { title: 'Help & support', icon: 'mdi-help-circle-outline', to: '/help' },
    ],
  },
  borrower: {
    workspace: 'Borrower workspace',
    account: 'Borrower account',
    items: [
      { title: 'Overview', icon: 'mdi-view-dashboard-outline', to: '/dashboard' },
      { title: 'My loans', icon: 'mdi-wallet-outline', to: '/borrower/loans' },
      { title: 'Find offers', icon: 'mdi-handshake-outline', to: '/borrower/offers' },
      { title: 'My applications', icon: 'mdi-clipboard-text-outline', to: '/borrower/applications' },
      { title: 'Transactions', icon: 'mdi-swap-horizontal', to: '/transactions' },
      { title: 'Profile & settings', icon: 'mdi-account-circle-outline', to: '/profile' },
      { title: 'Help & support', icon: 'mdi-help-circle-outline', to: '/help' },
    ],
  },
}