'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class ActivityLog extends Model {
    static associate(models) {
      if (models.User) {
        ActivityLog.belongsTo(models.User, { foreignKey: 'actorId', as: 'actor' });
      }
    }
  }

  ActivityLog.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      actorId: {
        field: 'actor_id',
        type: DataTypes.UUID,
        allowNull: true,
      },
      actorEmail: {
        field: 'actor_email',
        type: DataTypes.STRING,
        allowNull: true,
      },
      action: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      resource: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      method: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      path: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      statusCode: {
        field: 'status_code',
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      requestId: {
        field: 'request_id',
        type: DataTypes.STRING,
        allowNull: true,
      },
      metadata: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'ActivityLog',
      tableName: 'activity_logs',
      underscored: true,
      updatedAt: false,
      createdAt: 'created_at',
    },
  );

  return ActivityLog;
};
