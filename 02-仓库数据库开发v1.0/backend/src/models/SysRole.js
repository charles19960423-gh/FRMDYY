const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const SysRole = sequelize.define('SysRole', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  roleName: {
    type: DataTypes.STRING(50),
    allowNull: false,
    field: 'role_name'
  },
  roleCode: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    field: 'role_code'
  },
  description: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  permissions: {
    type: DataTypes.JSON,
    allowNull: true
  }
}, {
  tableName: 'sys_role'
});

module.exports = SysRole;