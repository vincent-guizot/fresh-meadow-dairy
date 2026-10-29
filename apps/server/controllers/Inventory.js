'use strict';

const { Product, StockMovement, Category, sequelize } = require('../models');

class InventoryController {
  static async list(req, res, next) {
    try {
      const products = await Product.findAll({
        include: [{ model: Category, as: 'categoryDetail' }],
        order: [['id', 'ASC']]
      });

      const inventoryList = products.map((prod) => {
        let status = 'Healthy';
        if (prod.stock === 0) status = 'Out of Stock';
        else if (prod.stock <= 10) status = 'Low Stock';

        // Calculate daysLeft based on expiredDate if present
        let daysLeft = 14;
        if (prod.expiredDate) {
          const exp = new Date(prod.expiredDate);
          const now = new Date();
          const diff = Math.ceil((exp - now) / (1000 * 60 * 60 * 24));
          daysLeft = isNaN(diff) ? 14 : diff;
        }

        return {
          id: `inv-${prod.id}`,
          productId: prod.id,
          name: prod.name,
          productName: prod.name,
          productSize: prod.volume || '1000 ml',
          sku: `FM-${(prod.category || 'DAI').slice(0, 3).toUpperCase()}-00${prod.id}`,
          batchNumber: `FM-BCH-${prod.id}`,
          category: prod.categoryDetail?.name || prod.category || 'Dairy',
          stock: prod.stock,
          available: prod.stock,
          lowStockAt: 10,
          storageType: prod.storageTemp ? `Chilled (${prod.storageTemp})` : 'Chilled (2°C - 4°C)',
          tempRange: prod.storageTemp || '2°C - 4°C',
          shelfLife: prod.expiredDate || '14 Hari',
          expiryDate: prod.expiredDate || '14 Hari',
          daysLeft,
          status,
          image: prod.image || '/assets/prod-milk.png',
          lastUpdated: new Date(prod.updatedAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
        };
      });

      return res.status(200).json(inventoryList);
    } catch (err) {
      next(err);
    }
  }

  static async movements(req, res, next) {
    try {
      const movements = await StockMovement.findAll({
        include: [{ model: Product, as: 'product', attributes: ['id', 'name', 'category', 'image'] }],
        order: [['createdAt', 'DESC']],
        limit: 50
      });
      return res.status(200).json(movements);
    } catch (err) {
      next(err);
    }
  }

  static async record(req, res, next) {
    const t = await sequelize.transaction();
    try {
      const { productId, type = 'IN', quantity, reason, batchNumber, recordedBy } = req.body;
      const prod = await Product.findByPk(productId, { transaction: t });
      if (!prod) {
        await t.rollback();
        return res.status(404).json({ msg: 'Product not found' });
      }

      const qty = Number(quantity);
      const prev = prod.stock;
      let nextStock = prev;

      if (type === 'IN') {
        nextStock = prev + qty;
      } else if (type === 'OUT') {
        nextStock = Math.max(0, prev - qty);
      } else if (type === 'ADJUSTMENT') {
        nextStock = qty;
      }

      await prod.update({ stock: nextStock }, { transaction: t });

      const movement = await StockMovement.create(
        {
          ProductId: prod.id,
          type,
          quantity: qty,
          previousStock: prev,
          newStock: nextStock,
          reason: reason || 'Pencatatan Stok Manual',
          batchNumber: batchNumber || `FMD-${Date.now().toString().slice(-6)}`,
          recordedBy: recordedBy || 'Admin'
        },
        { transaction: t }
      );

      await t.commit();
      return res.status(201).json({
        success: true,
        movement,
        product: prod
      });
    } catch (err) {
      await t.rollback();
      next(err);
    }
  }
}

module.exports = InventoryController;
