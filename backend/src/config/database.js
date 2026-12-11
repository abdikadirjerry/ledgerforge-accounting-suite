import { MongoClient } from 'mongodb';
import {
  CHART_OF_ACCOUNTS,
  createInvoiceRecord,
  createTransactionRecord,
} from '../engine/financeEngine.js';

const SEED_TRANSACTIONS = [
  {
    ...createTransactionRecord({
      type: 'INCOME',
      amount: 4800,
      category: 'Consulting & Services Revenue',
      accountCode: '4000',
      counterparty: 'Harbor Cloud Systems',
      paymentMethod: 'BANK_TRANSFER',
      notes: 'Q4 Security & Architecture Audit',
      date: '2026-12-02',
    }),
    txId: 'TXN-202612-1001',
  },
  {
    ...createTransactionRecord({
      type: 'INCOME',
      amount: 1950,
      category: 'Subscription & Retainer Income',
      accountCode: '4100',
      counterparty: 'Apex Retail Group',
      paymentMethod: 'CARD',
      notes: 'Monthly Monitoring Retainer',
      date: '2026-12-05',
    }),
    txId: 'TXN-202612-1002',
  },
  {
    ...createTransactionRecord({
      type: 'EXPENSE',
      amount: 640,
      category: 'Cloud & Infrastructure',
      accountCode: '5100',
      counterparty: 'Hetzner & AWS',
      paymentMethod: 'CARD',
      notes: 'Production & Staging Clusters',
      date: '2026-12-04',
    }),
    txId: 'TXN-202612-1003',
  },
  {
    ...createTransactionRecord({
      type: 'EXPENSE',
      amount: 1200,
      category: 'Payroll & Contractors',
      accountCode: '5200',
      counterparty: 'Muna Warsame (QA Specialist)',
      paymentMethod: 'BANK_TRANSFER',
      notes: 'Sprint Release Verification',
      date: '2026-12-07',
    }),
    txId: 'TXN-202612-1004',
  },
  {
    ...createTransactionRecord({
      type: 'EXPENSE',
      amount: 215,
      category: 'Software & Office',
      accountCode: '5300',
      counterparty: 'JetBrains & Workspace',
      paymentMethod: 'CARD',
      notes: 'Developer Licenses & Backups',
      date: '2026-12-09',
    }),
    txId: 'TXN-202612-1005',
  },
];

const SEED_INVOICES = [
  {
    ...createInvoiceRecord({
      clientName: 'RedSea Logistics',
      clientEmail: 'finance@redsealogs.example',
      issueDate: '2026-12-01',
      dueDate: '2026-12-15',
      items: [{ description: 'Mesh VPN & Firewall Audit', qty: 1, unitPrice: 2400 }],
      amountPaid: 2400,
    }),
    invoiceNumber: 'INV-2026-2001',
    status: 'PAID',
    balanceDue: 0,
  },
  {
    ...createInvoiceRecord({
      clientName: 'Somaliland Health Hub',
      clientEmail: 'accounts@healthhub.example',
      issueDate: '2026-12-04',
      dueDate: '2026-12-18',
      items: [{ description: 'Ledger Integration & Reporting Setup', qty: 1, unitPrice: 1800 }],
      amountPaid: 600,
    }),
    invoiceNumber: 'INV-2026-2002',
    status: 'PARTIAL',
    balanceDue: 1260,
  },
  {
    ...createInvoiceRecord({
      clientName: 'BlueHorizon Commerce',
      clientEmail: 'billing@bluehorizon.example',
      issueDate: '2026-12-06',
      dueDate: '2026-12-20',
      items: [{ description: 'Monthly Financial Ops Retainer', qty: 1, unitPrice: 1500 }],
      amountPaid: 0,
    }),
    invoiceNumber: 'INV-2026-2003',
    status: 'SENT',
    balanceDue: 1575,
  },
];

export async function connectFinanceStorage(
  mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017',
  dbName = process.env.MONGODB_DB || 'ledgerforge_finance'
) {
  try {
    const client = new MongoClient(mongoUri, { serverSelectionTimeoutMS: 1800 });
    await client.connect();
    const db = client.db(dbName);

    const txCol = db.collection('transactions');
    const invCol = db.collection('invoices');

    await txCol.createIndex({ txId: 1 }, { unique: true });
    await invCol.createIndex({ invoiceNumber: 1 }, { unique: true });

    if ((await txCol.countDocuments()) === 0) {
      await txCol.insertMany(SEED_TRANSACTIONS);
    }
    if ((await invCol.countDocuments()) === 0) {
      await invCol.insertMany(SEED_INVOICES);
    }

    return {
      mode: 'mongodb',
      mongoUri,
      dbName,
      async listAccounts() {
        return CHART_OF_ACCOUNTS;
      },
      async listTransactions() {
        return txCol.find({}, { projection: { _id: 0 } }).sort({ date: -1, createdAt: -1 }).toArray();
      },
      async addTransaction(tx) {
        await txCol.insertOne({ ...tx });
        return tx;
      },
      async listInvoices() {
        return invCol.find({}, { projection: { _id: 0 } }).sort({ issueDate: -1 }).toArray();
      },
      async findInvoice(invoiceNumber) {
        return invCol.findOne({ invoiceNumber }, { projection: { _id: 0 } });
      },
      async addInvoice(inv) {
        await invCol.insertOne({ ...inv });
        return inv;
      },
      async updateInvoice(invoiceNumber, patch) {
        await invCol.updateOne({ invoiceNumber }, { $set: patch });
        return invCol.findOne({ invoiceNumber }, { projection: { _id: 0 } });
      },
    };
  } catch {
    const txMem = structuredClone(SEED_TRANSACTIONS);
    const invMem = structuredClone(SEED_INVOICES);

    return {
      mode: 'memory',
      mongoUri,
      dbName,
      async listAccounts() {
        return CHART_OF_ACCOUNTS;
      },
      async listTransactions() {
        return [...txMem];
      },
      async addTransaction(tx) {
        txMem.unshift(tx);
        return tx;
      },
      async listInvoices() {
        return [...invMem];
      },
      async findInvoice(invoiceNumber) {
        return invMem.find((i) => i.invoiceNumber === invoiceNumber) || null;
      },
      async addInvoice(inv) {
        invMem.unshift(inv);
        return inv;
      },
      async updateInvoice(invoiceNumber, patch) {
        const idx = invMem.findIndex((i) => i.invoiceNumber === invoiceNumber);
        if (idx === -1) return null;
        invMem[idx] = { ...invMem[idx], ...patch };
        return { ...invMem[idx] };
      },
    };
  }
}
