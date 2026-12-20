'use strict';

const { randomUUID } = require('crypto');
const {
  sequelize,
  User,
  Category,
  Product,
  Order,
  OrderItem,
  StockMovement,
} = require('../models');
const { encryptPwd } = require('../helpers/bcrypt');
const { DEFAULT_SEED_PASSWORD, DEFAULT_SEED_USERS, ROLES } = require('../constants');

const EXTRA_DOMAIN_USERS = [
  {
    id: '11111111-1111-4111-8111-111111111106',
    username: 'amelia_qa',
    name: 'Amelia Putri (QA Cold-Chain)',
    email: 'amelia@mail.com',
    role: ROLES.STAFF,
    phoneNumber: '+62 812-3456-7891',
    address: 'Jl. Surya Sumantri No. 42, Sukajadi, Bandung',
    avatar: '/assets/user-amelia.png',
    status: 'active',
  },
  {
    id: '11111111-1111-4111-8111-111111111107',
    username: 'rizky_log',
    name: 'Rizky Ramadhan (Logistics)',
    email: 'rizky@mail.com',
    role: ROLES.STAFF,
    phoneNumber: '+62 812-3456-7894',
    address: 'Jl. Cihampelas No. 88, Bandung',
    avatar: '/assets/user-rizky.png',
    status: 'active',
  },
  {
    id: '11111111-1111-4111-8111-111111111108',
    username: 'hendra_k',
    name: 'Hendra Kusuma',
    email: 'hendra@mail.com',
    role: ROLES.CUSTOMER,
    phoneNumber: '+62 813-1122-3355',
    address: 'Jl. LLRE Martadinata No. 45, Citarum, Bandung 40115',
    avatar: '/assets/user-vincent.png',
    status: 'active',
  },
  {
    id: '11111111-1111-4111-8111-111111111109',
    username: 'maya_astari',
    name: 'Maya Astari',
    email: 'maya@mail.com',
    role: ROLES.CUSTOMER,
    phoneNumber: '+62 813-2233-4455',
    address: 'Jl. Setiabudi Regency Blok C-7, West Bandung 40559',
    avatar: '/assets/user-nadia.png',
    status: 'active',
  },
  {
    id: '11111111-1111-4111-8111-111111111110',
    username: 'budi_santoso',
    name: 'Budi Santoso',
    email: 'budi@mail.com',
    role: ROLES.CUSTOMER,
    phoneNumber: '+62 813-3344-5566',
    address: 'Kompleks Batununggal Indah Estate No. 24, Bandung 40266',
    avatar: '/assets/user-siti.png',
    status: 'active',
  },
];

const CATEGORIES_SEED = [
  {
    id: '22222222-2222-4222-8222-222222222201',
    name: 'Milk',
    slug: 'milk',
    description: 'Pure pasteurized Jersey cow milk, natural A2 protein, and chilled fresh milk variants.',
    icon: 'Milk',
    image: '/assets/cat-milk.png',
    status: 'active',
  },
  {
    id: '22222222-2222-4222-8222-222222222202',
    name: 'Yogurt',
    slug: 'yogurt',
    description: 'Thick high-protein Greek yogurt and probiotic drinkable yogurt with live active cultures.',
    icon: 'Droplets',
    image: '/assets/cat-yogurt.png',
    status: 'active',
  },
  {
    id: '22222222-2222-4222-8222-222222222203',
    name: 'Cheese',
    slug: 'cheese',
    description: '12-month naturally aged cheddar, fresh whey-brined mozzarella, and artisan gouda.',
    icon: 'Shield',
    image: '/assets/cat-cheese.png',
    status: 'active',
  },
  {
    id: '22222222-2222-4222-8222-222222222204',
    name: 'Butter',
    slug: 'butter',
    description: 'European slow-churned 82% butterfat butter from grass-fed Highland Jersey cream.',
    icon: 'Sparkles',
    image: '/assets/cat-butter.png',
    status: 'active',
  },
  {
    id: '22222222-2222-4222-8222-222222222205',
    name: 'Cream',
    slug: 'cream',
    description: 'Pure 35% butterfat heavy whipping cream and culinary fresh dairy cream.',
    icon: 'Coffee',
    image: '/assets/cat-cream.png',
    status: 'active',
  },
  {
    id: '22222222-2222-4222-8222-222222222206',
    name: 'Plant-Based',
    slug: 'plant-based',
    description: 'Barista oat and organic cold-pressed almond dairy alternatives.',
    icon: 'Leaf',
    image: '/assets/cat-milk.png',
    status: 'active',
  },
];

const PRODUCTS_SEED = [
  {
    id: '33333333-3333-4333-8333-333333333301',
    name: 'Highland Jersey Whole Milk',
    info: '100% pure grass-fed Jersey cow pasteurized milk with rich natural cream top.',
    category: 'Milk',
    categorySlug: 'milk',
    price: 34000,
    stock: 64,
    image: '/assets/prod-milk.png',
    volume: '1000 ml',
    expiredDate: '2027-01-05',
    storageTemp: '2°C - 4°C',
  },
  {
    id: '33333333-3333-4333-8333-333333333302',
    name: 'Organic A2 Low-Fat Fresh Milk',
    info: 'Easy-to-digest A2 beta-casein fresh milk from selected Lembang highland herd.',
    category: 'Milk',
    categorySlug: 'milk',
    price: 38000,
    stock: 48,
    image: '/assets/prod-milk.png',
    volume: '1000 ml',
    expiredDate: '2027-01-06',
    storageTemp: '2°C - 4°C',
  },
  {
    id: '33333333-3333-4333-8333-333333333303',
    name: 'Artisan Plain Greek Yogurt',
    info: 'Triple-strained high-protein Greek yogurt fermented 18 hours with live cultures.',
    category: 'Yogurt',
    categorySlug: 'yogurt',
    price: 45000,
    stock: 36,
    image: '/assets/prod-yogurt.png',
    volume: '500 g',
    expiredDate: '2027-01-12',
    storageTemp: '2°C - 4°C',
  },
  {
    id: '33333333-3333-4333-8333-333333333304',
    name: 'Wild Honey & Berry Probiotic Yogurt',
    info: 'Creamy probiotic yogurt swirled with highland wildflower honey and strawberries.',
    category: 'Yogurt',
    categorySlug: 'yogurt',
    price: 42000,
    stock: 9,
    image: '/assets/prod-yogurt.png',
    volume: '450 g',
    expiredDate: '2027-01-10',
    storageTemp: '2°C - 4°C',
  },
  {
    id: '33333333-3333-4333-8333-333333333305',
    name: 'Aged Cave Cheddar 12 Months',
    info: 'Sharp artisan cheddar naturally aged for 12 months with crystalline texture.',
    category: 'Cheese',
    categorySlug: 'cheese',
    price: 68000,
    stock: 28,
    image: '/assets/prod-cheese.png',
    volume: '250 g',
    expiredDate: '2027-03-20',
    storageTemp: '3°C - 5°C',
  },
  {
    id: '33333333-3333-4333-8333-333333333306',
    name: 'Fresh Fior di Latte Mozzarella',
    info: 'Hand-stretched fresh cow milk mozzarella packed in natural chilled whey brine.',
    category: 'Cheese',
    categorySlug: 'cheese',
    price: 56000,
    stock: 22,
    image: '/assets/prod-cheese.png',
    volume: '200 g',
    expiredDate: '2027-01-08',
    storageTemp: '2°C - 4°C',
  },
  {
    id: '33333333-3333-4333-8333-333333333307',
    name: 'Cultured Unsalted Meadow Butter',
    info: 'European-style 82% butterfat cultured butter ideal for pastry and sourdough.',
    category: 'Butter',
    categorySlug: 'butter',
    price: 48000,
    stock: 40,
    image: '/assets/prod-butter.png',
    volume: '250 g',
    expiredDate: '2027-02-15',
    storageTemp: '2°C - 4°C',
  },
  {
    id: '33333333-3333-4333-8333-333333333308',
    name: 'Sea Salt Flake Grass-Fed Butter',
    info: 'Golden grass-fed Jersey butter finished with artisanal Bali sea salt flakes.',
    category: 'Butter',
    categorySlug: 'butter',
    price: 50000,
    stock: 8,
    image: '/assets/prod-butter.png',
    volume: '250 g',
    expiredDate: '2027-02-18',
    storageTemp: '2°C - 4°C',
  },
  {
    id: '33333333-3333-4333-8333-333333333309',
    name: 'Heavy Whipping Cream 35%',
    info: 'Ultra-rich pure dairy whipping cream without carrageenan or synthetic stabilizers.',
    category: 'Cream',
    categorySlug: 'cream',
    price: 44000,
    stock: 30,
    image: '/assets/prod-cream.png',
    volume: '500 ml',
    expiredDate: '2027-01-14',
    storageTemp: '2°C - 4°C',
  },
  {
    id: '33333333-3333-4333-8333-333333333310',
    name: 'Culinary Double Cream',
    info: 'Velvety thick double cream crafted for sauces, soups, and artisan desserts.',
    category: 'Cream',
    categorySlug: 'cream',
    price: 49000,
    stock: 18,
    image: '/assets/prod-cream.png',
    volume: '500 ml',
    expiredDate: '2027-01-15',
    storageTemp: '2°C - 4°C',
  },
  {
    id: '33333333-3333-4333-8333-333333333311',
    name: 'Barista Reserve Oat Milk',
    info: 'Silky micro-foam barista oat milk crafted for specialty espresso beverages.',
    category: 'Plant-Based',
    categorySlug: 'plant-based',
    price: 39000,
    stock: 34,
    image: '/assets/prod-milk.png',
    volume: '1000 ml',
    expiredDate: '2027-02-25',
    storageTemp: '2°C - 6°C',
  },
  {
    id: '33333333-3333-4333-8333-333333333312',
    name: 'Fresh Whey Protein Isolate Drink',
    info: 'Cold-filtered liquid dairy whey packed with 24g natural bioavailable protein.',
    category: 'Milk',
    categorySlug: 'milk',
    price: 32000,
    stock: 42,
    image: '/assets/whey.jpeg',
    volume: '500 ml',
    expiredDate: '2027-01-09',
    storageTemp: '2°C - 4°C',
  },
];

module.exports = {
  up: async () => {
    const transaction = await sequelize.transaction();
    try {
      const hashedPassword = encryptPwd(DEFAULT_SEED_PASSWORD);
      const allUsers = [...DEFAULT_SEED_USERS, ...EXTRA_DOMAIN_USERS];

      // Remove obsolete legacy demo emails if present
      await User.destroy({
        where: {
          email: [
            'vincent@freshmeadow.com',
            'amelia@freshmeadow.com',
            'dimas@freshmeadow.com',
            'nadia@freshmeadow.com',
            'rizky@freshmeadow.com',
            'siti@freshmeadow.com',
          ],
        },
        transaction,
      });

      const userByEmail = {};
      for (const u of allUsers) {
        const existing = await User.findOne({ where: { email: u.email }, transaction });
        if (existing) {
          await existing.update(
            {
              username: u.username,
              name: u.name,
              password: hashedPassword,
              role: u.role,
              phoneNumber: u.phoneNumber,
              address: u.address,
              avatar: u.avatar,
              status: u.status,
            },
            { transaction, hooks: false },
          );
          userByEmail[u.email] = existing;
        } else {
          const created = await User.create(
            {
              ...u,
              password: hashedPassword,
            },
            { transaction, hooks: false },
          );
          userByEmail[u.email] = created;
        }
      }

      const categoryBySlug = {};
      for (const cat of CATEGORIES_SEED) {
        const existing = await Category.findOne({ where: { slug: cat.slug }, transaction });
        if (existing) {
          await existing.update(
            {
              name: cat.name,
              description: cat.description,
              icon: cat.icon,
              image: cat.image,
              status: cat.status,
            },
            { transaction },
          );
          categoryBySlug[cat.slug] = existing;
        } else {
          categoryBySlug[cat.slug] = await Category.create(cat, { transaction });
        }
      }

      const ownerAdmin = userByEmail['vincent@owner.com'];
      const productRecords = [];
      for (const prod of PRODUCTS_SEED) {
        const categoryRecord = categoryBySlug[prod.categorySlug];
        const existing = await Product.findOne({ where: { name: prod.name }, transaction });
        const payload = {
          name: prod.name,
          info: prod.info,
          category: prod.category,
          categoryId: categoryRecord ? categoryRecord.id : null,
          price: prod.price,
          stock: prod.stock,
          image: prod.image,
          volume: prod.volume,
          expiredDate: prod.expiredDate,
          storageTemp: prod.storageTemp,
          userId: ownerAdmin ? ownerAdmin.id : null,
        };
        if (existing) {
          await existing.update(payload, { transaction });
          productRecords.push(existing);
        } else {
          const created = await Product.create({ id: prod.id, ...payload }, { transaction });
          productRecords.push(created);
        }
      }

      const dina = userByEmail['dina@mail.com'];
      const hendra = userByEmail['hendra@mail.com'];
      const maya = userByEmail['maya@mail.com'];
      const budi = userByEmail['budi@mail.com'];

      const sampleOrders = [
        {
          id: '44444444-4444-4444-8444-444444444401',
          orderNumber: 'FMD-240101',
          user: dina,
          status: 'Pending',
          paymentStatus: 'Paid',
          paymentMethod: 'QRIS',
          deliverySlot: 'morning',
          shippingFee: 15000,
          items: [
            { product: productRecords[0], quantity: 2 },
            { product: productRecords[2], quantity: 1 },
          ],
        },
        {
          id: '44444444-4444-4444-8444-444444444402',
          orderNumber: 'FMD-240102',
          user: hendra,
          status: 'Confirmed',
          paymentStatus: 'Paid',
          paymentMethod: 'Virtual Account',
          deliverySlot: 'morning',
          shippingFee: 15000,
          items: [
            { product: productRecords[4], quantity: 1 },
            { product: productRecords[6], quantity: 2 },
          ],
        },
        {
          id: '44444444-4444-4444-8444-444444444403',
          orderNumber: 'FMD-240103',
          user: maya,
          status: 'Shipped',
          paymentStatus: 'Paid',
          paymentMethod: 'QRIS',
          deliverySlot: 'afternoon',
          shippingFee: 15000,
          items: [
            { product: productRecords[1], quantity: 3 },
            { product: productRecords[8], quantity: 1 },
          ],
        },
        {
          id: '44444444-4444-4444-8444-444444444404',
          orderNumber: 'FMD-240104',
          user: budi,
          status: 'Delivered',
          paymentStatus: 'Paid',
          paymentMethod: 'QRIS',
          deliverySlot: 'morning',
          shippingFee: 0,
          items: [
            { product: productRecords[0], quantity: 2 },
            { product: productRecords[5], quantity: 2 },
            { product: productRecords[10], quantity: 1 },
          ],
        },
        {
          id: '44444444-4444-4444-8444-444444444405',
          orderNumber: 'FMD-240105',
          user: dina,
          status: 'Delivered',
          paymentStatus: 'Paid',
          paymentMethod: 'COD',
          deliverySlot: 'morning',
          shippingFee: 15000,
          items: [
            { product: productRecords[3], quantity: 2 },
            { product: productRecords[11], quantity: 2 },
          ],
        },
      ];

      for (const ord of sampleOrders) {
        const existingOrder = await Order.findOne({
          where: { orderNumber: ord.orderNumber },
          transaction,
        });
        if (!existingOrder) {
          const subtotal = ord.items.reduce(
            (sum, item) => sum + item.product.price * item.quantity,
            0,
          );
          const total = subtotal + ord.shippingFee;
          const createdOrder = await Order.create(
            {
              id: ord.id,
              orderNumber: ord.orderNumber,
              userId: ord.user ? ord.user.id : null,
              customerName: ord.user ? ord.user.name : 'Fresh Meadow Customer',
              customerEmail: ord.user ? ord.user.email : 'customer@mail.com',
              customerPhone: ord.user ? ord.user.phoneNumber : '+62 813-1122-3344',
              shippingAddress: ord.user ? ord.user.address : 'Bandung, West Java',
              deliverySlot: ord.deliverySlot,
              isColdPacking: true,
              notes: 'Insulated cold-chain pouch delivery (2°C - 4°C)',
              status: ord.status,
              paymentStatus: ord.paymentStatus,
              paymentMethod: ord.paymentMethod,
              subtotal,
              shippingFee: ord.shippingFee,
              total,
              timeline: [
                {
                  title: 'Order Placed',
                  time: '06:15 WIB',
                  note: 'Order received into cold-chain queue',
                },
                {
                  title: `Status: ${ord.status}`,
                  time: '06:30 WIB',
                  note: `Payment via ${ord.paymentMethod} (${ord.paymentStatus})`,
                },
              ],
            },
            { transaction },
          );

          for (const item of ord.items) {
            await OrderItem.create(
              {
                id: randomUUID(),
                orderId: createdOrder.id,
                productId: item.product.id,
                name: item.product.name,
                price: item.product.price,
                quantity: item.quantity,
                total: item.product.price * item.quantity,
                image: item.product.image,
              },
              { transaction },
            );
          }
        }
      }

      // Idempotent initial stock movements
      const sampleMovements = [
        {
          batchNumber: 'FMD-BATCH-2601',
          product: productRecords[0],
          type: 'IN',
          quantity: 64,
          previousStock: 0,
          newStock: 64,
          reason: 'Morning Highland Jersey Pasteurization Batch',
          recordedBy: 'Dino Cold-Chain Staff',
        },
        {
          batchNumber: 'FMD-BATCH-2602',
          product: productRecords[2],
          type: 'IN',
          quantity: 36,
          previousStock: 0,
          newStock: 36,
          reason: 'Greek Yogurt Fermentation Batch QA Passed',
          recordedBy: 'Amelia Putri (QA Cold-Chain)',
        },
        {
          batchNumber: 'FMD-BATCH-2603',
          product: productRecords[4],
          type: 'IN',
          quantity: 28,
          previousStock: 0,
          newStock: 28,
          reason: '12-Month Cave Cheddar Release',
          recordedBy: 'Vincent Guizot',
        },
      ];

      for (const mv of sampleMovements) {
        const exists = await StockMovement.findOne({
          where: { batchNumber: mv.batchNumber },
          transaction,
        });
        if (!exists && mv.product) {
          await StockMovement.create(
            {
              id: randomUUID(),
              productId: mv.product.id,
              type: mv.type,
              quantity: mv.quantity,
              previousStock: mv.previousStock,
              newStock: mv.newStock,
              reason: mv.reason,
              batchNumber: mv.batchNumber,
              recordedBy: mv.recordedBy,
            },
            { transaction },
          );
        }
      }

      await transaction.commit();
      console.log('[db:seed] Fresh Meadow Dairy idempotent seed completed successfully.');
    } catch (err) {
      await transaction.rollback();
      console.error('[db:seed] Failed:', err);
      throw err;
    }
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('activity_logs', null, {});
    await queryInterface.bulkDelete('stock_movements', null, {});
    await queryInterface.bulkDelete('order_items', null, {});
    await queryInterface.bulkDelete('orders', null, {});
    await queryInterface.bulkDelete('products', null, {});
    await queryInterface.bulkDelete('categories', null, {});
    await queryInterface.bulkDelete('users', null, {});
  },
};
