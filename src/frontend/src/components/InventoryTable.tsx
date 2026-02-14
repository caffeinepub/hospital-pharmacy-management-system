import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { Medicine, Inventory } from '@/backend';
import { EmptyState } from './EmptyState';

interface InventoryTableProps {
  medicines: Medicine[];
  inventory: Inventory[];
}

export function InventoryTable({ medicines, inventory }: InventoryTableProps) {
  if (medicines.length === 0) {
    return <EmptyState message="No medicines in system. Add medicines first." />;
  }

  // Create a map of inventory by medicine ID
  const inventoryMap = new Map(inventory.map((inv) => [Number(inv.medicineId), Number(inv.quantity)]));

  // Join medicines with inventory
  const rows = medicines.map((medicine) => {
    const quantity = inventoryMap.get(Number(medicine.id)) ?? 0;
    const minimumStock = Number(medicine.minimumStock);
    const isLowStock = quantity <= minimumStock;

    return {
      id: medicine.id,
      name: medicine.name,
      quantity,
      minimumStock,
      isLowStock,
    };
  });

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Medicine Name</TableHead>
            <TableHead className="text-right">Quantity</TableHead>
            <TableHead className="text-right">Min. Stock</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={Number(row.id)}>
              <TableCell className="font-medium">{row.name}</TableCell>
              <TableCell className="text-right">{row.quantity}</TableCell>
              <TableCell className="text-right">{row.minimumStock}</TableCell>
              <TableCell>
                {row.isLowStock ? (
                  <Badge variant="destructive">Low</Badge>
                ) : (
                  <Badge variant="secondary">Normal</Badge>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
