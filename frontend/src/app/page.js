'use client';

import { useCallback, useEffect, useState } from 'react';
import { financeApi } from '../lib/financeApi';
import { FinanceTopBar, KpiStrip } from '../components/FinanceShell';
import {
  TransactionsModule,
  InvoicesModule,
  ProfitAndLossModule,
  FinancialReportsModule,
} from '../components/LedgerModules';

export default function LedgerForgePage() {
  const [activeTab, setActiveTab] = useState('transactions');
  const [storageMode, setStorageMode] = useState('connecting');
  const [transactions, setTransactions] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [pnl, setPnl] = useState(null);

  const refreshAll = useCallback(async () => {
    try {
      const [health, txRes, invRes, pnlRes] = await Promise.all([
        financeApi.getHealth(),
        financeApi.getTransactions(),
        financeApi.getInvoices(),
        financeApi.getPnl(),
      ]);
      setStorageMode(health.storageMode);
      setTransactions(txRes.transactions || []);
      setInvoices(invRes.invoices || []);
      setPnl(pnlRes.pnl || null);
    } catch (err) {
      console.error('LedgerForge sync error:', err);
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  return (
    <div className="min-h-screen bg-[#f6f9f7]">
      <FinanceTopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        storageMode={storageMode}
        onQuickEntry={() => setActiveTab('transactions')}
      />
      <main className="mx-auto max-w-7xl space-y-6 px-6 py-6">
        <KpiStrip pnl={pnl} />
        {activeTab === 'transactions' && (
          <TransactionsModule transactions={transactions} onChanged={refreshAll} />
        )}
        {activeTab === 'invoices' && (
          <InvoicesModule invoices={invoices} onChanged={refreshAll} />
        )}
        {activeTab === 'pnl' && <ProfitAndLossModule pnl={pnl} />}
        {activeTab === 'reports' && (
          <FinancialReportsModule transactions={transactions} pnl={pnl} />
        )}
      </main>
    </div>
  );
}
