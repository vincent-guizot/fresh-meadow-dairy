'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Order extends Model {
    static associate(models) {
      if (models.User) {
        Order.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
      }
      if (models.OrderItem) {
        Order.hasMany(models.OrderItem, { foreignKey: 'orderId', as: 'items' });
      }
    }
  }

  Order.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      orderNumber: {
        field: 'order_number',
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      userId: {
        field: 'user_id',
        type: DataTypes.UUID,
        allowNull: true,
      },
      customerName: {
        field: 'customer_name',
        type: DataTypes.STRING,
        allowNull: false,
      },
      customerEmail: {
        field: 'customer_email',
        type: DataTypes.STRING,
        allowNull: true,
      },
      customerPhone: {
        field: 'customer_phone',
        type: DataTypes.STRING,
        allowNull: true,
      },
      shippingAddress: {
        field: 'shipping_address',
        type: DataTypes.TEXT,
        allowNull: true,
      },
      deliverySlot: {
        field: 'delivery_slot',
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: 'morning',
      },
      isColdPacking: {
        field: 'is_cold_packing',
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'Pending',
        validate: {
          isIn: {
            args: [
              [
                'Pending',
                'Confirmed',
                'Processing',
                'Preparing',
                'Shipped',
                'Delivered',
                'Cancelled',
              ],
            ],
            msg: 'Invalid order status',
          },
        },
      },
      paymentStatus: {
        field: 'payment_status',
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'Paid',
      },
      paymentMethod: {
        field: 'payment_method',
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'QRIS',
      },
      subtotal: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      shippingFee: {
        field: 'shipping_fee',
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      total: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      timeline: {
        type: DataTypes.JSONB,
        allowNull: true,
        defaultValue: [],
      },
    },
    {
      sequelize,
      modelName: 'Order',
      tableName: 'orders',
      underscored: true,
    },
  );

  return Order;
};
