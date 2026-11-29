-- Product pricing and stock thresholds
ALTER TABLE "Product"
ADD CONSTRAINT "Product_prices_nonnegative_check"
CHECK (
  "purchasePrice" >= 0
  AND "sellingPrice" >= 0
  AND "wholesalePrice" >= 0
  AND "mrp" >= 0
  AND "vatRate" >= 0
  AND "minStock" >= 0
);

-- Warehouse stock
ALTER TABLE "WarehouseStock"
ADD CONSTRAINT "WarehouseStock_quantity_nonnegative_check"
CHECK ("quantity" >= 0);

ALTER TABLE "WarehouseStock"
ADD CONSTRAINT "WarehouseStock_averageCost_nonnegative_check"
CHECK ("averageCost" >= 0);

-- Unit conversion
ALTER TABLE "UnitConversion"
ADD CONSTRAINT "UnitConversion_factor_positive_check"
CHECK ("factor" > 0);

-- Stock movement
ALTER TABLE "StockMovement"
ADD CONSTRAINT "StockMovement_quantity_positive_check"
CHECK ("quantity" > 0);

ALTER TABLE "StockMovement"
ADD CONSTRAINT "StockMovement_balances_nonnegative_check"
CHECK (
  "quantityBefore" >= 0
  AND "quantityAfter" >= 0
);

ALTER TABLE "StockMovement"
ADD CONSTRAINT "StockMovement_costs_nonnegative_check"
CHECK (
  "unitCost" >= 0
  AND "totalCost" >= 0
);