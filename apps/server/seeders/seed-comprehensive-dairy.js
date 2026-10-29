'use strict';

/**
 * Fresh Meadow Dairy - Comprehensive Production-Grade Seeder
 * Populates realistic relational data for:
 * 1. Categories (Milk, Yogurt, Cheese, Butter, Cream, Plant-Based)
 * 2. Users (Admin, Staff in QA/Production/Logistics, Active Customers)
 * 3. Products (18 distinct dairy items with accurate cold-chain parameters & distinct assets)
 * 4. Orders & OrderItems (Covers Pending, Confirmed, Preparing, Shipped, Delivered, Cancelled)
 * 5. StockMovements (Historical batch logs with cold storage audit trails)
 */

const { sequelize, User, Category, Product, Order, OrderItem, StockMovement } = require('../models');
const { encryptPwd } = require('../helpers/bcrypt');

async function seedData() {
  const transaction = await sequelize.transaction();
  try {
    console.log('🌱 Starting Fresh Meadow Dairy comprehensive seeding...');

    // ----------------------------------------------------
    // 1. Seed Categories
    // ----------------------------------------------------
    const categoriesData = [
      {
        name: 'Milk',
        slug: 'milk',
        description: 'Susu segar pasteurisasi murni, protein A2 alami, dan varian susu dingin bernutrisi.',
        icon: 'Milk',
        image: '/assets/cat-milk.png',
        status: 'active'
      },
      {
        name: 'Yogurt',
        slug: 'yogurt',
        description: 'Greek yogurt kental tinggi protein dan yogurt minum probiotik segar dengan kultur aktif.',
        icon: 'Droplets',
        image: '/assets/cat-yogurt.png',
        status: 'active'
      },
      {
        name: 'Cheese',
        slug: 'cheese',
        description: 'Keju cheddar matang alami 12 bulan, mozzarella segar dalam air dadih, dan gouda artisan.',
        icon: 'Shield',
        image: '/assets/cat-cheese.png',
        status: 'active'
      },
      {
        name: 'Butter',
        slug: 'butter',
        description: 'Mentega Eropa slow-churned 82% butterfat alami dari krim susu sapi Jersey padang rumput.',
        icon: 'Sparkles',
        image: '/assets/cat-butter.png',
        status: 'active'
      },
      {
        name: 'Cream',
        slug: 'cream',
        description: 'Heavy whipping cream murni 35% butterfat dan krim kental kuliner premium.',
        icon: 'Coffee',
        image: '/assets/cat-cream.png',
        status: 'active'
      },
      {
        name: 'Plant-Based',
        slug: 'plant-based',
        description: 'Alternatif susu nabati barista oat dan almond organik bersertifikasi ramah lingkungan.',
        icon: 'Leaf',
        image: '/assets/cat-milk.png',
        status: 'active'
      }
    ];

    const categoryMap = {};
    for (const cat of categoriesData) {
      const [record] = await Category.findOrCreate({
        where: { slug: cat.slug },
        defaults: cat,
        transaction
      });
      categoryMap[cat.name] = record.id;
      categoryMap[cat.slug] = record.id;
    }
    console.log('✅ Categories ready:', Object.keys(categoryMap));

    // ----------------------------------------------------
    // 2. Seed Users (Admin, Staff, Customers)
    // ----------------------------------------------------
    const usersData = [
      // Admin
      {
        username: 'vincent',
        name: 'Vincent Guizot',
        email: 'vincent@freshmeadow.com',
        password: encryptPwd('admin123'),
        role: 'admin',
        phoneNumber: '+62 811-2345-6789',
        address: 'Highland Meadow Estate #1, Lembang, Jawa Barat',
        avatar: '/assets/user-vincent.png',
        status: 'active'
      },
      // Operations & Logistics Staff
      {
        username: 'amelia_qa',
        name: 'Amelia Putri',
        email: 'amelia@freshmeadow.com',
        password: encryptPwd('staff123'),
        role: 'staff',
        phoneNumber: '+62 812-3456-7891',
        address: 'Jl. Surya Sumantri No. 42, Sukajadi, Bandung',
        avatar: '/assets/user-amelia.png',
        status: 'active'
      },
      {
        username: 'dimas_prod',
        name: 'Dimas Pratama',
        email: 'dimas@freshmeadow.com',
        password: encryptPwd('staff123'),
        role: 'staff',
        phoneNumber: '+62 812-3456-7892',
        address: 'Jl. Raya Lembang No. 108, Lembang, Bandung Barat',
        avatar: '/assets/user-dimas.png',
        status: 'active'
      },
      {
        username: 'nadia_inv',
        name: 'Nadia Safitri',
        email: 'nadia@freshmeadow.com',
        password: encryptPwd('staff123'),
        role: 'staff',
        phoneNumber: '+62 812-3456-7893',
        address: 'Jl. Setiabudi No. 15, Bandung',
        avatar: '/assets/user-nadia.png',
        status: 'active'
      },
      {
        username: 'rizky_log',
        name: 'Rizky Ramadhan',
        email: 'rizky@freshmeadow.com',
        password: encryptPwd('staff123'),
        role: 'staff',
        phoneNumber: '+62 812-3456-7894',
        address: 'Jl. Cihampelas No. 88, Bandung',
        avatar: '/assets/user-rizky.png',
        status: 'active'
      },
      {
        username: 'siti_cs',
        name: 'Siti Rahma',
        email: 'siti@freshmeadow.com',
        password: encryptPwd('staff123'),
        role: 'staff',
        phoneNumber: '+62 812-3456-7895',
        address: 'Jl. Buah Batu No. 120, Bandung',
        avatar: '/assets/user-siti.png',
        status: 'active'
      },
      // Customers
      {
        username: 'hendra_k',
        name: 'Hendra Kusuma',
        email: 'hendra.kusuma@gmail.com',
        password: encryptPwd('cust123'),
        role: 'customer',
        phoneNumber: '+62 813-1122-3344',
        address: 'Jl. Dago Asri No. 18, Coblong, Kota Bandung 40135',
        avatar: '/assets/user-vincent.png',
        status: 'active'
      },
      {
        username: 'maya_astari',
        name: 'Maya Astari',
        email: 'maya.astari@gmail.com',
        password: encryptPwd('cust123'),
        role: 'customer',
        phoneNumber: '+62 813-2233-4455',
        address: 'Jl. LLRE Martadinata (Riau) No. 45, Citarum, Bandung 40115',
        avatar: '/assets/user-amelia.png',
        status: 'active'
      },
      {
        username: 'budi_santoso',
        name: 'Budi Santoso',
        email: 'budi.santoso@yahoo.com',
        password: encryptPwd('cust123'),
        role: 'customer',
        phoneNumber: '+62 813-3344-5566',
        address: 'Apartemen Parahyangan Residences Tower Pangrango Lt. 12, Bandung',
        avatar: '/assets/user-dimas.png',
        status: 'active'
      },
      {
        username: 'clara_wijaya',
        name: 'Clara Wijaya',
        email: 'clara.wijaya@outlook.com',
        password: encryptPwd('cust123'),
        role: 'customer',
        phoneNumber: '+62 813-4455-6677',
        address: 'Jl. Setiabudi Regency Blok C-7, Bandung Barat 40559',
        avatar: '/assets/user-nadia.png',
        status: 'active'
      },
      {
        username: 'doni_hermawan',
        name: 'Doni Hermawan',
        email: 'doni.hermawan@gmail.com',
        password: encryptPwd('cust123'),
        role: 'customer',
        phoneNumber: '+62 813-5566-7788',
        address: 'Jl. Sukajadi No. 102, Sukajadi, Kota Bandung 40162',
        avatar: '/assets/user-rizky.png',
        status: 'active'
      },
      {
        username: 'rachel_tan',
        name: 'Rachel Tan',
        email: 'rachel.tan@gmail.com',
        password: encryptPwd('cust123'),
        role: 'customer',
        phoneNumber: '+62 813-6677-8899',
        address: 'Kompleks Batununggal Indah Estate No. 24, Bandung 40266',
        avatar: '/assets/user-siti.png',
        status: 'active'
      }
    ];

    const userMap = {};
    for (const u of usersData) {
      let record = await User.findOne({ where: { email: u.email }, transaction });
      if (!record) {
        record = await User.create(u, { transaction });
      } else {
        await record.update(
          {
            name: u.name,
            role: u.role,
            phoneNumber: u.phoneNumber,
            address: u.address,
            avatar: u.avatar,
            status: u.status
          },
          { transaction }
        );
      }
      userMap[u.username] = record;
    }
    console.log('✅ Users ready (Admin, Staff, Customers)');

    const adminUser = userMap['vincent'];

    // ----------------------------------------------------
    // 3. Seed Products (18 Distinct Dairy Items)
    // ----------------------------------------------------
    const productsData = [
      // Kategori Milk
      {
        name: 'Fresh Pasteurized Whole Milk',
        info: 'Susu segar murni 100% pasteurisasi dari sapi Jersey padang rumput alami dengan *creamline* alami di lapisan atas.',
        category: 'Milk',
        CategoryId: categoryMap['Milk'],
        price: 28000,
        stock: 45,
        image: '/assets/prod-milk.png',
        volume: '1000 ml',
        expiredDate: '2026-11-10',
        storageTemp: '2°C - 4°C',
        UserId: adminUser.id
      },
      {
        name: 'A2 Beta-Casein Organic Milk',
        info: 'Susu organik bebas protein A1 khusus yang ramah pencernaan dan tidak menyebabkan rasa begah pada lambung sensitif.',
        category: 'Milk',
        CategoryId: categoryMap['Milk'],
        price: 38000,
        stock: 30,
        image: '/assets/prod-milk.png',
        volume: '1000 ml',
        expiredDate: '2026-11-12',
        storageTemp: '2°C - 4°C',
        UserId: adminUser.id
      },
      {
        name: 'Low-Fat Pasture Fresh Milk',
        info: 'Susu segar rendah lemak dengan kadar lemak hanya 1.5%, kaya kalsium alami tanpa tambahan pengawet atau gula.',
        category: 'Milk',
        CategoryId: categoryMap['Milk'],
        price: 29000,
        stock: 25,
        image: '/assets/prod-milk.png',
        volume: '1000 ml',
        expiredDate: '2026-11-09',
        storageTemp: '2°C - 4°C',
        UserId: adminUser.id
      },
      {
        name: 'Cold-Brew Belgian Chocolate Milk',
        info: 'Susu segar padang rumput dipadukan dengan cokelat Belgia 70% kakao murni. Manis lembut dan gurih alami.',
        category: 'Milk',
        CategoryId: categoryMap['Milk'],
        price: 24000,
        stock: 40,
        image: '/assets/prod-milk.png',
        volume: '500 ml',
        expiredDate: '2026-11-14',
        storageTemp: '2°C - 4°C',
        UserId: adminUser.id
      },
      {
        name: 'Raw Gold Guernsey Rich Milk',
        info: 'Susu emas dari ras sapi Guernsey dengan beta-karoten tinggi, menghasilkan warna krem keemasan yang kaya nutrisi.',
        category: 'Milk',
        CategoryId: categoryMap['Milk'],
        price: 42000,
        stock: 15,
        image: '/assets/prod-milk.png',
        volume: '1000 ml',
        expiredDate: '2026-11-08',
        storageTemp: '2°C - 4°C',
        UserId: adminUser.id
      },

      // Kategori Yogurt
      {
        name: 'Artisan Greek Yogurt Plain',
        info: 'Yogurt Yunani kental murni yang disaring tradisional sebanyak 3 kali, tinggi protein alami tanpa gula tambahan.',
        category: 'Yogurt',
        CategoryId: categoryMap['Yogurt'],
        price: 45000,
        stock: 28,
        image: '/assets/prod-yogurt.png',
        volume: '500 g',
        expiredDate: '2026-11-20',
        storageTemp: '2°C - 4°C',
        UserId: adminUser.id
      },
      {
        name: 'Wild Honey & Vanilla Greek Yogurt',
        info: 'Greek yogurt lembut berpadu madu hutan Lembang liar dan biji vanila Madagaskar asli beraroma harum.',
        category: 'Yogurt',
        CategoryId: categoryMap['Yogurt'],
        price: 49000,
        stock: 22,
        image: '/assets/prod-yogurt.png',
        volume: '500 g',
        expiredDate: '2026-11-18',
        storageTemp: '2°C - 4°C',
        UserId: adminUser.id
      },
      {
        name: 'Probiotic Mixed Berry Drinking Yogurt',
        info: 'Yogurt minum menyegarkan kaya 5 milyar kultur probiotik hidup dengan sari buah beri segar hasil panen lokal.',
        category: 'Yogurt',
        CategoryId: categoryMap['Yogurt'],
        price: 22000,
        stock: 35,
        image: '/assets/prod-yogurt.png',
        volume: '350 ml',
        expiredDate: '2026-11-16',
        storageTemp: '2°C - 4°C',
        UserId: adminUser.id
      },

      // Kategori Cheese
      {
        name: 'Aged Farmhouse Cheddar 12 Months',
        info: 'Keju cheddar matang selama 12 bulan di gua berhawa sejuk alami, menghasilkan kristal kalsium renyah dan rasa gurih tajam.',
        category: 'Cheese',
        CategoryId: categoryMap['Cheese'],
        price: 62000,
        stock: 18,
        image: '/assets/prod-cheese.png',
        volume: '200 g',
        expiredDate: '2026-12-20',
        storageTemp: '2°C - 6°C',
        UserId: adminUser.id
      },
      {
        name: 'Fresh Mozzarella Ball in Brine',
        info: 'Keju mozzarella bulat segar bertipe pasta filata yang ditarik tangan setiap subuh, disimpan dalam air dadih murni.',
        category: 'Cheese',
        CategoryId: categoryMap['Cheese'],
        price: 52000,
        stock: 12,
        image: '/assets/prod-cheese.png',
        volume: '180 g',
        expiredDate: '2026-11-08',
        storageTemp: '2°C - 4°C',
        UserId: adminUser.id
      },
      {
        name: 'Artisan Smoked Gouda Wheel',
        info: 'Keju gouda lembut yang diasapi tradisional menggunakan kayu apel pilihan untuk aroma *smoky* yang memikat.',
        category: 'Cheese',
        CategoryId: categoryMap['Cheese'],
        price: 68000,
        stock: 14,
        image: '/assets/prod-cheese.png',
        volume: '250 g',
        expiredDate: '2026-12-30',
        storageTemp: '2°C - 6°C',
        UserId: adminUser.id
      },
      {
        name: 'Handcrafted Ricotta Fresca',
        info: 'Keju ricotta berbutir lembut dan berkrim manis alami, sempurna untuk olesan roti panggang sourdough dan pasta.',
        category: 'Cheese',
        CategoryId: categoryMap['Cheese'],
        price: 48000,
        stock: 9, // Low Stock status
        image: '/assets/prod-cheese.png',
        volume: '250 g',
        expiredDate: '2026-11-07',
        storageTemp: '2°C - 4°C',
        UserId: adminUser.id
      },

      // Kategori Butter
      {
        name: 'Pure Salted Farmhouse Butter 82%',
        info: 'Mentega tradisional slow-churned dengan 82% butterfat dan taburan garam kristal laut murni bersertifikasi.',
        category: 'Butter',
        CategoryId: categoryMap['Butter'],
        price: 39000,
        stock: 38,
        image: '/assets/prod-butter.png',
        volume: '250 g',
        expiredDate: '2026-12-15',
        storageTemp: '2°C - 6°C',
        UserId: adminUser.id
      },
      {
        name: 'Unsalted European Cultured Butter',
        info: 'Mentega tawar fermentasi ragi hidup beraroma hazelnut lembut, pilihan utama para baker dan koki profesional.',
        category: 'Butter',
        CategoryId: categoryMap['Butter'],
        price: 41000,
        stock: 26,
        image: '/assets/prod-butter.png',
        volume: '250 g',
        expiredDate: '2026-12-15',
        storageTemp: '2°C - 6°C',
        UserId: adminUser.id
      },
      {
        name: 'Garlic & Herb Compound Butter',
        info: 'Mentega krim segar yang diracik bersama bawang putih panggang, peterseli segar, dan rosemary peternakan.',
        category: 'Butter',
        CategoryId: categoryMap['Butter'],
        price: 36000,
        stock: 6, // Low Stock status
        image: '/assets/prod-butter.png',
        volume: '150 g',
        expiredDate: '2026-12-05',
        storageTemp: '2°C - 6°C',
        UserId: adminUser.id
      },

      // Kategori Cream
      {
        name: 'Heavy Whipping Cream 35%',
        info: 'Krim kental murni 35% butterfat yang mudah mengembang kaku sempurna untuk dekorasi kue, pastry, dan saus krim gurih.',
        category: 'Cream',
        CategoryId: categoryMap['Cream'],
        price: 68000,
        stock: 20,
        image: '/assets/prod-cream.png',
        volume: '500 ml',
        expiredDate: '2026-11-25',
        storageTemp: '2°C - 4°C',
        UserId: adminUser.id
      },
      {
        name: 'Thick Clotted Meadow Cream',
        info: 'Krim padat berlapis emas gaya Devonshire tradisional, pendamping sempurna scone hangat dan selai stroberi.',
        category: 'Cream',
        CategoryId: categoryMap['Cream'],
        price: 46000,
        stock: 0, // Out of Stock status
        image: '/assets/prod-cream.png',
        volume: '200 g',
        expiredDate: '2026-11-12',
        storageTemp: '2°C - 4°C',
        UserId: adminUser.id
      },

      // Kategori Plant-Based
      {
        name: 'Barista Oat Milk Original',
        info: 'Susu oat nabati bebas laktosa yang diformulasikan khusus untuk buih mikro latte art yang halus dan stabil tahan panas.',
        category: 'Plant-Based',
        CategoryId: categoryMap['Plant-Based'],
        price: 35000,
        stock: 32,
        image: '/assets/prod-milk.png',
        volume: '1000 ml',
        expiredDate: '2027-02-15',
        storageTemp: '2°C - 25°C',
        UserId: adminUser.id
      }
    ];

    const seededProducts = [];
    for (const p of productsData) {
      let record = await Product.findOne({ where: { name: p.name }, transaction });
      if (!record) {
        record = await Product.create(p, { transaction });
      } else {
        await record.update(
          {
            info: p.info,
            category: p.category,
            CategoryId: p.CategoryId,
            price: p.price,
            stock: p.stock,
            image: p.image,
            volume: p.volume,
            expiredDate: p.expiredDate,
            storageTemp: p.storageTemp
          },
          { transaction }
        );
      }
      seededProducts.push(record);
    }
    console.log(`✅ ${seededProducts.length} Products ready with distinct category images.`);

    // ----------------------------------------------------
    // 4. Seed Orders & OrderItems (10 Orders across all Lifecycle stages)
    // ----------------------------------------------------
    const ordersData = [
      // 1. Pending - Menunggu Konfirmasi Admin (Demo Order untuk tombol Setujui)
      {
        orderNumber: 'FMD-20261029-001',
        customerUser: userMap['hendra_k'],
        deliverySlot: 'morning',
        isColdPacking: true,
        notes: 'Mohon ditaruh di kotak pendingin depan pintu bila belum bangun.',
        status: 'Pending',
        paymentStatus: 'Pending',
        paymentMethod: 'QRIS',
        items: [
          { product: seededProducts[0], quantity: 2 }, // Whole Milk x2
          { product: seededProducts[5], quantity: 1 }  // Greek Yogurt x1
        ],
        createdAt: new Date('2026-10-29T08:30:00Z')
      },
      // 2. Pending - Sudah Bayar, Menunggu Approval Admin
      {
        orderNumber: 'FMD-20261029-002',
        customerUser: userMap['maya_astari'],
        deliverySlot: 'afternoon',
        isColdPacking: true,
        notes: 'Tolong jangan ditekan bel, ketuk pintu saja karena bayi sedang tidur.',
        status: 'Pending',
        paymentStatus: 'Paid',
        paymentMethod: 'BCA Virtual Account',
        items: [
          { product: seededProducts[1], quantity: 1 }, // A2 Milk x1
          { product: seededProducts[12], quantity: 1 } // Salted Butter x1
        ],
        createdAt: new Date('2026-10-29T08:45:00Z')
      },
      // 3. Confirmed - Disetujui Admin, Siap Disiapkan
      {
        orderNumber: 'FMD-20261029-003',
        customerUser: userMap['budi_santoso'],
        deliverySlot: 'morning',
        isColdPacking: true,
        notes: 'Titipkan ke security lobby tower Pangrango.',
        status: 'Confirmed',
        paymentStatus: 'Paid',
        paymentMethod: 'QRIS',
        items: [
          { product: seededProducts[8], quantity: 1 }, // Cheddar Cheese x1
          { product: seededProducts[0], quantity: 2 }  // Whole Milk x2
        ],
        createdAt: new Date('2026-10-29T07:15:00Z')
      },
      // 4. Preparing - Sedang Dipacking di Cold-Storage
      {
        orderNumber: 'FMD-20261029-004',
        customerUser: userMap['clara_wijaya'],
        deliverySlot: 'morning',
        isColdPacking: true,
        notes: 'Pastikan es gel pendingin masih beku keras.',
        status: 'Preparing',
        paymentStatus: 'Paid',
        paymentMethod: 'Mandiri Virtual Account',
        items: [
          { product: seededProducts[9], quantity: 2 },  // Mozzarella x2
          { product: seededProducts[15], quantity: 1 }  // Whipping Cream x1
        ],
        createdAt: new Date('2026-10-29T06:30:00Z')
      },
      // 5. Shipped - Sedang Diantar Kurir Rantai Dingin
      {
        orderNumber: 'FMD-20261029-005',
        customerUser: userMap['doni_hermawan'],
        deliverySlot: 'morning',
        isColdPacking: true,
        notes: 'Hubungi WA kurir sebelum sampai di gerbang perumahan.',
        status: 'Shipped',
        paymentStatus: 'Paid',
        paymentMethod: 'BCA Virtual Account',
        items: [
          { product: seededProducts[3], quantity: 2 }, // Chocolate Milk x2
          { product: seededProducts[12], quantity: 1 } // Salted Butter x1
        ],
        createdAt: new Date('2026-10-29T05:50:00Z')
      },
      // 6. Shipped - Kurir Sore
      {
        orderNumber: 'FMD-20261029-006',
        customerUser: userMap['rachel_tan'],
        deliverySlot: 'afternoon',
        isColdPacking: true,
        notes: 'Pesanan untuk kafe, mohon nota cetak dilampirkan.',
        status: 'Shipped',
        paymentStatus: 'Paid',
        paymentMethod: 'QRIS',
        items: [
          { product: seededProducts[17], quantity: 3 }, // Barista Oat Milk x3
          { product: seededProducts[15], quantity: 2 }  // Whipping Cream x2
        ],
        createdAt: new Date('2026-10-29T05:20:00Z')
      },
      // 7. Delivered - Selesai Diterima Pelanggan
      {
        orderNumber: 'FMD-20261028-007',
        customerUser: userMap['hendra_k'],
        deliverySlot: 'morning',
        isColdPacking: true,
        notes: 'Botol kaca kosong pengembalian ditaruh di kantong luar.',
        status: 'Delivered',
        paymentStatus: 'Paid',
        paymentMethod: 'BCA Virtual Account',
        items: [
          { product: seededProducts[0], quantity: 3 }, // Whole Milk x3
          { product: seededProducts[7], quantity: 2 }  // Berry Drinking Yogurt x2
        ],
        createdAt: new Date('2026-10-28T06:00:00Z')
      },
      // 8. Delivered - Selesai Kemarin
      {
        orderNumber: 'FMD-20261028-008',
        customerUser: userMap['maya_astari'],
        deliverySlot: 'morning',
        isColdPacking: true,
        notes: 'Pengiriman sarapan sehat pagi.',
        status: 'Delivered',
        paymentStatus: 'Paid',
        paymentMethod: 'QRIS',
        items: [
          { product: seededProducts[6], quantity: 1 }, // Honey Vanilla Yogurt x1
          { product: seededProducts[13], quantity: 1 } // Unsalted Butter x1
        ],
        createdAt: new Date('2026-10-28T07:30:00Z')
      },
      // 9. Delivered - Pembayaran COD
      {
        orderNumber: 'FMD-20261027-009',
        customerUser: userMap['budi_santoso'],
        deliverySlot: 'afternoon',
        isColdPacking: true,
        notes: 'Uang pas sudah disiapkan di amplop meja resepsionis.',
        status: 'Delivered',
        paymentStatus: 'Paid',
        paymentMethod: 'COD',
        items: [
          { product: seededProducts[10], quantity: 1 }, // Smoked Gouda x1
          { product: seededProducts[4], quantity: 1 }   // Guernsey Rich Milk x1
        ],
        createdAt: new Date('2026-10-27T14:10:00Z')
      },
      // 10. Cancelled - Dibatalkan Pelanggan
      {
        orderNumber: 'FMD-20261027-010',
        customerUser: userMap['clara_wijaya'],
        deliverySlot: 'morning',
        isColdPacking: true,
        notes: 'Batal karena jadwal dinas luar kota mendadak.',
        status: 'Cancelled',
        paymentStatus: 'Refunded',
        paymentMethod: 'QRIS',
        items: [
          { product: seededProducts[2], quantity: 2 } // Low-Fat Milk x2
        ],
        createdAt: new Date('2026-10-27T10:00:00Z')
      }
    ];

    for (const ord of ordersData) {
      const existing = await Order.findOne({ where: { orderNumber: ord.orderNumber }, transaction });
      if (existing) continue;

      let subtotal = 0;
      const orderItemsToCreate = ord.items.map((item) => {
        const itemTotal = Number(item.product.price) * item.quantity;
        subtotal += itemTotal;
        return {
          ProductId: item.product.id,
          name: item.product.name,
          price: item.product.price,
          quantity: item.quantity,
          total: itemTotal,
          image: item.product.image
        };
      });

      const shippingFee = subtotal >= 100000 ? 0 : 12000;
      const grandTotal = subtotal + shippingFee;

      const timeline = [
        { status: 'Pesanan Dibuat', time: ord.createdAt.toISOString(), note: 'Pesanan masuk via Web Storefront' }
      ];

      if (ord.paymentStatus === 'Paid') {
        timeline.push({
          status: 'Pembayaran Diterima',
          time: new Date(ord.createdAt.getTime() + 10 * 60000).toISOString(),
          note: `Pembayaran lunas via ${ord.paymentMethod}`
        });
      }

      if (['Confirmed', 'Preparing', 'Shipped', 'Delivered'].includes(ord.status)) {
        timeline.push({
          status: 'Disetujui Admin',
          time: new Date(ord.createdAt.getTime() + 20 * 60000).toISOString(),
          note: 'Admin menyetujui pesanan untuk diproses di cold room.'
        });
      }

      if (['Preparing', 'Shipped', 'Delivered'].includes(ord.status)) {
        timeline.push({
          status: 'Sedang Disiapkan',
          time: new Date(ord.createdAt.getTime() + 35 * 60000).toISOString(),
          note: 'Kemasan insulasi foil ganda & es gel pendingin disiapkan.'
        });
      }

      if (['Shipped', 'Delivered'].includes(ord.status)) {
        timeline.push({
          status: 'Sedang Diantar',
          time: new Date(ord.createdAt.getTime() + 60 * 60000).toISOString(),
          note: 'Kurir rantai dingin bergerak ke alamat tujuan (Suhu stabil 2.8°C).'
        });
      }

      if (ord.status === 'Delivered') {
        timeline.push({
          status: 'Pesanan Diterima',
          time: new Date(ord.createdAt.getTime() + 120 * 60000).toISOString(),
          note: 'Diterima dengan kondisi botol kaca dingin sempurna.'
        });
      }

      if (ord.status === 'Cancelled') {
        timeline.push({
          status: 'Pesanan Dibatalkan',
          time: new Date(ord.createdAt.getTime() + 30 * 60000).toISOString(),
          note: 'Dibatalkan oleh pelanggan. Dana QRIS telah dikembalikan otomatis.'
        });
      }

      const createdOrder = await Order.create(
        {
          orderNumber: ord.orderNumber,
          UserId: ord.customerUser.id,
          customerName: ord.customerUser.name,
          customerEmail: ord.customerUser.email,
          customerPhone: ord.customerUser.phoneNumber,
          shippingAddress: ord.customerUser.address,
          deliverySlot: ord.deliverySlot,
          isColdPacking: ord.isColdPacking,
          notes: ord.notes,
          status: ord.status,
          paymentStatus: ord.paymentStatus,
          paymentMethod: ord.paymentMethod,
          subtotal,
          shippingFee,
          total: grandTotal,
          timeline,
          createdAt: ord.createdAt,
          updatedAt: ord.createdAt
        },
        { transaction }
      );

      for (const itemData of orderItemsToCreate) {
        await OrderItem.create(
          {
            ...itemData,
            OrderId: createdOrder.id
          },
          { transaction }
        );
      }
    }
    console.log('✅ 10 Real Orders seeded across all fulfillment stages.');

    // ----------------------------------------------------
    // 5. Seed Stock Movements (12 Audit Logs)
    // ----------------------------------------------------
    const movementsData = [
      {
        product: seededProducts[0],
        type: 'IN',
        quantity: 50,
        reason: 'Pemerahan Subuh & Pasteurisasi Batch 102A',
        batchNumber: 'FM-BCH-261029-A',
        recordedBy: 'Dimas Pratama',
        createdAt: new Date('2026-10-29T05:00:00Z')
      },
      {
        product: seededProducts[1],
        type: 'IN',
        quantity: 35,
        reason: 'Produksi Susu Organik A2 Lembang',
        batchNumber: 'FM-BCH-261029-B',
        recordedBy: 'Dimas Pratama',
        createdAt: new Date('2026-10-29T05:30:00Z')
      },
      {
        product: seededProducts[5],
        type: 'IN',
        quantity: 30,
        reason: 'Panen Fermentasi Greek Yogurt Artisan',
        batchNumber: 'FM-BCH-261028-Y',
        recordedBy: 'Amelia Putri',
        createdAt: new Date('2026-10-28T09:00:00Z')
      },
      {
        product: seededProducts[8],
        type: 'IN',
        quantity: 20,
        reason: 'Rilis Gua Cheddar 12 Bulan Batch 44',
        batchNumber: 'FM-BCH-261020-C',
        recordedBy: 'Nadia Safitri',
        createdAt: new Date('2026-10-20T10:00:00Z')
      },
      {
        product: seededProducts[12],
        type: 'IN',
        quantity: 40,
        reason: 'Slow-Churn Farmhouse Salted Butter',
        batchNumber: 'FM-BCH-261028-M',
        recordedBy: 'Dimas Pratama',
        createdAt: new Date('2026-10-28T14:00:00Z')
      },
      {
        product: seededProducts[0],
        type: 'OUT',
        quantity: 2,
        reason: 'Fulfillment Pesanan #FMD-20261029-001',
        batchNumber: 'FM-BCH-261029-A',
        recordedBy: 'Siti Rahma',
        createdAt: new Date('2026-10-29T08:35:00Z')
      },
      {
        product: seededProducts[5],
        type: 'OUT',
        quantity: 1,
        reason: 'Fulfillment Pesanan #FMD-20261029-001',
        batchNumber: 'FM-BCH-261028-Y',
        recordedBy: 'Siti Rahma',
        createdAt: new Date('2026-10-29T08:35:00Z')
      },
      {
        product: seededProducts[3],
        type: 'OUT',
        quantity: 2,
        reason: 'Fulfillment Pesanan #FMD-20261029-005',
        batchNumber: 'FM-BCH-261029-A',
        recordedBy: 'Rizky Ramadhan',
        createdAt: new Date('2026-10-29T06:00:00Z')
      },
      {
        product: seededProducts[11],
        type: 'ADJUSTMENT',
        quantity: -1,
        reason: 'Uji Laboratorium & Sample Sensorik Rantai Dingin',
        batchNumber: 'FM-BCH-261025-R',
        recordedBy: 'Amelia Putri',
        createdAt: new Date('2026-10-28T11:00:00Z')
      },
      {
        product: seededProducts[16],
        type: 'ADJUSTMENT',
        quantity: -2,
        reason: 'Kadaluarsa Masa Simpan Uji Shelf-Life Clotted Cream',
        batchNumber: 'FM-BCH-261015-K',
        recordedBy: 'Nadia Safitri',
        createdAt: new Date('2026-10-28T16:00:00Z')
      },
      {
        product: seededProducts[15],
        type: 'IN',
        quantity: 25,
        reason: 'Pemisahan Krim Segar 35% Butterfat',
        batchNumber: 'FM-BCH-261029-C',
        recordedBy: 'Dimas Pratama',
        createdAt: new Date('2026-10-29T06:15:00Z')
      },
      {
        product: seededProducts[17],
        type: 'IN',
        quantity: 35,
        reason: 'Restock Kemasan Tetra-Pak Oat Barista',
        batchNumber: 'FM-BCH-261022-O',
        recordedBy: 'Nadia Safitri',
        createdAt: new Date('2026-10-22T08:00:00Z')
      }
    ];

    for (const mov of movementsData) {
      const existing = await StockMovement.findOne({
        where: {
          ProductId: mov.product.id,
          batchNumber: mov.batchNumber,
          reason: mov.reason
        },
        transaction
      });
      if (!existing) {
        await StockMovement.create(
          {
            ProductId: mov.product.id,
            type: mov.type,
            quantity: mov.quantity,
            previousStock: mov.previousStock !== undefined ? mov.previousStock : Math.max(0, mov.product.stock - mov.quantity),
            newStock: mov.newStock !== undefined ? mov.newStock : mov.product.stock,
            reason: mov.reason,
            batchNumber: mov.batchNumber,
            recordedBy: mov.recordedBy,
            createdAt: mov.createdAt
          },
          { transaction }
        );
      }
    }
    console.log('✅ 12 Stock Movements audit logs ready.');

    await transaction.commit();
    console.log('🎉 Comprehensive Fresh Meadow Dairy data seeding completed successfully!');
  } catch (error) {
    await transaction.rollback();
    console.error('❌ Seeder encountered error:', error);
    throw error;
  }
}

if (require.main === module) {
  seedData()
    .then(() => {
      console.log('Seeder process finished cleanly.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Fatal error during seeding:', err);
      process.exit(1);
    });
}

module.exports = seedData;
