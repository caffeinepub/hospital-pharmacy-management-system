import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import type { Medicine, Inventory } from '@/backend';
import { EmptyState } from './EmptyState';
import { useDeleteMedicine } from '@/hooks/usePharmacyQueries';
import { Pencil, Trash2, Loader2 } from 'lucide-react';
import { useState } from 'react';

interface MedicinesTableProps {
  medicines: Medicine[];
  inventory: Inventory[];
  onSelectMedicine: (medicine: Medicine) => void;
}

export function MedicinesTable({ medicines, inventory, onSelectMedicine }: MedicinesTableProps) {
  const deleteMedicine = useDeleteMedicine();
  const [deletingId, setDeletingId] = useState<bigint | null>(null);

  if (medicines.length === 0) {
    return <EmptyState message="No medicines registered yet. Add your first medicine above." />;
  }

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1_000_000);
    return date.toLocaleDateString();
  };

  const getQuantity = (medicineId: bigint): number => {
    const inv = inventory.find((i) => i.medicineId === medicineId);
    return inv ? Number(inv.quantity) : 0;
  };

  const handleDelete = async (medicineId: bigint) => {
    setDeletingId(medicineId);
    try {
      await deleteMedicine.mutateAsync(medicineId);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Quantity</TableHead>
            <TableHead>Expiry Date</TableHead>
            <TableHead>Min. Stock</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {medicines.map((medicine) => (
            <TableRow key={Number(medicine.id)}>
              <TableCell className="font-medium">{medicine.name}</TableCell>
              <TableCell>
                {medicine.category ? (
                  <Badge variant="outline">{medicine.category}</Badge>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell>{getQuantity(medicine.id)}</TableCell>
              <TableCell>{formatDate(medicine.expiryDate)}</TableCell>
              <TableCell>{Number(medicine.minimumStock)}</TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onSelectMedicine(medicine)}
                    disabled={deletingId === medicine.id}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={deletingId === medicine.id}
                      >
                        {deletingId === medicine.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4 text-destructive" />
                        )}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Medicine</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete "{medicine.name}"? This action cannot be undone and will
                          remove all associated inventory and transaction records.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(medicine.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
