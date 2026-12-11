import crypto from 'node:crypto';

export const CHART_OF_ACCOUNTS = [
  { code: '1000', name: 'Operating Checking', type: 'ASSET' },
  { code: '1200', name: 'Accounts Receivable', type: 'ASSET' },
  { code: '4000', name: 'Consulting & Services Revenue', type: 'INCOME' },
  { code: '4100', name: 'Subscription & Retainer Income', type: 'INCOME' },
  { code: '5100', name: 'Cloud & Infrastructure', type: 'EXPENSE' },
  { code: '5200', name: 'Payroll & Contractors', type: 'EXPENSE' },
  { code: '5300', name: 'Software & Office', type: 'EXPENSE' },
  { code: '5400', name: 'Marketing & Growth', type: 'EXPENSE' },
];

export function roundMoney(value) {
  return Math.round((Number(value || 0) + Number.EPSILON) * 100) / 100;
}

export function createTransactionRecord(input) {
  const type = input.type === 'EXPENSE' ? 'EXPENSE' : 'INCOME';
  const amount = roundMoney(Math.abs(Number(input.amount || 0)));
  const now = new Date();
  return {
    txId: `TXN-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}-${crypto.randomInt(1000, 9999)}`,
    type,
    amount,
    category: String(input.category || (type === 'INCOME' ? 'Consulting & Services Revenue' : 'Software & Office')).trim(),
    accountCode: String(input.accountCode || (type === 'INCOME' ? '4000' : '5300')).trim(),
    counterparty: String(input.counterparty || 'General Counterparty').trim(),
    paymentMethod: String(input.paymentMethod || 'BANK_TRANSFER').trim(),
    notes: String(input.notes || '').trim(),
    date: input.date ? String(input.date).slice(0, 10) : now.toISOString().slice(0, 10),
    createdAt: now.toISOString(),
  };
}

export function createInvoiceRecord(input) {
  const lines = Array.isArray(input.items) && input.items.length > 0
    ? input.items
    : [{ description: input.description || 'Financial Advisory Retainer', qty: 1, unitPrice: input.amount || 500 }];

  const normalizedLines = lines.map((line) => {
    const qty = Math.max(1, Number(line.qty || 1));
    const unitPrice = roundMoney(line.unitPrice || 0);
    return {
      description: String(line.description || 'Service Item').trim(),
      qty,
      unitPrice,
      lineTotal: roundMoney(qty * unitPrice),
    };
  });

  const subtotal = roundMoney(normalizedLines.reduce((sum, l) => sum + l.lineTotal, 0));
  const taxRate = Math.max(0, Number(input.taxRate ?? 0.05));
  const taxAmount = roundMoney(subtotal * taxRate);
  const totalAmount = roundMoney(subtotal + taxAmount);
  const amountPaid = roundMoney(Math.min(totalAmount, Math.max(0, Number(input.amountPaid || 0))));
  const balanceDue = roundMoney(Math.max(0, totalAmount - amountPaid));

  let status = 'SENT';
  if (balanceDue === 0 && totalAmount > 0) status = 'PAID';
  else if (amountPaid > 0) status = 'PARTIAL';
  else if (input.status === 'OVERDUE') status = 'OVERDUE';

  const now = new Date();
  const due = new Date(now.getTime() + 14 * 86400000);

  return {
    invoiceNumber: `INV-${now.getFullYear()}-${crypto.randomInt(1000, 9999)}`,
    clientName: String(input.clientName || 'Northstar Logistics Ltd').trim(),
    clientEmail: String(input.clientEmail || 'ap@northstar.example').trim(),
    issueDate: input.issueDate || now.toISOString().slice(0, 10),
    dueDate: input.dueDate || due.toISOString().slice(0, 10),
    items: normalizedLines,
    subtotal,
    taxRate,
    taxAmount,
    totalAmount,
    amountPaid,
    balanceDue,
    status,
    createdAt: now.toISOString(),
  };
}

export function applyInvoicePayment(invoice, paymentAmount) {
  const pay = roundMoney(Math.max(0, Number(paymentAmount || 0)));
  const nextPaid = roundMoney(Math.min(invoice.totalAmount, roundMoney(invoice.amountPaid + pay)));
  const nextBalance = roundMoney(Math.max(0, invoice.totalAmount - nextPaid));
  const nextStatus = nextBalance === 0 ? 'PAID' : nextPaid > 0 ? 'PARTIAL' : invoice.status;
  return {
    ...invoice,
    amountPaid: nextPaid,
    balanceDue: nextBalance,
    status: nextStatus,
  };
}

export function buildProfitAndLoss(transactions = [], invoices = []) {
  const txIncome = roundMoney(
    transactions.filter((t) => t.type === 'INCOME').reduce((s, t) => s + Number(t.amount || 0), 0)
  );
  const paidInvoiceRevenue = roundMoney(
    invoices.reduce((s, inv) => s + Number(inv.amountPaid || 0), 0)
  );

  // Avoid double-counting if a transaction already represents an invoice payment
  const nonInvoiceIncome = roundMoney(
    transactions
      .filter((t) => t.type === 'INCOME' && !t.linkedInvoice)
      .reduce((s, t) => s + Number(t.amount || 0), 0)
  );

  const totalIncome = roundMoney(nonInvoiceIncome + paidInvoiceRevenue);
  const totalExpenses = roundMoney(
    transactions.filter((t) => t.type === 'EXPENSE').reduce((s, t) => s + Number(t.amount || 0), 0)
  );
  const netProfit = roundMoney(totalIncome - totalExpenses);
  const profitMarginPct = totalIncome > 0 ? roundMoney((netProfit / totalIncome) * 100) : 0;

  const expenseByCategory = {};
  for (const t of transactions) {
    if (t.type === 'EXPENSE') {
      expenseByCategory[t.category] = roundMoney((expenseByCategory[t.category] || 0) + Number(t.amount || 0));
    }
  }

  const incomeByCategory = {};
  for (const t of transactions) {
    if (t.type === 'INCOME' && !t.linkedInvoice) {
      incomeByCategory[t.category] = roundMoney((incomeByCategory[t.category] || 0) + Number(t.amount || 0));
    }
  }
  if (paidInvoiceRevenue > 0) {
    incomeByCategory['Client Invoices Collected'] = roundMoney(
      (incomeByCategory['Client Invoices Collected'] || 0) + paidInvoiceRevenue
    );
  }

  const accountsReceivable = roundMoney(
    invoices.reduce((s, inv) => s + Number(inv.balanceDue || 0), 0)
  );

  return {
    generatedAt: new Date().toISOString(),
    totalIncome,
    totalExpenses,
    netProfit,
    profitMarginPct,
    accountsReceivable,
    rawLedgerIncome: txIncome,
    incomeByCategory,
    expenseByCategory,
    transactionCount: transactions.length,
    invoiceCount: invoices.length,
  };
}
