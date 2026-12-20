'use strict';

const { Product, StockMovement, Category, sequelize } = require('../models');
const { isUuid, sendSuccess, sendPaginated } = require('../common/contract/response');

class InventoryController {
  static async list(req, res, next) {
    try {
      const products = await Product.findAll({
        include: [{ model: Category, as: 'categoryDetail', required: false }],
        order: [['created_at', 'ASC']],
      });

      const inventoryList = products.map((prod, index) => {
        let status = 'Healthy';
        if (prod.stock === 0) status = 'Out of Stock';
        else if (prod.stock <= 10) status = 'Low Stock';

        let daysLeft = 14;
        if (prod.expiredDate) {
          const exp = new Date(prod.expiredDate);
          const now = new Date();
          const diff = Math.ceil((exp - now) / (1000 * 60 * 60 * 24));
          daysLeft = Number.isNaN(diff) ? 14 : diff;
        }

        const shortCode = String(index + 1).padStart(3, '0');
        return {
          id: `inv-${prod.id}`,
          productId: prod.id,
          name: prod.name,
          productName: prod.name,
          productSize: prod.volume || '1000 ml',
          sku: `FM-${(prod.category || 'DAI').slice(0, 3).toUpperCase()}-${shortCode}`,
          batchNumber: `FM-BCH-${shortCode}`,
          category: prod.categoryDetail?.name || prod.category || 'Dairy',
          stock: prod.stock,
          available: prod.stock,
          lowStockAt: 10,
          storageType: prod.storageTemp ? `Chilled (${prod.storageTemp})` : 'Chilled (2°C - 4°C)',
          tempRange: prod.storageTemp || '2°C - 4°C',
          shelfLife: prod.expiredDate || '14 Days',
          expiryDate: prod.expiredDate || '14 Days',
          daysLeft,
          status,
          image: prod.image || '/assets/prod-milk.png',
          lastUpdated: prod.updatedAt
            ? new Date(prod.updatedAt).toLocaleDateString('id-ID', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })
            : '',
        };
      });

      return sendPaginated(res, {
        req,
        message: 'Inventory retrieved successfully',
        items: inventoryList,
        page: 1,
        limit: Math.max(1, inventoryList.length),
        total: inventoryList.length,
      });
    } catch (err) {
      return next(err);
    }
  }

  static async movements(req, res, next) {
    try {
      const movements = await StockMovement.findAll({
        include: [
          {
            model: Product,
            as: 'product',
            required: false,
            attributes: ['id', 'name', 'category', 'image'],
          },
        ],
        order: [['created_at', 'DESC']],
        limit: 50,
      });

      return sendPaginated(res, {
        req,
        message: 'Stock movements retrieved successfully',
        items: movements,
        page: 1,
        limit: 50,
        total: movements.length,
      });
    } catch (err) {
      return next(err);
    }
  }

  static async record(req, res, next) {
    const t = await sequelize.transaction();
    try {
      const {
        productId,
        ProductId,
        type = 'IN',
        quantity,
        reason,
        batchNumber,
        recordedBy,
      } = req.body;

      const resolvedProductId = productId || ProductId;
      if (!isUuid(resolvedProductId)) {
        await t.rollback();
        return next({ name: 'NotFound', status: 404, msg: 'Product not found' });
      }

      const prod = await Product.findByPk(resolvedProductId, { transaction: t });
      if (!prod) {
        await t.rollback();
        return next({ name: 'NotFound', status: 404, msg: 'Product not found' });
      }

      const qty = Number(quantity);
      if (!Number.isFinite(qty) || qty <= 0) {
        await t.rollback();
        return next({
          name: 'SequelizeValidationError',
          status: 400,
          msg: 'Quantity must be a positive number',
        });
      }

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
          productId: prod.id,
          type,
          quantity: qty,
          previousStock: prev,
          newStock: nextStock,
          reason: reason || 'Manual stock record',
          batchNumber: batchNumber || `FMD-${Date.now().toString().slice(-6)}`,
          recordedBy: recordedBy || req.user?.name || 'Admin',
        },
        { transaction: t },
      );

      await t.commit();
      return sendSuccess(res, {
        req,
        statusCode: 201,
        message: 'Stock movement recorded successfully',
        data: {
          movement,
          product: prod,
        },
      });
    } catch (err) {
      await t.rollback();
      return next(err);
    }
  }
}

module.exports = InventoryController;
