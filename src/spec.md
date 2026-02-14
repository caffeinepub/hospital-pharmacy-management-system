# Specification

## Summary
**Goal:** Add a login page and sidebar navigation, enhance Dashboard metrics with an expired-medicines count, and update the Medicines page to support quantity management and deleting medicines.

**Planned changes:**
- Add a new `/login` route with a Tailwind-styled login form (Username, Password, Login) that redirects to `/` on submit (English text only).
- Update the app layout to use a simple persistent sidebar with links to Login, Dashboard, and Medicines, including an active-route visual state.
- Extend the Dashboard metrics cards to include an "Expired Medicines" count (expiryDate earlier than current time), alongside existing metrics, displayed in a cards grid layout.
- Update the Medicines Management UI to include form fields: Medicine Name, Quantity, Expiry Date, with actions "Save Medicine" and "Delete Medicine", and list medicines in a table showing relevant fields including quantity.
- Add backend APIs to create medicines (returning the created medicine id) and delete medicines by id, ensuring deletion also cleans up related inventory so it no longer affects inventory/low-stock.
- Wire the Medicines save flow so entered Quantity results in inventory quantity matching after save, with React Query invalidation so Dashboard/Inventory refresh; show clear English error messages on failures.

**User-visible outcome:** Users can navigate via a sidebar, use a login page that redirects to the Dashboard, see an Expired Medicines metric on the Dashboard, and manage medicines by saving with quantities and deleting medicines, with counts and inventory updating without a manual reload.
