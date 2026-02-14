import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { Medicine, Inventory } from '@/backend';
import { EmptyState } from './EmptyState';

interface LowStockTableProps {
  medicines: Medicine[];
  inventory: Inventory[];
}

export function LowStockTable({ medicines, inventory }: LowStockTableProps) {
  if (medicines.length === 0) {
    return <EmptyState message="No low stock items. All medicines are adequately stocked." />;
  }

  const inventoryMap = new Map(inventory.map((inv) => [Number(inv.medicineId), Number(inv.quantity)]));

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Medicine Name</TableHead>
            <TableHead className="text-right">Current Stock</TableHead>
            <TableHead className="text-right">Min. Stock</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {medicines.map((medicine) => {
            const quantity = inventoryMap.get(Number(medicine.id)) ?? 0;
            return (
              <TableRow key={Number(medicine.id)}>
                <TableCell className="font-medium">{medicine.name}</TableCell>
                <TableCell className="text-right">{quantity}</TableCell>
                <TableCell className="text-right">{Number(medicine.minimumStock)}</TableCell>
                <TableCell>
                  <Badge variant="destructive">Low Stock</Badge>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
