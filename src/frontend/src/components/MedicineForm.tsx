import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useCreateMedicine, useUpdateMedicine } from '@/hooks/usePharmacyQueries';
import { AlertCircle, Loader2, X } from 'lucide-react';
import type { Medicine, Inventory } from '@/backend';

interface MedicineFormProps {
  selectedMedicine?: Medicine | null;
  inventory: Inventory[];
  onClearSelection: () => void;
}

export function MedicineForm({ selectedMedicine, inventory, onClearSelection }: MedicineFormProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [minimumStock, setMinimumStock] = useState('');
  const [quantity, setQuantity] = useState('');
  const [validationError, setValidationError] = useState('');

  const createMedicine = useCreateMedicine();
  const updateMedicine = useUpdateMedicine();

  const isEditing = !!selectedMedicine;
  const mutation = isEditing ? updateMedicine : createMedicine;

  // Populate form when editing
  useEffect(() => {
    if (selectedMedicine) {
      setName(selectedMedicine.name);
      setCategory(selectedMedicine.category);
      // Convert nanoseconds to date string
      const dateMs = Number(selectedMedicine.expiryDate) / 1_000_000;
      const date = new Date(dateMs);
      setExpiryDate(date.toISOString().split('T')[0]);
      setMinimumStock(String(selectedMedicine.minimumStock));

      // Find current quantity from inventory
      const inv = inventory.find((i) => i.medicineId === selectedMedicine.id);
      setQuantity(inv ? String(inv.quantity) : '0');
    } else {
      // Reset form
      setName('');
      setCategory('');
      setExpiryDate('');
      setMinimumStock('');
      setQuantity('');
    }
  }, [selectedMedicine, inventory]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    // Client-side validation
    if (!name.trim()) {
      setValidationError('Medicine name is required');
      return;
    }

    if (!expiryDate) {
      setValidationError('Expiry date is required');
      return;
    }

    const minStock = parseInt(minimumStock);
    if (isNaN(minStock) || minStock < 0) {
      setValidationError('Minimum stock must be a non-negative number');
      return;
    }

    const qty = parseInt(quantity);
    if (isNaN(qty) || qty < 0) {
      setValidationError('Quantity must be a non-negative number');
      return;
    }

    try {
      if (isEditing && selectedMedicine) {
        await updateMedicine.mutateAsync({
          medicineId: selectedMedicine.id,
          name: name.trim(),
          category: category.trim(),
          expiryDate,
          minimumStock: minStock,
          targetQuantity: qty,
        });
        onClearSelection();
      } else {
        await createMedicine.mutateAsync({
          name: name.trim(),
          category: category.trim(),
          expiryDate,
          minimumStock: minStock,
          initialQuantity: qty,
        });
      }

      // Reset form
      setName('');
      setCategory('');
      setExpiryDate('');
      setMinimumStock('');
      setQuantity('');
    } catch (error) {
      setValidationError(error instanceof Error ? error.message : 'Failed to save medicine');
    }
  };

  const handleCancel = () => {
    onClearSelection();
    setName('');
    setCategory('');
    setExpiryDate('');
    setMinimumStock('');
    setQuantity('');
    setValidationError('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {(validationError || mutation.isError) && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{validationError || 'An error occurred'}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Medicine Name *</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter medicine name"
            disabled={mutation.isPending}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Input
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g., Antibiotic, Analgesic"
            disabled={mutation.isPending}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="quantity">Quantity *</Label>
          <Input
            id="quantity"
            type="number"
            min="0"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="0"
            disabled={mutation.isPending}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="expiryDate">Expiry Date *</Label>
          <Input
            id="expiryDate"
            type="date"
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
            disabled={mutation.isPending}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="minimumStock">Minimum Stock Level *</Label>
          <Input
            id="minimumStock"
            type="number"
            min="0"
            value={minimumStock}
            onChange={(e) => setMinimumStock(e.target.value)}
            placeholder="0"
            disabled={mutation.isPending}
          />
        </div>
      </div>

      <div className="flex gap-2">
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Medicine
        </Button>
        {isEditing && (
          <Button type="button" variant="outline" onClick={handleCancel} disabled={mutation.isPending}>
            <X className="mr-2 h-4 w-4" />
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
