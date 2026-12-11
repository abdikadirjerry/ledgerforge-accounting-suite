const API_BASE = process.env.NEXT_PUBLIC_FINANCE_API_URL || 'http://127.0.0.1:4110';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `API request failed (${res.status})`);
  }
  return data;
}

export const financeApi = {
  getHealth: () => request('/api/finance/health'),
  getAccounts: () => request('/api/finance/accounts'),
  getTransactions: () => request('/api/finance/transactions'),
  createTransaction: (payload) =>
    request('/api/finance/transactions', { method: 'POST', body: JSON.stringify(payload) }),
  getInvoices: () => request('/api/finance/invoices'),
  createInvoice: (payload) =>
    request('/api/finance/invoices', { method: 'POST', body: JSON.stringify(payload) }),
  recordInvoicePayment: (invoiceNumber, payload) =>
    request(`/api/finance/invoices/${encodeURIComponent(invoiceNumber)}/pay`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getPnl: () => request('/api/finance/pnl'),
  getReports: () => request('/api/finance/reports'),
};
