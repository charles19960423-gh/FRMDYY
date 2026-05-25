const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const MgrExchangeActivity = require('./MgrExchangeActivity');

const MgrExchangeMaterial = sequelize.define('MgrExchangeMaterial', {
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
  materialType: {
    type: DataTypes.STRING(50),
    allowNull: false,
    field: 'material_type'
  },
  url: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  description: {
    type: DataTypes.STRING(200),
    allowNull: true
  }
}, {
  tableName: 'mgr_exchange_material',
  updatedAt: false
});

MgrExchangeMaterial.belongsTo(MgrExchangeActivity, { foreignKey: 'activityId', as: 'activity' });

module.exports = MgrExchangeMaterial;