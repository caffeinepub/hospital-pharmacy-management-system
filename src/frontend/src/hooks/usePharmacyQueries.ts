import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Medicine, Inventory, Transaction } from '@/backend';
import { TransactionType } from '@/backend';

// Query keys
const MEDICINES_KEY = ['medicines'];
const INVENTORY_KEY = ['inventory'];
const TRANSACTIONS_KEY = ['transactions'];
const LOW_STOCK_KEY = ['lowStock'];

// Medicines queries
export function useMedicines() {
  const { actor, isFetching } = useActor();

  return useQuery<Medicine[]>({
    queryKey: MEDICINES_KEY,
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllMedicines();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateMedicine() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      name: string;
      category: string;
      expiryDate: string;
      minimumStock: number;
      initialQuantity: number;
    }) => {
      if (!actor) throw new Error('Actor not initialized');

      // Convert date to nanoseconds timestamp
      const dateMs = new Date(data.expiryDate).getTime();
      const dateNs = BigInt(dateMs) * BigInt(1_000_000);

      return actor.createMedicine(
        data.name,
        data.category,
        dateNs,
        BigInt(data.minimumStock),
        BigInt(data.initialQuantity)
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MEDICINES_KEY });
      queryClient.invalidateQueries({ queryKey: INVENTORY_KEY });
      queryClient.invalidateQueries({ queryKey: LOW_STOCK_KEY });
      queryClient.invalidateQueries({ queryKey: TRANSACTIONS_KEY });
    },
  });
}

export function useUpdateMedicine() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      medicineId: bigint;
      name: string;
      category: string;
      expiryDate: string;
      minimumStock: number;
      targetQuantity: number;
    }) => {
      if (!actor) throw new Error('Actor not initialized');

      // Convert date to nanoseconds timestamp
      const dateMs = new Date(data.expiryDate).getTime();
      const dateNs = BigInt(dateMs) * BigInt(1_000_000);

      return actor.updateMedicine(
        data.medicineId,
        data.name,
        data.category,
        dateNs,
        BigInt(data.minimumStock),
        BigInt(data.targetQuantity)
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MEDICINES_KEY });
      queryClient.invalidateQueries({ queryKey: INVENTORY_KEY });
      queryClient.invalidateQueries({ queryKey: LOW_STOCK_KEY });
      queryClient.invalidateQueries({ queryKey: TRANSACTIONS_KEY });
    },
  });
}

export function useDeleteMedicine() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (medicineId: bigint) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.deleteMedicine(medicineId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MEDICINES_KEY });
      queryClient.invalidateQueries({ queryKey: INVENTORY_KEY });
      queryClient.invalidateQueries({ queryKey: LOW_STOCK_KEY });
      queryClient.invalidateQueries({ queryKey: TRANSACTIONS_KEY });
    },
  });
}

// Inventory queries
export function useInventory() {
  const { actor, isFetching } = useActor();

  return useQuery<Inventory[]>({
    queryKey: INVENTORY_KEY,
    queryFn: async () => {
      if (!actor) return [];
      return actor.getInventory();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useLowStockMedicines() {
  const { actor, isFetching } = useActor();

  return useQuery<bigint[]>({
    queryKey: LOW_STOCK_KEY,
    queryFn: async () => {
      if (!actor) return [];
      return actor.getLowStockMedicines();
    },
    enabled: !!actor && !isFetching,
  });
}

// Transactions queries
export function useTransactions() {
  const { actor, isFetching } = useActor();

  return useQuery<Transaction[]>({
    queryKey: TRANSACTIONS_KEY,
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllTransactions();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddTransaction() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      medicineId: bigint;
      transactionType: TransactionType;
      quantity: number;
      date: string;
    }) => {
      if (!actor) throw new Error('Actor not initialized');

      // Convert date to nanoseconds timestamp
      const dateMs = new Date(data.date).getTime();
      const dateNs = BigInt(dateMs) * BigInt(1_000_000);

      await actor.addTransaction(data.medicineId, data.transactionType, BigInt(data.quantity), dateNs);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TRANSACTIONS_KEY });
      queryClient.invalidateQueries({ queryKey: INVENTORY_KEY });
      queryClient.invalidateQueries({ queryKey: LOW_STOCK_KEY });
    },
  });
}
