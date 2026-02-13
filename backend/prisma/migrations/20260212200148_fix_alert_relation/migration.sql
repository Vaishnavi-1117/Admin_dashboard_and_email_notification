-- AlterTable
ALTER TABLE "InventoryAlert" ADD COLUMN     "isResolved" BOOLEAN NOT NULL DEFAULT false;

-- AddForeignKey
ALTER TABLE "InventoryAlert" ADD CONSTRAINT "InventoryAlert_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
