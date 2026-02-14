import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MedicineForm } from '@/components/MedicineForm';
import { MedicinesTable } from '@/components/MedicinesTable';
import { useMedicines, useInventory } from '@/hooks/usePharmacyQueries';
import { LoadingState } from '@/components/LoadingState';
import type { Medicine } from '@/backend';

export default function MedicinesPage() {
  const { data: medicines, isLoading: medicinesLoading } = useMedicines();
  const { data: inventory, isLoading: inventoryLoading } = useInventory();
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);

  const isLoading = medicinesLoading || inventoryLoading;

  const handleSelectMedicine = (medicine: Medicine) => {
    setSelectedMedicine(medicine);
  };

  const handleClearSelection = () => {
    setSelectedMedicine(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Medicines</h1>
        <p className="text-muted-foreground mt-1">Manage medicine catalog and information</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{selectedMedicine ? 'Edit Medicine' : 'Add New Medicine'}</CardTitle>
          <CardDescription>
            {selectedMedicine ? 'Update medicine details and quantity' : 'Register a new medicine in the system'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <MedicineForm
            selectedMedicine={selectedMedicine}
            inventory={inventory || []}
            onClearSelection={handleClearSelection}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Medicine List</CardTitle>
          <CardDescription>All registered medicines</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <LoadingState />
          ) : (
            <MedicinesTable
              medicines={medicines || []}
              inventory={inventory || []}
              onSelectMedicine={handleSelectMedicine}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
