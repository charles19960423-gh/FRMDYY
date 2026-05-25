const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MgrExchangeActivity = sequelize.define('MgrExchangeActivity', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  coverImages: {
    type: DataTypes.JSON,
    allowNull: true,
    field: 'cover_images'
  },
  activityTime: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'activity_time'
  },
  tags: {
    type: DataTypes.JSON,
    allowNull: true
  },
  concept: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  slogan: {
    type: DataTypes.STRING(200),
    allowNull: true
  },
  summary: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 0
  },
  creator: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  creatorId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'creator_id'
  },
  publisher: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  publisherId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'publisher_id'
  },
  publishTime: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'publish_time'
  }
}, {
  tableName: 'mgr_exchange_activity'
});

module.exports = MgrExchangeActivity;