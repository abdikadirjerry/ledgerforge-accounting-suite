import test from 'node:test';
import assert from 'node:assert/strict';
import { buildProfitAndLoss, createTransactionRecord } from '../src/engine/financeEngine.js';

test('handles zero income without NaN margin', () => {
const pnl = buildProfitAndLoss([
createTransactionRecord({ type: 'EXPENSE', amount: 250, category: 'Software & Office' }),
], []);
assert.equal(pnl.totalIncome, 0);
assert.equal(pnl.netProfit, -250);
assert.equal(pnl.profitMarginPct, 0);
});
