'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Product extends Model {
    static associate(models) {
      Product.belongsTo(models.User, { foreignKey: 'userId', as: 'creator' });
      if (models.Category) {
        Product.belongsTo(models.Category, { foreignKey: 'categoryId', as: 'categoryDetail' });
      }
      if (models.OrderItem) {
        Product.hasMany(models.OrderItem, { foreignKey: 'productId', as: 'orderItems' });
      }
      if (models.StockMovement) {
        Product.hasMany(models.StockMovement, { foreignKey: 'productId', as: 'movements' });
      }
    }
  }

  Product.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Product name is required' },
        },
      },
      info: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Product description is required' },
        },
      },
      category: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Product category is required' },
        },
      },
      categoryId: {
        field: 'category_id',
        type: DataTypes.UUID,
        allowNull: true,
      },
      price: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          isInt: { msg: 'Price must be a valid integer' },
          min: { args: [0], msg: 'Price cannot be negative' },
        },
      },
      stock: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
          isInt: { msg: 'Stock must be a valid integer' },
          min: { args: [0], msg: 'Stock cannot be negative' },
        },
      },
      image: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Product image is required' },
        },
      },
      volume: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: '1 Liter',
      },
      expiredDate: {
        field: 'expired_date',
        type: DataTypes.STRING,
        allowNull: true,
      },
      storageTemp: {
        field: 'storage_temp',
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: 'Chilled (2°C - 4°C)',
      },
      userId: {
        field: 'user_id',
        type: DataTypes.UUID,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'Product',
      tableName: 'products',
      underscored: true,
    },
  );

  return Product;
};
