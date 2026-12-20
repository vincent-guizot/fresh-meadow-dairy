'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class StockMovement extends Model {
    static associate(models) {
      if (models.Product) {
        StockMovement.belongsTo(models.Product, { foreignKey: 'productId', as: 'product' });
      }
    }
  }

  StockMovement.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      productId: {
        field: 'product_id',
        type: DataTypes.UUID,
        allowNull: false,
      },
      type: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      previousStock: {
        field: 'previous_stock',
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      newStock: {
        field: 'new_stock',
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      reason: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      batchNumber: {
        field: 'batch_number',
        type: DataTypes.STRING,
        allowNull: true,
      },
      recordedBy: {
        field: 'recorded_by',
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'StockMovement',
      tableName: 'stock_movements',
      underscored: true,
    },
  );

  return StockMovement;
};
