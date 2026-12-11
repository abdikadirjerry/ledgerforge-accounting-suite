'use client';

import { useState } from 'react';
import { financeApi } from '../lib/financeApi';
import { Download, CheckCircle2, FileText } from 'lucide-react';

const fmtMoney = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(n || 0));

export function TransactionsModule({ transactions, onChanged }) {
  const [type, setType] = useState('INCOME');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Consulting & Services Revenue');
  const [counterparty, setCounterparty] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;
    setBusy(true);
    try {
      await financeApi.createTransaction({
        type,
        amount: Number(amount),
        category,
        counterparty: counterparty || (type === 'INCOME' ? 'Client Deposit' : 'Vendor Payment'),
        notes,
      });
      setAmount('');
      setCounterparty('');
      setNotes('');
      await onChanged();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-xs"
      >
        <h2 className="text-base font-bold text-slate-900">Record Income or Expense</h2>
        <div className="grid grid-cols-2 gap-2">
          {['INCOME', 'EXPENSE'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setType(t);
                setCategory(t === 'INCOME' ? 'Consulting & Services Revenue' : 'Cloud & Infrastructure');
              }}
              className={`rounded-lg py-2 text-xs font-bold ${
                type === t
                  ? t === 'INCOME'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-rose-600 text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600">Amount (USD)</label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            {type === 'INCOME' ? (
              <>
                <option>Consulting & Services Revenue</option>
                <option>Subscription & Retainer Income</option>
                <option>Other Operating Income</option>
              </>
            ) : (
              <>
                <option>Cloud & Infrastructure</option>
                <option>Payroll & Contractors</option>
                <option>Software & Office</option>
                <option>Marketing & Growth</option>
              </>
            )}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600">Client / Vendor</label>
          <input
            type="text"
            value={counterparty}
            onChange={(e) => setCounterparty(e.target.value)}
            placeholder="e.g. Harbor Cloud Systems"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600">Memo / Notes</label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional ledger reference"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {busy ? 'Saving...' : 'Post to Ledger'}
        </button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-xs lg:col-span-2">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-bold text-slate-900">Ledger Transactions ({transactions.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Counterparty</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.map((tx) => (
                <tr key={tx.txId} className="hover:bg-emerald-50/30">
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{tx.date}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {tx.counterparty}
                    {tx.notes ? <span className="block text-xs text-slate-400">{tx.notes}</span> : null}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{tx.category}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        tx.type === 'INCOME'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {tx.type}
                    </span>
                  </td>
                  <td
                    className={`px-4 py-3 text-right font-mono font-semibold tabular-nums ${
                      tx.type === 'INCOME' ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {tx.type === 'INCOME' ? '+' : '-'}
                    {fmtMoney(tx.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function InvoicesModule({ invoices, onChanged }) {
  const [clientName, setClientName] = useState('');
  const [description, setDescription] = useState('');
  const [unitPrice, setUnitPrice] = useState('');

  async function handleCreateInvoice(e) {
    e.preventDefault();
    if (!clientName || !unitPrice) return;
    await financeApi.createInvoice({
      clientName,
      items: [{ description: description || 'Advisory Service', qty: 1, unitPrice: Number(unitPrice) }],
    });
    setClientName('');
    setDescription('');
    setUnitPrice('');
    await onChanged();
  }

  async function handlePayFull(inv) {
    if (inv.balanceDue <= 0) return;
    await financeApi.recordInvoicePayment(inv.invoiceNumber, { amount: inv.balanceDue });
    await onChanged();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form
        onSubmit={handleCreateInvoice}
        className="space-y-4 rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-xs"
      >
        <h2 className="text-base font-bold text-slate-900">Create Client Invoice (5% Tax)</h2>
        <div>
          <label className="block text-xs font-semibold text-slate-600">Client Name</label>
          <input
            type="text"
            required
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="e.g. Horizon Tech"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600">Service Description</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Quarterly Audit"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600">Subtotal (USD)</label>
          <input
            type="number"
            step="0.01"
            min="1"
            required
            value={unitPrice}
            onChange={(e) => setUnitPrice(e.target.value)}
            placeholder="1200.00"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Issue Invoice
        </button>
      </form>

      <div className="space-y-3 lg:col-span-2">
        {invoices.map((inv) => (
          <div
            key={inv.invoiceNumber}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-xs"
          >
            <div>
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-emerald-600" />
                <span className="font-mono text-xs font-bold text-slate-700">{inv.invoiceNumber}</span>
                <span className="font-semibold text-slate-900">{inv.clientName}</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  {inv.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Total: <strong className="font-mono">{fmtMoney(inv.totalAmount)}</strong> • Paid:{' '}
                <strong className="font-mono text-emerald-700">{fmtMoney(inv.amountPaid)}</strong> • Balance Due:{' '}
                <strong className="font-mono text-amber-700">{fmtMoney(inv.balanceDue)}</strong>
              </p>
            </div>
            {inv.balanceDue > 0 ? (
              <button
                type="button"
                onClick={() => handlePayFull(inv)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Mark Paid ({fmtMoney(inv.balanceDue)})
              </button>
            ) : (
              <span className="text-xs font-semibold text-emerald-700">Settled</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProfitAndLossModule({ pnl }) {
  if (!pnl) return null;
  const incomeEntries = Object.entries(pnl.incomeByCategory || {});
  const expenseEntries = Object.entries(pnl.expenseByCategory || {});

  return (
    <div className="space-y-6 rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Profit & Loss Statement</h2>
          <p className="text-xs text-slate-500">Recognized income vs. operating expenses</p>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 font-mono text-xs font-bold text-emerald-800">
          Net Margin: {pnl.profitMarginPct}%
        </span>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700">Income</h3>
          <div className="mt-3 space-y-2">
            {incomeEntries.map(([cat, val]) => (
              <div key={cat} className="flex justify-between rounded-lg bg-emerald-50/50 px-3 py-2 text-sm">
                <span>{cat}</span>
                <span className="font-mono font-semibold text-emerald-800">{fmtMoney(val)}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700">Operating Expenses</h3>
          <div className="mt-3 space-y-2">
            {expenseEntries.map(([cat, val]) => (
              <div key={cat} className="flex justify-between rounded-lg bg-rose-50/50 px-3 py-2 text-sm">
                <span>{cat}</span>
                <span className="font-mono font-semibold text-rose-800">{fmtMoney(val)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-base font-bold">
        <span>Net Profit / (Loss)</span>
        <span className="font-mono text-xl text-emerald-700">{fmtMoney(pnl.netProfit)}</span>
      </div>
    </div>
  );
}

export function FinancialReportsModule({ transactions, pnl }) {
  function downloadCsv() {
    const header = 'txId,date,type,category,counterparty,amount';
    const rows = transactions.map((t) =>
      [t.txId, t.date, t.type, `"${t.category}"`, `"${t.counterparty}"`, t.amount].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ledgerforge-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Financial Summary & Ledger Export</h2>
          <p className="text-xs text-slate-500">
            {transactions.length} ledger entries • {pnl?.invoiceCount ?? 0} client invoices
          </p>
        </div>
        <button
          type="button"
          onClick={downloadCsv}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-950 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900"
        >
          <Download className="h-4 w-4 text-emerald-400" />
          Export Transactions CSV
        </button>
      </div>
    </div>
  );
}
