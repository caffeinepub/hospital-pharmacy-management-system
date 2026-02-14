import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAddTransaction } from '@/hooks/usePharmacyQueries';
import type { Medicine } from '@/backend';
import { TransactionType } from '@/backend';
import { AlertCircle, Loader2 } from 'lucide-react';

interface TransactionFormProps {
  medicines: Medicine[];
}

export function TransactionForm({ medicines }: TransactionFormProps) {
  const [medicineId, setMedicineId] = useState('');
  const [type, setType] = useState<'IN' | 'OUT'>('IN');
  const [quantity, setQuantity] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [validationError, setValidationError] = useState('');

  const addTransaction = useAddTransaction();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    if (!medicineId) {
      setValidationError('Please select a medicine');
      return;
    }

    const qty = parseInt(quantity);
    if (isNaN(qty) || qty <= 0) {
      setValidationError('Quantity must be a positive number');
      return;
    }

    if (!date) {
      setValidationError('Date is required');
      return;
    }

    try {
      await addTransaction.mutateAsync({
        medicineId: BigInt(medicineId),
        transactionType: type === 'IN' ? TransactionType.inbound : TransactionType.outbound,
        quantity: qty,
        date,
      });

      // Reset form
      setMedicineId('');
      setType('IN');
      setQuantity('');
      setDate(new Date().toISOString().split('T')[0]);
    } catch (error) {
      setValidationError(error instanceof Error ? error.message : 'Failed to add transaction');
    }
  };

  if (medicines.length === 0) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>No medicines available. Please add medicines first.</AlertDescription>
      </Alert>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {(validationError || addTransaction.isError) && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{validationError || 'An error occurred'}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="medicine">Medicine *</Label>
          <Select value={medicineId} onValueChange={setMedicineId} disabled={addTransaction.isPending}>
            <SelectTrigger id="medicine">
              <SelectValue placeholder="Select medicine" />
            </SelectTrigger>
            <SelectContent>
              {medicines.map((medicine) => (
                <SelectItem key={Number(medicine.id)} value={String(medicine.id)}>
                  {medicine.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="type">Transaction Type *</Label>
          <Select value={type} onValueChange={(val) => setType(val as 'IN' | 'OUT')} disabled={addTransaction.isPending}>
            <SelectTrigger id="type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="IN">IN (Stock Received)</SelectItem>
              <SelectItem value="OUT">OUT (Dispensed)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="quantity">Quantity *</Label>
          <Input
            id="quantity"
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="0"
            disabled={addTransaction.isPending}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="date">Date *</Label>
          <Input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            disabled={addTransaction.isPending}
          />
        </div>
      </div>

      <Button type="submit" disabled={addTransaction.isPending}>
        {addTransaction.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Record Transaction
      </Button>
    </form>
  );
}
