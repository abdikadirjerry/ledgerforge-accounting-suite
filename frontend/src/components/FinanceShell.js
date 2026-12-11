'use client';

import {
  Landmark,
  ArrowLeftRight,
  FileSpreadsheet,
  TrendingUp,
  PieChart,
  Database,
  PlusCircle,
} from 'lucide-react';

const TABS = [
  { id: 'transactions', label: 'Income & Expenses', icon: ArrowLeftRight },
  { id: 'invoices', label: 'Invoices', icon: FileSpreadsheet },
  { id: 'pnl', label: 'Profit & Loss', icon: TrendingUp },
  { id: 'reports', label: 'Financial Reports', icon: PieChart },
];

export function FinanceTopBar({ activeTab, onSelectTab, storageMode, onQuickEntry }) {
  return (
    <header className="sticky top-0 z-20 border-b border-emerald-900/10 bg-emerald-950 text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-emerald-950 shadow-sm">
            <Landmark className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight">
              Ledger<span className="text-emerald-400">Forge</span>
            </span>
            <span className="flex items-center gap-1.5 text-xs text-emerald-200/80">
              <Database className="h-3 w-3 text-emerald-400" />
              Store: <strong className="uppercase text-emerald-300">{storageMode}</strong>
            </span>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-1.5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-emerald-500 text-emerald-950 shadow-sm'
                    : 'text-emerald-100 hover:bg-emerald-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onQuickEntry}
          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
        >
          <PlusCircle className="h-4 w-4" />
          New Entry
        </button>
      </div>
    </header>
  );
}

export function KpiStrip({ pnl }) {
  const fmt = (n) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(n || 0));

  const cards = [
    {
      label: 'Total Income',
      value: fmt(pnl?.totalIncome),
      tone: 'border-emerald-200 bg-white text-emerald-700',
    },
    {
      label: 'Total Expenses',
      value: fmt(pnl?.totalExpenses),
      tone: 'border-rose-200 bg-white text-rose-700',
    },
    {
      label: 'Net Profit / Loss',
      value: fmt(pnl?.netProfit),
      tone:
        (pnl?.netProfit ?? 0) >= 0
          ? 'border-emerald-300 bg-emerald-50/70 text-emerald-800'
          : 'border-rose-300 bg-rose-50/70 text-rose-800',
    },
    {
      label: 'Accounts Receivable',
      value: fmt(pnl?.accountsReceivable),
      tone: 'border-amber-200 bg-white text-amber-800',
    },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c) => (
        <div key={c.label} className={`rounded-2xl border p-4 shadow-xs ${c.tone}`}>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{c.label}</p>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums">{c.value}</p>
        </div>
      ))}
    </section>
  );
}
