'use strict';

const { Product, User, Category } = require('../models');
const { uploadToCloudinaryOrLocal } = require('../helpers/uploadImage');
const { Op } = require('sequelize');
const { isUuid, sendSuccess, sendPaginated } = require('../common/contract/response');

class ProductController {
  static get defaultAssociations() {
    return [
      {
        model: User,
        as: 'creator',
        required: false,
        attributes: ['id', 'username', 'name', 'email'],
      },
      {
        model: Category,
        as: 'categoryDetail',
        required: false,
        attributes: ['id', 'name', 'slug', 'icon'],
      },
    ];
  }

  static async getProduct(req, res, next) {
    try {
      const { category, search } = req.query;
      const andConditions = [];

      if (category && category !== 'all') {
        andConditions.push({ category: { [Op.iLike]: `%${category}%` } });
      }

      if (search) {
        andConditions.push({
          [Op.or]: [
            { name: { [Op.iLike]: `%${search}%` } },
            { info: { [Op.iLike]: `%${search}%` } },
          ],
        });
      }

      const where = andConditions.length > 0 ? { [Op.and]: andConditions } : {};
      const hasPagination = req.query.page !== undefined || req.query.limit !== undefined;
      const page = Math.max(1, parseInt(req.query.page, 10) || 1);
      const limit = hasPagination
        ? Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 50))
        : 200;
      const offset = (page - 1) * limit;

      const { rows, count } = await Product.findAndCountAll({
        where,
        order: [['created_at', 'ASC']],
        include: ProductController.defaultAssociations,
        limit,
        offset,
      });

      return sendPaginated(res, {
        req,
        message: 'Products retrieved successfully',
        items: rows,
        page,
        limit: hasPagination ? limit : Math.max(1, rows.length),
        total: count,
      });
    } catch (err) {
      return next(err);
    }
  }

  static async getProductById(req, res, next) {
    try {
      const { id } = req.params;
      if (!isUuid(id)) {
        return next({ name: 'NotFound', status: 404, msg: 'Product not found' });
      }
      const product = await Product.findByPk(id, {
        include: ProductController.defaultAssociations,
      });

      if (!product) {
        return next({ name: 'NotFound', status: 404, msg: 'Product not found' });
      }

      return sendSuccess(res, {
        req,
        message: 'Product retrieved successfully',
        data: product,
      });
    } catch (err) {
      return next(err);
    }
  }

  static async addProduct(req, res, next) {
    try {
      const {
        name,
        info,
        description,
        category,
        categoryId,
        CategoryId,
        price,
        regularPrice,
        stock,
        volume,
        expiredDate,
        storageTemp,
      } = req.body;

      const userId = req.userData && req.userData.id;

      let imageUrl = req.body.image || req.body.coverImage || '';
      if (req.file) {
        imageUrl = await uploadToCloudinaryOrLocal(req.file, req);
      }

      if (!imageUrl) {
        return next({
          name: 'SequelizeValidationError',
          status: 400,
          msg: 'Product image is required (upload a file or provide an image URL)',
        });
      }

      const rawCatId = categoryId || CategoryId || null;
      let resolvedCategoryId = isUuid(rawCatId) ? rawCatId : null;
      if (!resolvedCategoryId && category) {
        const found = await Category.findOne({
          where: {
            [Op.or]: [
              { name: { [Op.iLike]: category } },
              { slug: { [Op.iLike]: String(category).toLowerCase() } },
            ],
          },
        });
        if (found) resolvedCategoryId = found.id;
      }

      const finalPrice = price !== undefined ? Number(price) : Number(regularPrice);
      const finalInfo = info || description || '';

      const product = await Product.create({
        name,
        info: finalInfo,
        category: category || 'Milk',
        categoryId: resolvedCategoryId,
        image: imageUrl,
        price: finalPrice,
        stock: Number(stock ?? 0),
        volume: volume || '1 Liter',
        expiredDate: expiredDate || null,
        storageTemp: storageTemp || 'Chilled (2°C - 4°C)',
        userId: isUuid(userId) ? userId : null,
      });

      const result = await Product.findByPk(product.id, {
        include: ProductController.defaultAssociations,
      });

      return sendSuccess(res, {
        req,
        statusCode: 201,
        message: 'Product created successfully',
        data: result,
      });
    } catch (err) {
      return next(err);
    }
  }

  static async updateProduct(req, res, next) {
    try {
      const { id } = req.params;
      if (!isUuid(id)) {
        return next({ name: 'NotFound', status: 404, msg: 'Product not found' });
      }

      const {
        name,
        info,
        description,
        category,
        categoryId,
        CategoryId,
        price,
        regularPrice,
        stock,
        volume,
        expiredDate,
        storageTemp,
      } = req.body;

      const currentProduct = req.product || (await Product.findByPk(id));
      if (!currentProduct) {
        return next({ name: 'NotFound', status: 404, msg: 'Product not found' });
      }

      let imageUrl = currentProduct.image;
      if (req.file) {
        imageUrl = await uploadToCloudinaryOrLocal(req.file, req);
      } else if (req.body.image || req.body.coverImage) {
        imageUrl = req.body.image || req.body.coverImage;
      }

      const rawCatId = categoryId !== undefined ? categoryId : CategoryId;
      let resolvedCategoryId =
        rawCatId !== undefined ? (isUuid(rawCatId) ? rawCatId : null) : currentProduct.categoryId;

      if (!resolvedCategoryId && category) {
        const found = await Category.findOne({
          where: {
            [Op.or]: [
              { name: { [Op.iLike]: category } },
              { slug: { [Op.iLike]: String(category).toLowerCase() } },
            ],
          },
        });
        if (found) resolvedCategoryId = found.id;
      }

      const nextPrice =
        price !== undefined
          ? Number(price)
          : regularPrice !== undefined
            ? Number(regularPrice)
            : currentProduct.price;

      await currentProduct.update({
        name: name ?? currentProduct.name,
        info: info ?? description ?? currentProduct.info,
        category: category ?? currentProduct.category,
        categoryId: resolvedCategoryId,
        image: imageUrl,
        price: nextPrice,
        stock: stock !== undefined ? Number(stock) : currentProduct.stock,
        volume: volume ?? currentProduct.volume,
        expiredDate: expiredDate !== undefined ? expiredDate : currentProduct.expiredDate,
        storageTemp: storageTemp ?? currentProduct.storageTemp,
      });

      const updatedProduct = await Product.findByPk(id, {
        include: ProductController.defaultAssociations,
      });

      return sendSuccess(res, {
        req,
        message: 'Product updated successfully',
        data: updatedProduct,
      });
    } catch (err) {
      return next(err);
    }
  }

  static async deleteProduct(req, res, next) {
    try {
      const { id } = req.params;
      if (!isUuid(id)) {
        return next({ name: 'NotFound', status: 404, msg: 'Product not found' });
      }
      const deletedCount = await Product.destroy({ where: { id } });
      if (deletedCount === 0) {
        return next({ name: 'NotFound', status: 404, msg: 'Product not found' });
      }

      return sendSuccess(res, {
        req,
        statusCode: 200,
        message: 'Product deleted successfully',
        data: null,
      });
    } catch (err) {
      return next(err);
    }
  }
}

module.exports = ProductController;
