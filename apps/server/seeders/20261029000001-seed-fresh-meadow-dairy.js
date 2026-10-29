'use strict';

const seedData = require('./seed-comprehensive-dairy');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await seedData();
  },

  down: async (queryInterface, Sequelize) => {
    // Clean tables in reverse dependency order
    await queryInterface.bulkDelete('StockMovements', null, {});
    await queryInterface.bulkDelete('OrderItems', null, {});
    await queryInterface.bulkDelete('Orders', null, {});
    await queryInterface.bulkDelete('Products', null, {});
    await queryInterface.bulkDelete('Categories', null, {});
    await queryInterface.bulkDelete('Users', null, {});
  }
};
