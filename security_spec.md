# Security Specification & Test Runner

## Data Invariants
1. `orders`: Orders must contain valid receipt numbers, customer details, status, and non-negative amounts.
2. `serviceItems`: Catalog items must contain valid English & Arabic names, categories, and non-negative service pricing structure.
3. `users`: System users belong to authorized roles (owner, admin, cashier) and cannot escalate permissions without admin authorization.
4. `branches`: Branches belong to a company profile with active status.
5. `promoCodes`: Promo codes have non-negative values and max usage constraints.
6. `clientProfiles`: Client profiles store verified customer phone and discount percentages.
7. `inventoryItems`: Inventory item quantities and reorder thresholds must be numeric.

## Dirty Dozen Security Payloads
1. Unauthenticated write to `/orders/order123`.
2. Spoofed `cashierId` on order creation.
3. Negative total amount injection in `/orders/order123`.
4. Unauthorized role update on `/users/user123` setting `role: "owner"`.
5. Oversized string payload in `/serviceItems/item123` (100KB string).
6. Invalid promo code type injection (`type: "hack"`).
7. Negative inventory count write to `/inventoryItems/inv123`.
8. Unauthorized branch creation by unauthenticated user.
9. Modifying immutable `createdAt` timestamp on an order update.
10. Orphaned sub-collection record creation without valid owner.
11. PII data query without proper authentication context.
12. Terminal status override after order delivered without status validation.
