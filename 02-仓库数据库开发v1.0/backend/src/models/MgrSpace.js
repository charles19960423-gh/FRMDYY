const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MgrSpace = sequelize.define('MgrSpace', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  spaceName: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'space_name'
  },
  location: {
    type: DataTypes.STRING(200),
    allowNull: true
  },
  area: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  images: {
    type: DataTypes.JSON,
    allowNull: true
  },
  applicableScene: {
    type: DataTypes.STRING(100),
    allowNull: true,
    field: 'applicable_scene'
  },
  usage: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  rules: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  forbidden: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  leaderId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'leader_id'
  },
  remark: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 1
  }
}, {
  tableName: 'mgr_space'
});

module.exports = MgrSpace;