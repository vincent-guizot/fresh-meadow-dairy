'use strict';

const models = require('../models');
const { Order, OrderItem, Product, User, sequelize } = models;
const { Op } = require('sequelize');
const {
  isUuid,
  sendSuccess,
  sendPaginated,
  recordActivity,
} = require('../common/contract/response');

function parseTimeline(raw) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function formatOrder(orderInstance) {
  const plain = typeof orderInstance.get === 'function' ? orderInstance.get({ plain: true }) : orderInstance;
  const parsedTimeline = parseTimeline(plain.timeline);
  const itemsSummary =
    Array.isArray(plain.items) && plain.items.length > 0
      ? plain.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')
      : 'Custom Dairy Pack';

  return {
    ...plain,
    id: plain.id,
    orderId: plain.orderNumber || plain.id,
    orderNumber: plain.orderNumber,
    customer: plain.customerName,
    orderDate: plain.createdAt
      ? new Date(plain.createdAt).toLocaleString('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : '',
    itemsSummary,
    timeline: parsedTimeline,
  };
}

class OrderController {
  static async list(req, res, next) {
    try {
      const { status, paymentStatus, search } = req.query;
      const where = {};

      if (status && status !== 'All Orders' && status !== 'All') {
        where.status = status;
      }
      if (paymentStatus && paymentStatus !== 'All') {
        where.paymentStatus = paymentStatus;
      }
      if (search) {
        where[Op.or] = [
          { orderNumber: { [Op.iLike]: `%${search}%` } },
          { customerName: { [Op.iLike]: `%${search}%` } },
          { customerEmail: { [Op.iLike]: `%${search}%` } },
        ];
      }

      const orders = await Order.findAll({
        where,
        include: [
          { model: OrderItem, as: 'items' },
          {
            model: User,
            as: 'user',
            required: false,
            attributes: ['id', 'username', 'email', 'name', 'phoneNumber', 'role'],
          },
        ],
        order: [['created_at', 'DESC']],
      });

      const formatted = orders.map(formatOrder);
      return sendPaginated(res, {
        req,
        message: 'Orders retrieved successfully',
        items: formatted,
        page: 1,
        limit: Math.max(1, formatted.length),
        total: formatted.length,
      });
    } catch (err) {
      return next(err);
    }
  }

  static async getById(req, res, next) {
    try {
      const { id } = req.params;
      const where = isUuid(id) ? { id } : { orderNumber: id };

      const order = await Order.findOne({
        where,
        include: [
          { model: OrderItem, as: 'items' },
          {
            model: User,
            as: 'user',
            required: false,
            attributes: ['id', 'username', 'email', 'name', 'phoneNumber', 'role'],
          },
        ],
      });

      if (!order) {
        return next({ name: 'NotFound', status: 404, msg: 'Order not found' });
      }

      return sendSuccess(res, {
        req,
        message: 'Order retrieved successfully',
        data: formatOrder(order),
      });
    } catch (err) {
      return next(err);
    }
  }

  static async create(req, res, next) {
    const t = await sequelize.transaction();
    try {
      const {
        items = [],
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        deliverySlot = 'morning',
        isColdPacking = true,
        notes = '',
        paymentMethod = 'QRIS',
        subtotal = 0,
        shippingFee = 0,
        total = 0,
        totalPrice = 0,
        userId,
        UserId,
        customer,
      } = req.body;

      const finalCustomerName = customerName || customer?.name || 'Fresh Meadow Customer';
      const finalCustomerEmail = customerEmail || customer?.email || null;
      const finalCustomerPhone = customerPhone || customer?.phone || null;
      const finalShippingAddress = shippingAddress || customer?.address || 'Address not specified';
      const finalTotal =
        Number(total) || Number(totalPrice) || Number(subtotal) + Number(shippingFee);
      const rawUserId = userId || UserId || customer?.userId || req.user?.id || null;
      const finalUserId = isUuid(rawUserId) ? rawUserId : null;

      const orderNumber = `FMD-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 89)}`;
      const nowFormatted = new Date().toLocaleString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      const initialTimeline = [
        {
          title: 'Order Placed',
          time: `${nowFormatted} WIB`,
          note: 'Awaiting cold-chain dispatch confirmation',
        },
        {
          title: 'Payment Received',
          time: `${nowFormatted} WIB`,
          note: `Payment method: ${paymentMethod}`,
        },
      ];

      const order = await Order.create(
        {
          orderNumber,
          userId: finalUserId,
          customerName: finalCustomerName,
          customerEmail: finalCustomerEmail,
          customerPhone: finalCustomerPhone,
          shippingAddress:
            typeof finalShippingAddress === 'object'
              ? JSON.stringify(finalShippingAddress)
              : finalShippingAddress,
          deliverySlot,
          isColdPacking: Boolean(isColdPacking),
          notes,
          status: 'Pending',
          paymentStatus: 'Paid',
          paymentMethod,
          subtotal: Number(subtotal) || 0,
          shippingFee: Number(shippingFee) || 0,
          total: Number(finalTotal) || 0,
          timeline: initialTimeline,
        },
        { transaction: t },
      );

      if (Array.isArray(items) && items.length > 0) {
        for (const it of items) {
          const itemPrice = Number(it.price) || 0;
          const itemQty = Number(it.quantity) || 1;
          const candidateProdId = it.productId || it.ProductId || it.id || null;
          const validProdId = isUuid(candidateProdId) ? candidateProdId : null;

          await OrderItem.create(
            {
              orderId: order.id,
              productId: validProdId,
              name: it.name || 'Dairy Product',
              price: itemPrice,
              quantity: itemQty,
              total: itemPrice * itemQty,
              image: it.image || '/assets/prod-milk.png',
            },
            { transaction: t },
          );

          if (validProdId) {
            const prod = await Product.findByPk(validProdId, { transaction: t });
            if (prod && prod.stock >= itemQty) {
              await prod.update({ stock: prod.stock - itemQty }, { transaction: t });
            }
          }
        }
      }

      await t.commit();

      await recordActivity(models, {
        actorId: finalUserId,
        actorEmail: finalCustomerEmail,
        action: 'ORDER_CREATE',
        resource: 'orders',
        method: req.method,
        path: req.originalUrl,
        statusCode: 201,
        requestId: req.requestId,
        metadata: { orderNumber: order.orderNumber, total: order.total },
      });

      const createdWithItems = await Order.findByPk(order.id, {
        include: [{ model: OrderItem, as: 'items' }],
      });

      return sendSuccess(res, {
        req,
        statusCode: 201,
        message: 'Order created successfully',
        data: formatOrder(createdWithItems),
      });
    } catch (err) {
      await t.rollback();
      return next(err);
    }
  }

  static async updateStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status, note } = req.body;
      const where = isUuid(id) ? { id } : { orderNumber: id };
      const order = await Order.findOne({
        where,
        include: [{ model: OrderItem, as: 'items' }],
      });

      if (!order) {
        return next({ name: 'NotFound', status: 404, msg: 'Order not found' });
      }

      const timeline = [...parseTimeline(order.timeline)];
      const nowFormatted = new Date().toLocaleString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      timeline.push({
        title: `Status: ${status}`,
        time: `${nowFormatted} WIB`,
        note: note || `Order status updated to ${status}`,
      });

      await order.update({
        status,
        timeline,
      });

      return sendSuccess(res, {
        req,
        message: `Order status updated to ${status}`,
        data: formatOrder(order),
      });
    } catch (err) {
      return next(err);
    }
  }

  static async approve(req, res, next) {
    try {
      const { id } = req.params;
      const where = isUuid(id) ? { id } : { orderNumber: id };
      const order = await Order.findOne({
        where,
        include: [{ model: OrderItem, as: 'items' }],
      });

      if (!order) {
        return next({ name: 'NotFound', status: 404, msg: 'Order not found' });
      }

      const timeline = [...parseTimeline(order.timeline)];
      const nowFormatted = new Date().toLocaleString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      timeline.push({
        title: 'Order Approved by Admin',
        time: `${nowFormatted} WIB`,
        note: 'Order verified and forwarded to cold-packing dispatch.',
      });

      await order.update({
        status: 'Confirmed',
        timeline,
      });

      return sendSuccess(res, {
        req,
        message: 'Order approved successfully',
        data: formatOrder(order),
      });
    } catch (err) {
      return next(err);
    }
  }

  static async delete(req, res, next) {
    try {
      const { id } = req.params;
      const where = isUuid(id) ? { id } : { orderNumber: id };
      const order = await Order.findOne({ where });

      if (!order) {
        return next({ name: 'NotFound', status: 404, msg: 'Order not found' });
      }

      await order.destroy();
      return sendSuccess(res, {
        req,
        statusCode: 200,
        message: 'Order deleted successfully',
        data: null,
      });
    } catch (err) {
      return next(err);
    }
  }
}

module.exports = OrderController;
