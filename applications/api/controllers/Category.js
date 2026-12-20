'use strict';

const { Category, Product, sequelize } = require('../models');
const { isUuid, sendSuccess, sendPaginated } = require('../common/contract/response');

class CategoryController {
  static async list(req, res, next) {
    try {
      const categories = await Category.findAll({
        attributes: {
          include: [
            [
              sequelize.literal(`(
                SELECT COUNT(*)::int
                FROM "products" AS "p"
                WHERE "p"."category_id" = "Category"."id"
              )`),
              'productsCount',
            ],
          ],
        },
        order: [['name', 'ASC']],
      });

      return sendPaginated(res, {
        req,
        message: 'Categories retrieved successfully',
        items: categories,
        page: 1,
        limit: Math.max(1, categories.length),
        total: categories.length,
      });
    } catch (err) {
      return next(err);
    }
  }

  static async getById(req, res, next) {
    try {
      const { id } = req.params;
      if (!isUuid(id)) {
        return next({ name: 'NotFound', status: 404, msg: 'Category not found' });
      }
      const category = await Category.findByPk(id, {
        include: [{ model: Product, as: 'products' }],
      });
      if (!category) {
        return next({ name: 'NotFound', status: 404, msg: 'Category not found' });
      }
      return sendSuccess(res, {
        req,
        message: 'Category retrieved successfully',
        data: category,
      });
    } catch (err) {
      return next(err);
    }
  }

  static async create(req, res, next) {
    try {
      const { name, slug, description, icon, image, status } = req.body;
      if (!name || !String(name).trim()) {
        return next({
          name: 'SequelizeValidationError',
          status: 400,
          msg: 'Category name is required',
        });
      }
      const generatedSlug =
        slug ||
        String(name)
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');

      const category = await Category.create({
        name: String(name).trim(),
        slug: generatedSlug,
        description: description || null,
        icon: icon || null,
        image: image || null,
        status: status ? String(status).toLowerCase() : 'active',
      });

      return sendSuccess(res, {
        req,
        statusCode: 201,
        message: 'Category created successfully',
        data: category,
      });
    } catch (err) {
      return next(err);
    }
  }

  static async update(req, res, next) {
    try {
      const { id } = req.params;
      if (!isUuid(id)) {
        return next({ name: 'NotFound', status: 404, msg: 'Category not found' });
      }
      const category = await Category.findByPk(id);
      if (!category) {
        return next({ name: 'NotFound', status: 404, msg: 'Category not found' });
      }

      const { name, slug, description, icon, image, status } = req.body;
      await category.update({
        name: name !== undefined ? name : category.name,
        slug: slug !== undefined ? slug : category.slug,
        description: description !== undefined ? description : category.description,
        icon: icon !== undefined ? icon : category.icon,
        image: image !== undefined ? image : category.image,
        status: status !== undefined ? String(status).toLowerCase() : category.status,
      });

      return sendSuccess(res, {
        req,
        message: 'Category updated successfully',
        data: category,
      });
    } catch (err) {
      return next(err);
    }
  }

  static async delete(req, res, next) {
    try {
      const { id } = req.params;
      if (!isUuid(id)) {
        return next({ name: 'NotFound', status: 404, msg: 'Category not found' });
      }
      const category = await Category.findByPk(id);
      if (!category) {
        return next({ name: 'NotFound', status: 404, msg: 'Category not found' });
      }
      await category.destroy();
      return sendSuccess(res, {
        req,
        statusCode: 200,
        message: 'Category deleted successfully',
        data: null,
      });
    } catch (err) {
      return next(err);
    }
  }
}

module.exports = CategoryController;
