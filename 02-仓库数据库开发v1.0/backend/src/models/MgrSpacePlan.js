const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const MgrSpace = require('./MgrSpace');

const MgrSpacePlan = sequelize.define('MgrSpacePlan', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  planName: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'plan_name'
  },
  spaceId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'space_id'
  },
  category: {
    type: DataTypes.STRING(50),
    allowNull: false,
    defaultValue: 'fixed'
  },
  designTime: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'design_time'
  },
  layoutDesc: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'layout_desc'
  },
  softMatch: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'soft_match'
  },
  designIdea: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'design_idea'
  },
  images: {
    type: DataTypes.JSON,
    allowNull: true
  },
  isTop: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 0,
    field: 'is_top'
  },
  status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 1
  }
}, {
  tableName: 'mgr_space_plan'
});

MgrSpacePlan.belongsTo(MgrSpace, { foreignKey: 'spaceId', as: 'space' });

module.exports = MgrSpacePlan;