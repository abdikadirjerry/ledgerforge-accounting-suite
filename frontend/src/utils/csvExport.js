export function buildTransactionsCsv(transactions = []) {
const header = 'txId,date,type,category,counterparty,amount';
const rows = transactions.map((t) =>
[t.txId, t.date, t.type, `"${t.category}"`, `"${t.counterparty}"`, t.amount].join(',')
);
return [header, ...rows].join('\n');
}
