import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { connectFinanceStorage } from './config/database.js';
import { createFinanceRouter } from './routes/financeRoutes.js';

const PORT = Number(process.env.PORT || 4110);
const HOST = process.env.HOST || '127.0.0.1';

async function bootstrap() {
  const repo = await connectFinanceStorage();
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use('/api/finance', createFinanceRouter(repo));

  app.listen(PORT, HOST, () => {
    console.log(
      `[LedgerForge API] Listening on http://${HOST}:${PORT} | storage=${repo.mode} (${repo.mongoUri}/${repo.dbName})`
    );
  });
}

bootstrap();
