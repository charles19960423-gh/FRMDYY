const { success, error } = require('../../utils/response');
const { MgrCalendarTask, SysLog } = require('../../models');
const { Op } = require('sequelize');
const ExcelJS = require('exceljs');
const fs = require('fs');

const getTasksByMonth = async (req, res) => {
  try {
    const { year, month } = req.query;
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate = new Date(year, month, 0).toISOString().split('T')[0];

    const tasks = await MgrCalendarTask.findAll({
      where: {
        taskDate: {
          [Op.between]: [startDate, endDate]
        }
      },
      order: [['taskDate', 'ASC'], ['taskTime', 'ASC']]
    });

    // 格式化输出以匹配前端字段
    const formattedTasks = tasks.map(task => ({
      id: task.id,
      title: task.title,
      date: task.taskDate,
      time: task.taskTime ? task.taskTime.substring(0, 5) : '',
      taskType: task.taskType,
      assignee: task.assignee, // 假设数据库中直接存名字或通过关联获取
      description: task.requirement || task.remark,
      recurrence: task.recurrence,
      groupId: task.groupId,
      completed: task.status
    }));

    return res.json(success(formattedTasks, '获取成功'));
  } catch (err) {
    console.error('Get tasks error:', err);
    return res.status(500).json(error('获取任务列表失败', 500));
  }
};

const getTaskById = async (req, res) => {
  try {
    const task = await MgrCalendarTask.findByPk(req.params.id);
    if (!task) {
      return res.status(404).json(error('任务不存在', 404));
    }
    return res.json(success(task, '获取成功'));
  } catch (err) {
    console.error('Get task error:', err);
    return res.status(500).json(error('获取任务信息失败', 500));
  }
};

const createTask = async (req, res) => {
  try {
    const { date, time, title, description, taskType, spaceId, assignee, recurrence, recurrenceScope } = req.body;

    const tasks = [];
    let currentDate = new Date(date);
    const recType = recurrence || 'none';
    const scope = recurrenceScope || 'single';

    // 生成组ID
    const groupId = recType !== 'none' ? `group_${Date.now()}_${Math.random().toString(36).substr(2, 5)}` : null;

    let count = 1;
    if (recType === 'weekly') {
      if (scope === 'year') {
        count = 52;
      } else if (scope === 'month') {
        count = 4;
      } else {
        count = 1;
      }
    } else if (recType === 'monthly') {
      if (scope === 'year') {
        count = 12;
      } else {
        count = 1;
      }
    }

    for (let i = 0; i < count; i++) {
      tasks.push({
        taskDate: currentDate.toISOString().split('T')[0],
        taskTime: time || null,
        title,
        requirement: description,
        taskType: taskType || 'normal',
        spaceId,
        assignee,
        recurrence: recType,
        groupId: groupId,
        status: 0
      });

      if (recType === 'weekly') {
        currentDate.setDate(currentDate.getDate() + 7);
      } else if (recType === 'monthly') {
        currentDate.setMonth(currentDate.getMonth() + 1);
      }
    }

    const createdTasks = await MgrCalendarTask.bulkCreate(tasks);

    return res.json(success(createdTasks, '创建成功'));
  } catch (err) {
    console.error('Create task error:', err);
    return res.status(500).json(error('创建任务失败', 500));
  }
};

const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { updateFollowing, ...updateData } = req.body;
    
    const task = await MgrCalendarTask.findByPk(id);
    if (!task) {
      return res.status(404).json(error('任务不存在', 404));
    }

    if (updateFollowing && task.groupId) {
      // 关联修改逻辑
      await MgrCalendarTask.update({
        title: updateData.title,
        taskTime: updateData.time,
        taskType: updateData.taskType,
        assignee: updateData.assignee,
        requirement: updateData.description
      }, {
        where: {
          groupId: task.groupId,
          taskDate: { [Op.gte]: task.taskDate }
        }
      });
      return res.json(success(null, '关联修改成功'));
    } else {
      // 仅修改当前
      await task.update({
        title: updateData.title,
        taskDate: updateData.date,
        taskTime: updateData.time,
        taskType: updateData.taskType,
        assignee: updateData.assignee,
        requirement: updateData.description,
        recurrence: updateData.recurrence
      });
      return res.json(success(task, '更新成功'));
    }
  } catch (err) {
    console.error('Update task error:', err);
    return res.status(500).json(error('更新任务失败', 500));
  }
};

const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const ids = id.split(',').map(i => parseInt(i));
    await MgrCalendarTask.destroy({
      where: { id: ids }
    });
    return res.json(success(null, '删除成功'));
  } catch (err) {
    console.error('Delete task error:', err);
    return res.status(500).json(error('删除任务失败', 500));
  }
};

const toggleComplete = async (req, res) => {
  try {
    const task = await MgrCalendarTask.findByPk(req.params.id);
    if (!task) {
      return res.status(404).json(error('任务不存在', 404));
    }
    const newStatus = task.status === 1 ? 0 : 1;
    await task.update({ status: newStatus });
    return res.json(success({ completed: newStatus }, '操作成功'));
  } catch (err) {
    console.error('Toggle complete error:', err);
    return res.status(500).json(error('操作失败', 500));
  }
};

const clearAllYearTasks = async (req, res) => {
  try {
    const { year } = req.query;
    if (!year) {
      return res.status(400).json(error('请提供年份', 400));
    }
    const count = await MgrCalendarTask.destroy({
      where: {
        taskDate: {
          [Op.between]: [`${year}-01-01`, `${year}-12-31`]
        }
      }
    });
    return res.json(success({ deletedCount: count }, `成功清除 ${year} 年共 ${count} 条任务`));
  } catch (err) {
    console.error('Clear tasks error:', err);
    return res.status(500).json(error('清除失败', 500));
  }
};

const batchImportTasks = async (req, res) => {
  // 简化的导入逻辑...
  return res.json(success(null, '导入功能正在完善中'));
};

module.exports = {
  getTasksByMonth,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  toggleComplete,
  clearAllYearTasks,
  batchImportTasks
};
