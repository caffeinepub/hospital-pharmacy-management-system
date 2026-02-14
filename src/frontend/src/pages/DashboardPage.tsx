import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Activity, AlertTriangle, Package, Calendar } from 'lucide-react';
import { useMedicines, useInventory, useLowStockMedicines } from '@/hooks/usePharmacyQueries';
import { LoadingState } from '@/components/LoadingState';
import { LowStockTable } from '@/components/LowStockTable';
import { UsersSection } from '@/components/UsersSection';

export default function DashboardPage() {
  const { data: medicines, isLoading: medicinesLoading } = useMedicines();
  const { data: inventory, isLoading: inventoryLoading } = useInventory();
  const { data: lowStockIds, isLoading: lowStockLoading } = useLowStockMedicines();

  const isLoading = medicinesLoading || inventoryLoading || lowStockLoading;

  if (isLoading) {
    return <LoadingState />;
  }

  const totalMedicines = medicines?.length || 0;
  const lowStockCount = lowStockIds?.length || 0;

  // Calculate expired medicines
  const nowNs = BigInt(Date.now()) * BigInt(1_000_000);
  const expiredMedicines = medicines?.filter((med) => med.expiryDate < nowNs) || [];
  const expiredCount = expiredMedicines.length;

  const lowStockMedicines = medicines?.filter((med) => lowStockIds?.includes(med.id)) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of pharmacy inventory and alerts</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Medicines</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalMedicines}</div>
            <p className="text-xs text-muted-foreground mt-1">Registered in system</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Medicines</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{lowStockCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Require attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expired Medicines</CardTitle>
            <Calendar className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{expiredCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Past expiry date</p>
          </CardContent>
        </Card>
      </div>

      {lowStockCount > 0 && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {lowStockCount} medicine{lowStockCount !== 1 ? 's' : ''} below minimum stock level. Review inventory and
            reorder as needed.
          </AlertDescription>
        </Alert>
      )}

      {expiredCount > 0 && (
        <Alert variant="destructive">
          <Calendar className="h-4 w-4" />
          <AlertDescription>
            {expiredCount} medicine{expiredCount !== 1 ? 's have' : ' has'} expired. Please review and remove from
            inventory.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Low Stock Medicines</CardTitle>
          <CardDescription>Medicines at or below minimum stock level</CardDescription>
        </CardHeader>
        <CardContent>
          <LowStockTable medicines={lowStockMedicines} inventory={inventory || []} />
        </CardContent>
      </Card>

      <UsersSection />
    </div>
  );
}
