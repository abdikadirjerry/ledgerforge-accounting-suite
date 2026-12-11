import 'dotenv/config';
import { connectFinanceStorage } from '../config/database.js';

const repo = await connectFinanceStorage();
const [txs, invs] = await Promise.all([repo.listTransactions(), repo.listInvoices()]);
console.log(
  JSON.stringify(
    {
      storageMode: repo.mode,
      compassUri: `${repo.mongoUri}/${repo.dbName}`,
      transactions: txs.length,
      invoices: invs.length,
    },
    null,
    2
  )
);
process.exit(0);
