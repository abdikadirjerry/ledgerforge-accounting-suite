import { Router } from 'express';
import {
  applyInvoicePayment,
  buildProfitAndLoss,
  createInvoiceRecord,
  createTransactionRecord,
} from '../engine/financeEngine.js';

export function createFinanceRouter(repo) {
  const router = Router();

  router.get('/health', async (_req, res) => {
    const [accounts, transactions, invoices] = await Promise.all([
      repo.listAccounts(),
      repo.listTransactions(),
      repo.listInvoices(),
    ]);
    const pnl = buildProfitAndLoss(transactions, invoices);
    res.json({
      status: 'ok',
      service: 'ledgerforge-accounting-api',
      storageMode: repo.mode,
      mongoCompassUri: `${repo.mongoUri}/${repo.dbName}`,
      collections: ['transactions', 'invoices'],
      accountsCount: accounts.length,
      pnl,
    });
  });

  router.get('/accounts', async (_req, res) => {
    const accounts = await repo.listAccounts();
    res.json({ accounts });
  });

  router.get('/transactions', async (_req, res) => {
    const transactions = await repo.listTransactions();
    res.json({ transactions });
  });

  router.post('/transactions', async (req, res) => {
    const body = req.body || {};
    if (Number(body.amount) <= 0 || Number.isNaN(Number(body.amount))) {
      res.status(400).json({ error: 'Transaction amount must be greater than zero' });
      return;
    }
    const tx = createTransactionRecord(body);
    await repo.addTransaction(tx);
    res.status(201).json({ transaction: tx });
  });

  router.get('/invoices', async (_req, res) => {
    const invoices = await repo.listInvoices();
    res.json({ invoices });
  });

  router.post('/invoices', async (req, res) => {
    const body = req.body || {};
    if (!body.clientName) {
      res.status(400).json({ error: 'Client name is required' });
      return;
    }
    const invoice = createInvoiceRecord(body);
    await repo.addInvoice(invoice);
    res.status(201).json({ invoice });
  });

  router.post('/invoices/:invoiceNumber/pay', async (req, res) => {
    const invoice = await repo.findInvoice(req.params.invoiceNumber);
    if (!invoice) {
      res.status(404).json({ error: 'Invoice not found' });
      return;
    }
    const paymentAmount = Number(req.body?.amount ?? invoice.balanceDue);
    if (paymentAmount <= 0) {
      res.status(400).json({ error: 'Payment amount must be greater than zero' });
      return;
    }

    const updated = applyInvoicePayment(invoice, paymentAmount);
    await repo.updateInvoice(invoice.invoiceNumber, {
      amountPaid: updated.amountPaid,
      balanceDue: updated.balanceDue,
      status: updated.status,
    });

    const tx = createTransactionRecord({
      type: 'INCOME',
      amount: paymentAmount,
      category: 'Client Invoices Collected',
      accountCode: '1200',
      counterparty: invoice.clientName,
      paymentMethod: req.body?.paymentMethod || 'BANK_TRANSFER',
      notes: `Payment for ${invoice.invoiceNumber}`,
      linkedInvoice: invoice.invoiceNumber,
    });
    await repo.addTransaction(tx);

    res.json({ invoice: updated, transaction: tx });
  });

  router.get('/pnl', async (_req, res) => {
    const [transactions, invoices] = await Promise.all([
      repo.listTransactions(),
      repo.listInvoices(),
    ]);
    const pnl = buildProfitAndLoss(transactions, invoices);
    res.json({ pnl });
  });

  router.get('/reports', async (_req, res) => {
    const [accounts, transactions, invoices] = await Promise.all([
      repo.listAccounts(),
      repo.listTransactions(),
      repo.listInvoices(),
    ]);
    const pnl = buildProfitAndLoss(transactions, invoices);
    res.json({
      generatedAt: new Date().toISOString(),
      pnl,
      accounts,
      invoicesSummary: {
        totalInvoices: invoices.length,
        paidCount: invoices.filter((i) => i.status === 'PAID').length,
        openBalance: pnl.accountsReceivable,
      },
    });
  });

  return router;
}
