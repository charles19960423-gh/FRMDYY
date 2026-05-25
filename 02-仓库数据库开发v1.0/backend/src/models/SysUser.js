const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const SysRole = require('./SysRole');

const SysUser = sequelize.define('SysUser', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  username: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  nickname: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  roleId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'role_id'
  },
  status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 1
  },
  lastLoginTime: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'last_login_time'
  },
  lastLoginIp: {
    type: DataTypes.STRING(50),
    allowNull: true,
    field: 'last_login_ip'
  }
}, {
  tableName: 'sys_user'
});

SysUser.belongsTo(SysRole, { foreignKey: 'roleId', as: 'role' });

module.exports = SysUser;