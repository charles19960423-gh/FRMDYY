const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const SysLoginLog = sequelize.define('SysLoginLog', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'user_id'
  },
  username: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  nickname: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  ip: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  userAgent: {
    type: DataTypes.STRING(500),
    allowNull: true,
    field: 'user_agent'
  },
  status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 1,
    comment: '1-成功，0-失败'
  },
  errorMessage: {
    type: DataTypes.STRING(255),
    allowNull: true,
    field: 'error_message'
  }
}, {
  tableName: 'sys_login_log',
  updatedAt: false
});

module.exports = SysLoginLog;