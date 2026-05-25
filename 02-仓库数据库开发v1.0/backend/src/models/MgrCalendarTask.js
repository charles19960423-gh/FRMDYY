const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const MgrSpace = require('./MgrSpace');
const SysUser = require('./SysUser');

const MgrCalendarTask = sequelize.define('MgrCalendarTask', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  taskType: {
    type: DataTypes.STRING(50),
    allowNull: false,
    field: 'task_type'
  },
  spaceId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'space_id'
  },
  executorId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'executor_id'
  },
  taskDate: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'task_date'
  },
  taskTime: {
    type: DataTypes.TIME,
    allowNull: true,
    field: 'task_time'
  },
  recurrence: {
    type: DataTypes.STRING(50),
    allowNull: false,
    defaultValue: 'none'
  },
  requirement: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  remark: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  groupId: {
    type: DataTypes.STRING(100),
    allowNull: true,
    field: 'group_id'
  },
  status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 0
  }
}, {
  tableName: 'mgr_calendar_task'
});

MgrCalendarTask.belongsTo(MgrSpace, { foreignKey: 'spaceId', as: 'space' });
MgrCalendarTask.belongsTo(SysUser, { foreignKey: 'executorId', as: 'executor' });

module.exports = MgrCalendarTask;