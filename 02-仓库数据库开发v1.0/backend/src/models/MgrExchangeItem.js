const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const MgrExchangeActivity = require('./MgrExchangeActivity');

const MgrExchangeItem = sequelize.define('MgrExchangeItem', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  activityId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'activity_id'
  },
  itemName: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'item_name'
  },
  images: {
    type: DataTypes.JSON,
    allowNull: true
  },
  story: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  highlight: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'mgr_exchange_item',
  updatedAt: false
});

MgrExchangeItem.belongsTo(MgrExchangeActivity, { foreignKey: 'activityId', as: 'activity' });

module.exports = MgrExchangeItem;