import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { InventoryTable } from '@/components/InventoryTable';
import { useMedicines, useInventory } from '@/hooks/usePharmacyQueries';
import { LoadingState } from '@/components/LoadingState';

export default function InventoryPage() {
  const { data: medicines, isLoading: medicinesLoading } = useMedicines();
  const { data: inventory, isLoading: inventoryLoading } = useInventory();

  const isLoading = medicinesLoading || inventoryLoading;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Inventory</h1>
        <p className="text-muted-foreground mt-1">Current stock levels and status</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Stock Levels</CardTitle>
          <CardDescription>Current inventory quantities for all medicines</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <LoadingState />
          ) : (
            <InventoryTable medicines={medicines || []} inventory={inventory || []} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
