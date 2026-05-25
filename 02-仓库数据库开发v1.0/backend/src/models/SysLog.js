const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const SysLog = sequelize.define('SysLog', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'user_id'
  },
  username: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  action: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  module: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  targetId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'target_id'
  },
  detail: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  ip: {
    type: DataTypes.STRING(50),
    allowNull: true
  }
}, {
  tableName: 'sys_log',
  updatedAt: false
});

module.exports = SysLog;