import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Inventory {
    quantity: bigint;
    medicineId: bigint;
}
export interface Medicine {
    id: bigint;
    minimumStock: bigint;
    expiryDate: bigint;
    name: string;
    category: string;
}
export interface MedicineCreateResult {
    inventory: Inventory;
    medicine: Medicine;
}
export interface UserProfile {
    name: string;
}
export interface Transaction {
    id: bigint;
    transactionType: TransactionType;
    date: bigint;
    quantity: bigint;
    medicineId: bigint;
}
export enum TransactionType {
    inbound = "inbound",
    outbound = "outbound"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addTransaction(medicineId: bigint, transactionType: TransactionType, quantity: bigint, date: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createMedicine(name: string, category: string, expiryDate: bigint, minimumStock: bigint, initialQuantity: bigint): Promise<MedicineCreateResult>;
    deleteMedicine(medicineId: bigint): Promise<void>;
    getAllMedicines(): Promise<Array<Medicine>>;
    getAllTransactions(): Promise<Array<Transaction>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getInventory(): Promise<Array<Inventory>>;
    getLowStockMedicines(): Promise<Array<bigint>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateMedicine(medicineId: bigint, name: string, category: string, expiryDate: bigint, minimumStock: bigint, targetQuantity: bigint): Promise<Inventory>;
}
