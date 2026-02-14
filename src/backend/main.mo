import Map "mo:core/Map";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  type UserProfile = {
    name : Text;
  };

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type Medicine = {
    id : Nat;
    name : Text;
    category : Text;
    expiryDate : Int;
    minimumStock : Nat;
  };

  type Inventory = {
    medicineId : Nat;
    quantity : Nat;
  };

  type TransactionType = {
    #inbound;
    #outbound;
  };

  type Transaction = {
    id : Nat;
    medicineId : Nat;
    transactionType : TransactionType;
    quantity : Nat;
    date : Int;
  };

  module Medicine {
    public func compare(a : Medicine, b : Medicine) : Order.Order {
      Nat.compare(a.id, b.id);
    };
  };

  module Inventory {
    public func compare(a : Inventory, b : Inventory) : Order.Order {
      Nat.compare(a.medicineId, b.medicineId);
    };
  };

  module Transaction {
    public func compare(a : Transaction, b : Transaction) : Order.Order {
      Nat.compare(a.id, b.id);
    };
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  var nextMedicineId = 1;
  let medicinesMap = Map.empty<Nat, Medicine>();

  let inventoryMap = Map.empty<Nat, Inventory>();
  var nextTransactionId = 1;
  let transactionsMap = Map.empty<Nat, Transaction>();

  // User Profile API
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Medicine API
  public type MedicineCreateResult = {
    medicine : Medicine;
    inventory : Inventory;
  };

  public shared ({ caller }) func createMedicine(name : Text, category : Text, expiryDate : Int, minimumStock : Nat, initialQuantity : Nat) : async MedicineCreateResult {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (name == "") { Runtime.trap("Medicine name cannot be empty") };
    if (expiryDate < 0) { Runtime.trap("Invalid expiry date") };

    let id = nextMedicineId;
    nextMedicineId += 1;

    let medicine : Medicine = {
      id;
      name;
      category;
      expiryDate;
      minimumStock;
    };

    medicinesMap.add(id, medicine);

    let inventory : Inventory = {
      medicineId = id;
      quantity = initialQuantity;
    };

    inventoryMap.add(id, inventory);

    // Create matching transaction to keep records consistent
    let initTransaction : Transaction = {
      id = nextTransactionId;
      medicineId = id;
      transactionType = #inbound;
      quantity = initialQuantity;
      date = Time.now();
    };

    transactionsMap.add(nextTransactionId, initTransaction);
    nextTransactionId += 1;

    {
      medicine;
      inventory;
    };
  };

  public shared ({ caller }) func updateMedicine(medicineId : Nat, name : Text, category : Text, expiryDate : Int, minimumStock : Nat, targetQuantity : Nat) : async Inventory {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };

    switch (medicinesMap.get(medicineId)) {
      case (null) { Runtime.trap("Medicine not found") };
      case (_oldMedicine) {
        let updatedMedicine : Medicine = {
          id = medicineId;
          name;
          category;
          expiryDate;
          minimumStock;
        };
        medicinesMap.add(medicineId, updatedMedicine);

        let currentInventory = switch (inventoryMap.get(medicineId)) {
          case (null) { { medicineId; quantity = 0 } };
          case (?inv) { inv };
        };

        let updatedInventory : Inventory = {
          medicineId;
          quantity = targetQuantity;
        };
        inventoryMap.add(medicineId, updatedInventory);

        // Update transactions to reflect quantity adjustment
        let inventoryAdjustment : Nat = if (targetQuantity > currentInventory.quantity) {
          targetQuantity - currentInventory.quantity;
        } else {
          currentInventory.quantity - targetQuantity;
        };

        if (inventoryAdjustment > 0) {
          let transactionType = if (targetQuantity > currentInventory.quantity) {
            #inbound;
          } else { #outbound };
          let transaction : Transaction = {
            id = nextTransactionId;
            medicineId;
            transactionType;
            quantity = inventoryAdjustment;
            date = Time.now();
          };
          transactionsMap.add(nextTransactionId, transaction);
          nextTransactionId += 1;
        };

        updatedInventory;
      };
    };
  };

  public shared ({ caller }) func deleteMedicine(medicineId : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };

    switch (medicinesMap.get(medicineId)) {
      case (null) { Runtime.trap("Medicine not found") };
      case (?_) {
        // Remove medicine and inventory
        medicinesMap.remove(medicineId);
        inventoryMap.remove(medicineId);

        // Remove related transactions
        let filteredTransactions = transactionsMap.filter(
          func(_id, transaction) {
            transaction.medicineId != medicineId;
          }
        );
        transactionsMap.clear();
        filteredTransactions.entries().forEach(
          func((id, transaction)) {
            transactionsMap.add(id, transaction);
          }
        );
      };
    };
  };

  // Queries
  public query ({ caller }) func getAllMedicines() : async [Medicine] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view medicines");
    };
    medicinesMap.values().toArray().sort();
  };

  public query ({ caller }) func getLowStockMedicines() : async [Nat] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view low stock medicines");
    };
    let lowStockMedicines : [Nat] = medicinesMap.toArray().map(func((id, _)) { id });

    let currentMedicines = lowStockMedicines.filter(
      func(medicineId) {
        switch (medicinesMap.get(medicineId)) {
          case (null) { false };
          case (?medicine) {
            let currentStock = switch (inventoryMap.get(medicineId)) {
              case (null) { 0 };
              case (?inventory) { inventory.quantity };
            };
            currentStock <= medicine.minimumStock;
          };
        };
      }
    );
    currentMedicines;
  };

  // Transaction API
  public shared ({ caller }) func addTransaction(medicineId : Nat, transactionType : TransactionType, quantity : Nat, date : Int) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    switch (medicinesMap.get(medicineId)) {
      case (null) { Runtime.trap("Medicine not found") };
      case (?_) {};
    };

    let inventory = switch (inventoryMap.get(medicineId)) {
      case (null) {
        if (transactionType == #outbound) {
          Runtime.trap("Cannot process OUT transaction with no existing inventory");
        };
        { medicineId; quantity = 0 };
      };
      case (?inv) { inv };
    };

    let newQuantity = switch (transactionType) {
      case (#inbound) { inventory.quantity + quantity };
      case (#outbound) {
        if (quantity > inventory.quantity) {
          Runtime.trap("Cannot dispense more than available stock");
        };
        inventory.quantity - quantity;
      };
    };

    let updatedInventory : Inventory = {
      medicineId;
      quantity = newQuantity;
    };
    inventoryMap.add(medicineId, updatedInventory);

    let transaction : Transaction = {
      id = nextTransactionId;
      medicineId;
      transactionType;
      quantity;
      date;
    };

    transactionsMap.add(nextTransactionId, transaction);
    nextTransactionId += 1;
  };

  public query ({ caller }) func getAllTransactions() : async [Transaction] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view transactions");
    };
    transactionsMap.values().toArray().sort();
  };

  public query ({ caller }) func getInventory() : async [Inventory] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view inventory");
    };
    inventoryMap.values().toArray().sort();
  };
};
