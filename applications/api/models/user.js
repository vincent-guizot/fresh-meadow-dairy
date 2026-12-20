'use strict';

const { Model } = require('sequelize');
const { encryptPwd } = require('../helpers/bcrypt');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      User.hasMany(models.Product, { foreignKey: 'userId', as: 'products' });
      if (models.Order) {
        User.hasMany(models.Order, { foreignKey: 'userId', as: 'orders' });
      }
      if (models.ActivityLog) {
        User.hasMany(models.ActivityLog, { foreignKey: 'actorId', as: 'activities' });
      }
    }
  }

  User.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      username: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
          notEmpty: { msg: 'Username is required' },
        },
      },
      name: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
          notEmpty: { msg: 'Email is required' },
          isEmail: { msg: 'Invalid email format' },
        },
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Password is required' },
        },
      },
      role: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'customer',
        validate: {
          isIn: {
            args: [['admin', 'staff', 'customer']],
            msg: 'Role must be admin, staff, or customer',
          },
        },
      },
      phoneNumber: {
        field: 'phone_number',
        type: DataTypes.STRING,
        allowNull: true,
      },
      address: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      avatar: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'active',
      },
      refreshTokenHash: {
        field: 'refresh_token_hash',
        type: DataTypes.STRING,
        allowNull: true,
      },
      lastLoginAt: {
        field: 'last_login_at',
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'User',
      tableName: 'users',
      underscored: true,
      hooks: {
        beforeCreate(user) {
          if (
            user.password &&
            !user.password.startsWith('$2b$') &&
            !user.password.startsWith('$2a$')
          ) {
            user.password = encryptPwd(user.password);
          }
          if (!user.name) {
            user.name = user.username;
          }
        },
        beforeUpdate(user) {
          if (
            user.changed('password') &&
            user.password &&
            !user.password.startsWith('$2b$') &&
            !user.password.startsWith('$2a$')
          ) {
            user.password = encryptPwd(user.password);
          }
        },
      },
    },
  );

  return User;
};
