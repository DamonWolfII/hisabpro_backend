-- CreateEnum
CREATE TYPE "WarehouseStatus" AS ENUM ('ACTIVE', 'INACTIVE');

-- CreateEnum
CREATE TYPE "ProductStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "StockMovementType" AS ENUM (
    'OPENING_STOCK',
    'PURCHASE_IN',
    'PURCHASE_RETURN_OUT',
    'SALE_OUT',
    'SALES_RETURN_IN',
    'ADJUSTMENT_IN',
    'ADJUSTMENT_OUT',
    'TRANSFER_IN',
    'TRANSFER_OUT',
    'DAMAGE_OUT',
    'EXPIRED_OUT'
);

-- CreateTable
CREATE TABLE
    "Category" (
        "id" UUID NOT NULL,
        "dealerId" UUID NOT NULL,
        "name" TEXT NOT NULL,
        "description" TEXT,
        "parentId" UUID,
        "isActive" BOOLEAN NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL,
        CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
    );

-- CreateTable
CREATE TABLE
    "Unit" (
        "id" UUID NOT NULL,
        "dealerId" UUID NOT NULL,
        "name" TEXT NOT NULL,
        "code" TEXT NOT NULL,
        "description" TEXT,
        "isActive" BOOLEAN NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL,
        CONSTRAINT "Unit_pkey" PRIMARY KEY ("id")
    );

-- CreateTable
CREATE TABLE
    "UnitConversion" (
        "id" UUID NOT NULL,
        "dealerId" UUID NOT NULL,
        "fromUnitId" UUID NOT NULL,
        "toUnitId" UUID NOT NULL,
        "factor" DECIMAL(18, 6) NOT NULL,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL,
        CONSTRAINT "UnitConversion_pkey" PRIMARY KEY ("id")
    );

-- CreateTable
CREATE TABLE
    "Warehouse" (
        "id" UUID NOT NULL,
        "dealerId" UUID NOT NULL,
        "branchId" UUID NOT NULL,
        "name" TEXT NOT NULL,
        "code" TEXT NOT NULL,
        "address" TEXT,
        "description" TEXT,
        "status" "WarehouseStatus" NOT NULL DEFAULT 'ACTIVE',
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL,
        CONSTRAINT "Warehouse_pkey" PRIMARY KEY ("id")
    );

-- CreateTable
CREATE TABLE
    "Product" (
        "id" UUID NOT NULL,
        "dealerId" UUID NOT NULL,
        "categoryId" UUID,
        "name" TEXT NOT NULL,
        "sku" TEXT NOT NULL,
        "barcode" TEXT,
        "description" TEXT,
        "imageUrl" TEXT,
        "baseUnitId" UUID NOT NULL,
        "purchaseUnitId" UUID,
        "salesUnitId" UUID,
        "purchasePrice" DECIMAL(18, 4) NOT NULL DEFAULT 0,
        "sellingPrice" DECIMAL(18, 4) NOT NULL DEFAULT 0,
        "wholesalePrice" DECIMAL(18, 4) NOT NULL DEFAULT 0,
        "mrp" DECIMAL(18, 4) NOT NULL DEFAULT 0,
        "vatRate" DECIMAL(5, 2) NOT NULL DEFAULT 13,
        "minStock" DECIMAL(18, 4) NOT NULL DEFAULT 0,
        "status" "ProductStatus" NOT NULL DEFAULT 'ACTIVE',
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL,
        CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
    );

-- CreateTable
CREATE TABLE
    "WarehouseStock" (
        "id" UUID NOT NULL,
        "dealerId" UUID NOT NULL,
        "warehouseId" UUID NOT NULL,
        "productId" UUID NOT NULL,
        "quantity" DECIMAL(18, 4) NOT NULL DEFAULT 0,
        "averageCost" DECIMAL(18, 4) NOT NULL DEFAULT 0,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL,
        CONSTRAINT "WarehouseStock_pkey" PRIMARY KEY ("id")
    );

-- CreateTable
CREATE TABLE
    "StockMovement" (
        "id" UUID NOT NULL,
        "dealerId" UUID NOT NULL,
        "warehouseId" UUID NOT NULL,
        "productId" UUID NOT NULL,
        "movementGroupId" UUID,
        "movementType" "StockMovementType" NOT NULL,
        "quantity" DECIMAL(18, 4) NOT NULL,
        "quantityBefore" DECIMAL(18, 4) NOT NULL,
        "quantityAfter" DECIMAL(18, 4) NOT NULL,
        "unitCost" DECIMAL(18, 4) NOT NULL DEFAULT 0,
        "totalCost" DECIMAL(18, 4) NOT NULL DEFAULT 0,
        "referenceType" TEXT,
        "referenceId" UUID,
        "notes" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "StockMovement_pkey" PRIMARY KEY ("id")
    );

-- CreateIndex
CREATE INDEX "Category_dealerId_idx" ON "Category" ("dealerId");

-- CreateIndex
CREATE INDEX "Category_dealerId_parentId_idx" ON "Category" ("dealerId", "parentId");

-- CreateIndex
CREATE UNIQUE INDEX "Category_dealerId_id_key" ON "Category" ("dealerId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Category_dealerId_name_key" ON "Category" ("dealerId", "name");

-- CreateIndex
CREATE INDEX "Unit_dealerId_idx" ON "Unit" ("dealerId");

-- CreateIndex
CREATE UNIQUE INDEX "Unit_dealerId_id_key" ON "Unit" ("dealerId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Unit_dealerId_code_key" ON "Unit" ("dealerId", "code");

-- CreateIndex
CREATE INDEX "UnitConversion_dealerId_idx" ON "UnitConversion" ("dealerId");

-- CreateIndex
CREATE UNIQUE INDEX "UnitConversion_dealerId_fromUnitId_toUnitId_key" ON "UnitConversion" ("dealerId", "fromUnitId", "toUnitId");

-- CreateIndex
CREATE INDEX "Warehouse_dealerId_idx" ON "Warehouse" ("dealerId");

-- CreateIndex
CREATE INDEX "Warehouse_dealerId_branchId_idx" ON "Warehouse" ("dealerId", "branchId");

-- CreateIndex
CREATE INDEX "Warehouse_dealerId_status_idx" ON "Warehouse" ("dealerId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Warehouse_dealerId_id_key" ON "Warehouse" ("dealerId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Warehouse_branchId_code_key" ON "Warehouse" ("branchId", "code");

-- CreateIndex
CREATE INDEX "Product_dealerId_idx" ON "Product" ("dealerId");

-- CreateIndex
CREATE INDEX "Product_dealerId_categoryId_idx" ON "Product" ("dealerId", "categoryId");

-- CreateIndex
CREATE INDEX "Product_dealerId_status_idx" ON "Product" ("dealerId", "status");

-- CreateIndex
CREATE INDEX "Product_dealerId_name_idx" ON "Product" ("dealerId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "Product_dealerId_id_key" ON "Product" ("dealerId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Product_dealerId_sku_key" ON "Product" ("dealerId", "sku");

-- CreateIndex
CREATE UNIQUE INDEX "Product_dealerId_barcode_key" ON "Product" ("dealerId", "barcode");

-- CreateIndex
CREATE INDEX "WarehouseStock_dealerId_idx" ON "WarehouseStock" ("dealerId");

-- CreateIndex
CREATE INDEX "WarehouseStock_dealerId_productId_idx" ON "WarehouseStock" ("dealerId", "productId");

-- CreateIndex
CREATE INDEX "WarehouseStock_dealerId_warehouseId_idx" ON "WarehouseStock" ("dealerId", "warehouseId");

-- CreateIndex
CREATE UNIQUE INDEX "WarehouseStock_warehouseId_productId_key" ON "WarehouseStock" ("warehouseId", "productId");

-- CreateIndex
CREATE INDEX "StockMovement_dealerId_idx" ON "StockMovement" ("dealerId");

-- CreateIndex
CREATE INDEX "StockMovement_dealerId_productId_createdAt_idx" ON "StockMovement" ("dealerId", "productId", "createdAt");

-- CreateIndex
CREATE INDEX "StockMovement_dealerId_warehouseId_createdAt_idx" ON "StockMovement" ("dealerId", "warehouseId", "createdAt");

-- CreateIndex
CREATE INDEX "StockMovement_dealerId_movementType_idx" ON "StockMovement" ("dealerId", "movementType");

-- CreateIndex
CREATE INDEX "StockMovement_movementGroupId_idx" ON "StockMovement" ("movementGroupId");

-- CreateIndex
CREATE INDEX "StockMovement_referenceType_referenceId_idx" ON "StockMovement" ("referenceType", "referenceId");

-- AddForeignKey
ALTER TABLE "Category" ADD CONSTRAINT "Category_dealerId_fkey" FOREIGN KEY ("dealerId") REFERENCES "Dealer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Category" ADD CONSTRAINT "Category_dealerId_parentId_fkey" FOREIGN KEY ("dealerId", "parentId") REFERENCES "Category" ("dealerId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Unit" ADD CONSTRAINT "Unit_dealerId_fkey" FOREIGN KEY ("dealerId") REFERENCES "Dealer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UnitConversion" ADD CONSTRAINT "UnitConversion_dealerId_fromUnitId_fkey" FOREIGN KEY ("dealerId", "fromUnitId") REFERENCES "Unit" ("dealerId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UnitConversion" ADD CONSTRAINT "UnitConversion_dealerId_toUnitId_fkey" FOREIGN KEY ("dealerId", "toUnitId") REFERENCES "Unit" ("dealerId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Warehouse" ADD CONSTRAINT "Warehouse_dealerId_fkey" FOREIGN KEY ("dealerId") REFERENCES "Dealer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Warehouse" ADD CONSTRAINT "Warehouse_dealerId_branchId_fkey" FOREIGN KEY ("dealerId", "branchId") REFERENCES "Branch" ("dealerId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_dealerId_fkey" FOREIGN KEY ("dealerId") REFERENCES "Dealer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_dealerId_categoryId_fkey" FOREIGN KEY ("dealerId", "categoryId") REFERENCES "Category" ("dealerId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_dealerId_baseUnitId_fkey" FOREIGN KEY ("dealerId", "baseUnitId") REFERENCES "Unit" ("dealerId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_dealerId_purchaseUnitId_fkey" FOREIGN KEY ("dealerId", "purchaseUnitId") REFERENCES "Unit" ("dealerId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_dealerId_salesUnitId_fkey" FOREIGN KEY ("dealerId", "salesUnitId") REFERENCES "Unit" ("dealerId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WarehouseStock" ADD CONSTRAINT "WarehouseStock_dealerId_warehouseId_fkey" FOREIGN KEY ("dealerId", "warehouseId") REFERENCES "Warehouse" ("dealerId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WarehouseStock" ADD CONSTRAINT "WarehouseStock_dealerId_productId_fkey" FOREIGN KEY ("dealerId", "productId") REFERENCES "Product" ("dealerId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WarehouseStock" ADD CONSTRAINT "WarehouseStock_dealerId_fkey" FOREIGN KEY ("dealerId") REFERENCES "Dealer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockMovement" ADD CONSTRAINT "StockMovement_dealerId_warehouseId_fkey" FOREIGN KEY ("dealerId", "warehouseId") REFERENCES "Warehouse" ("dealerId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockMovement" ADD CONSTRAINT "StockMovement_dealerId_productId_fkey" FOREIGN KEY ("dealerId", "productId") REFERENCES "Product" ("dealerId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockMovement" ADD CONSTRAINT "StockMovement_dealerId_fkey" FOREIGN KEY ("dealerId") REFERENCES "Dealer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Product pricing and stock thresholds
ALTER TABLE "Product" ADD CONSTRAINT "Product_prices_nonnegative_check" CHECK (
    "purchasePrice" >= 0
    AND "sellingPrice" >= 0
    AND "wholesalePrice" >= 0
    AND "mrp" >= 0
    AND "vatRate" >= 0
    AND "minStock" >= 0
);

-- Warehouse stock
ALTER TABLE "WarehouseStock" ADD CONSTRAINT "WarehouseStock_quantity_nonnegative_check" CHECK ("quantity" >= 0);

ALTER TABLE "WarehouseStock" ADD CONSTRAINT "WarehouseStock_averageCost_nonnegative_check" CHECK ("averageCost" >= 0);

-- Unit conversion
ALTER TABLE "UnitConversion" ADD CONSTRAINT "UnitConversion_factor_positive_check" CHECK ("factor" > 0);

-- Stock movement
ALTER TABLE "StockMovement" ADD CONSTRAINT "StockMovement_quantity_positive_check" CHECK ("quantity" > 0);

ALTER TABLE "StockMovement" ADD CONSTRAINT "StockMovement_balances_nonnegative_check" CHECK (
    "quantityBefore" >= 0
    AND "quantityAfter" >= 0
);

ALTER TABLE "StockMovement" ADD CONSTRAINT "StockMovement_costs_nonnegative_check" CHECK (
    "unitCost" >= 0
    AND "totalCost" >= 0
);