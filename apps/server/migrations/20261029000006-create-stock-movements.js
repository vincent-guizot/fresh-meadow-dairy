'use strict';

/**
 * Migration: Create StockMovements table
 * Audit trail for batch stock additions, sales fulfillments, and quality adjustments.
 */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('StockMovements', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      ProductId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Products',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      type: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: 'IN' // 'IN', 'OUT', 'ADJUSTMENT'
      },
      quantity: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      previousStock: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      newStock: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      reason: {
        type: Sequelize.STRING,
        allowNull: false
      },
      batchNumber: {
        type: Sequelize.STRING,
        allowNull: true
      },
      recordedBy: {
        type: Sequelize.STRING,
        allowNull: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('StockMovements');
  }
};
