import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyInvoicePayment,
  buildProfitAndLoss,
  createInvoiceRecord,
  createTransactionRecord,
} from '../src/engine/financeEngine.js';

test('calculates profit, expenses, and margin accurately', () => {
  const txs = [
    createTransactionRecord({ type: 'INCOME', amount: 3000, category: 'Consulting & Services Revenue' }),
    createTransactionRecord({ type: 'EXPENSE', amount: 1200, category: 'Payroll & Contractors' }),
  ];
  const pnl = buildProfitAndLoss(txs, []);
  assert.equal(pnl.totalIncome, 3000);
  assert.equal(pnl.totalExpenses, 1200);
  assert.equal(pnl.netProfit, 1800);
  assert.equal(pnl.profitMarginPct, 60);
});

test('updates invoice status and balance when partial payment arrives', () => {
  const inv = createInvoiceRecord({
    clientName: 'Acme Corp',
    items: [{ description: 'Audit', qty: 1, unitPrice: 1000 }],
    taxRate: 0,
    amountPaid: 0,
  });
  const afterPartial = applyInvoicePayment(inv, 400);
  assert.equal(afterPartial.status, 'PARTIAL');
  assert.equal(afterPartial.balanceDue, 600);

  const afterFull = applyInvoicePayment(afterPartial, 600);
  assert.equal(afterFull.status, 'PAID');
  assert.equal(afterFull.balanceDue, 0);
});
