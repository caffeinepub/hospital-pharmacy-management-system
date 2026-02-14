import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TransactionForm } from '@/components/TransactionForm';
import { TransactionsTable } from '@/components/TransactionsTable';
import { useMedicines, useTransactions } from '@/hooks/usePharmacyQueries';
import { LoadingState } from '@/components/LoadingState';

export default function TransactionsPage() {
  const { data: medicines, isLoading: medicinesLoading } = useMedicines();
  const { data: transactions, isLoading: transactionsLoading } = useTransactions();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
        <p className="text-muted-foreground mt-1">Record stock movements and view history</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>New Transaction</CardTitle>
          <CardDescription>Record incoming stock or outgoing dispensation</CardDescription>
        </CardHeader>
        <CardContent>
          {medicinesLoading ? <LoadingState /> : <TransactionForm medicines={medicines || []} />}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
          <CardDescription>Recent stock movements</CardDescription>
        </CardHeader>
        <CardContent>
          {transactionsLoading ? (
            <LoadingState />
          ) : (
            <TransactionsTable transactions={transactions || []} medicines={medicines || []} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
