import './globals.css';

export const metadata = {
  title: 'LedgerForge — Accounting & Finance Suite',
  description: 'Income, expenses, invoices, transactions, financial reports, and profit & loss',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased bg-[#f6f9f7] text-slate-900">{children}</body>
    </html>
  );
}
