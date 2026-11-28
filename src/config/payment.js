// Payment configuration for Phase 1.
// Edit account numbers and fee per student when finalized.

export const PAYMENT_CONFIG = {
  // TODO: confirm exact amount per student with class committee
  feePerStudent: 1500, // in ETB
  currency: 'ETB',
  // TODO: confirm payment deadline date
  deadlineDate: '01/04/2019 E.C. (Tahsas 1, 2019) — 10 Dec 2026',
  deadlineNotice: 'Early payment helps the committee book the bus and secure campsite reservations in advance.',
  accounts: [
    {
      id: 'telebirr',
      name: 'Telebirr',
      badge: 'Recommended',
      // TODO: replace with official class representative Telebirr number
      accountNumber: '0972938910',
      accountHolder: 'Kenenisa (Class Rep)',
      qrPlaceholder: null,
      color: 'from-blue-600 to-cyan-600',
    },
    {
      id: 'cbe',
      name: 'Commercial Bank of Ethiopia (CBE)',
      badge: 'Direct Transfer',
      // TODO: replace with official CBE account
      accountNumber: '1000349281928',
      accountHolder: 'Kenenisa T. / ISC Committee',
      qrPlaceholder: null,
      color: 'from-purple-700 to-indigo-900',
    },
    {
      id: 'cbe-birr',
      name: 'CBE Birr',
      badge: 'Mobile Wallet',
      // TODO: replace with CBE Birr mobile number
      accountNumber: '0972938910',
      accountHolder: 'Kenenisa (Class Rep)',
      qrPlaceholder: null,
      color: 'from-purple-800 to-fuchsia-800',
    },
  ],
  instructions: [
    'Send exact or agreed fee via Telebirr or CBE to the account details above.',
    'Take a clear screenshot of the completed transfer confirmation.',
    'Fill out the verification form below with your reference number and screenshot.',
    'The committee will verify and mark your payment "Approved" within 24 hours.',
  ],
};
