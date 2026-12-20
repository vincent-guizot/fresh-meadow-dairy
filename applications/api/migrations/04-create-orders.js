'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('orders', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
      },
      order_number: {
        type: Sequelize.STRING(80),
        allowNull: false,
        unique: true,
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      customer_name: {
        type: Sequelize.STRING(150),
        allowNull: false,
      },
      customer_email: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      customer_phone: {
        type: Sequelize.STRING(50),
        allowNull: true,
      },
      shipping_address: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      delivery_slot: {
        type: Sequelize.STRING(50),
        allowNull: true,
        defaultValue: 'morning',
      },
      is_cold_packing: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      status: {
        type: Sequelize.STRING(40),
        allowNull: false,
        defaultValue: 'Pending',
      },
      payment_status: {
        type: Sequelize.STRING(40),
        allowNull: false,
        defaultValue: 'Paid',
      },
      payment_method: {
        type: Sequelize.STRING(60),
        allowNull: false,
        defaultValue: 'QRIS',
      },
      subtotal: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      shipping_fee: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      total: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      timeline: {
        type: Sequelize.JSONB,
        allowNull: true,
        defaultValue: [],
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });
    await queryInterface.addIndex('orders', ['status'], { name: 'idx_orders_status' });
    await queryInterface.addIndex('orders', ['user_id'], { name: 'idx_orders_user_id' });
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('orders');
  },
};
