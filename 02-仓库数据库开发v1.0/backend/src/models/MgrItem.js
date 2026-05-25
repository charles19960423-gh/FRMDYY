const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const MgrSpace = require('./MgrSpace');
const SysUser = require('./SysUser');

const MgrItem = sequelize.define('MgrItem', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  itemName: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'item_name'
  },
  itemCode: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    field: 'item_code'
  },
  category: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  spec: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  purchaseDate: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'purchase_date'
  },
  spaceId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'space_id'
  },
  keeperId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'keeper_id'
  },
  status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 1
  },
  images: {
    type: DataTypes.JSON,
    allowNull: true
  },
  remark: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'mgr_item'
});

MgrItem.belongsTo(MgrSpace, { foreignKey: 'spaceId', as: 'space' });
MgrItem.belongsTo(SysUser, { foreignKey: 'keeperId', as: 'keeper' });

module.exports = MgrItem;