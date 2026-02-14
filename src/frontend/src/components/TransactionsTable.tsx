import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { Transaction, Medicine } from '@/backend';
import { EmptyState } from './EmptyState';

interface TransactionsTableProps {
  transactions: Transaction[];
  medicines: Medicine[];
}

export function TransactionsTable({ transactions, medicines }: TransactionsTableProps) {
  if (transactions.length === 0) {
    return <EmptyState message="No transactions recorded yet." />;
  }

  const medicineMap = new Map(medicines.map((med) => [Number(med.id), med.name]));

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1_000_000);
    return date.toLocaleDateString();
  };

  // Sort transactions by date (most recent first)
  const sortedTransactions = [...transactions].sort((a, b) => Number(b.date - a.date));

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Medicine</TableHead>
            <TableHead>Type</TableHead>
            <TableHead className="text-right">Quantity</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedTransactions.map((transaction) => (
            <TableRow key={Number(transaction.id)}>
              <TableCell>{formatDate(transaction.date)}</TableCell>
              <TableCell className="font-medium">
                {medicineMap.get(Number(transaction.medicineId)) || 'Unknown'}
              </TableCell>
              <TableCell>
                {transaction.transactionType === 'inbound' ? (
                  <Badge variant="secondary">IN</Badge>
                ) : (
                  <Badge variant="outline">OUT</Badge>
                )}
              </TableCell>
              <TableCell className="text-right">{Number(transaction.quantity)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
