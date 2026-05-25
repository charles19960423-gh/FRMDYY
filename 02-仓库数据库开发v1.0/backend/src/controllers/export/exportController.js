const { success, error } = require('../../utils/response');
const { MgrItem, MgrExchangeActivity, MgrExchangeItem, MgrSpacePlan, SysLog, MgrCalendarTask, MgrSpace } = require('../../models');
const { Op } = require('sequelize');
const ExcelJS = require('exceljs');
const axios = require('axios');
const path = require('path');
const fs = require('fs');

const insertImageToCell = async (worksheet, rowNum, colNum, imageUrl, width = 100, height = 100) => {
  try {
    let imageBuffer;
    
    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
      const response = await axios.get(imageUrl, { responseType: 'arraybuffer' });
      imageBuffer = Buffer.from(response.data, 'binary');
    } else {
      const localPath = path.join(__dirname, '../../..', imageUrl);
      if (fs.existsSync(localPath)) {
        imageBuffer = fs.readFileSync(localPath);
      } else {
        return;
      }
    }

    const imageId = worksheet.workbook.addImage({
      buffer: imageBuffer,
      extension: imageUrl.split('.').pop() || 'png'
    });

    worksheet.addImage(imageId, {
      tl: { col: colNum - 1, row: rowNum - 1 },
      ext: { width: width, height: height }
    });

    worksheet.getRow(rowNum).height = height + 10;
    worksheet.getColumn(colNum).width = width / 7;
    
  } catch (err) {
    console.error('Insert image error:', err);
  }
};

const exportItems = async (req, res) => {
  try {
    const items = await MgrItem.findAll({
      include: [{
        model: MgrSpace,
        as: 'space',
        attributes: ['spaceName']
      }],
      order: [['create_time', 'DESC']]
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('物品台账');

    worksheet.columns = [
      { header: '物品编号', key: 'itemCode', width: 15 },
      { header: '物品名称', key: 'itemName', width: 25 },
      { header: '物品图片', key: 'images', width: 15 },
      { header: '物品类别', key: 'category', width: 15 },
      { header: '规格型号', key: 'spec', width: 20 },
      { header: '数量', key: 'quantity', width: 10 },
      { header: '存放位置', key: 'location', width: 20 },
      { header: '状态', key: 'status', width: 10 }
    ];

    let rowNum = 2;
    for (const item of items) {
      worksheet.addRow({
        itemCode: item.itemCode,
        itemName: item.itemName,
        category: item.category,
        spec: item.spec,
        quantity: item.quantity || 1,
        location: item.space?.spaceName || item.location || '',
        status: item.status === 1 ? '在用' : '闲置'
      });

      const images = typeof item.images === 'string' ? JSON.parse(item.images) : item.images;
      if (images && Array.isArray(images) && images.length > 0) {
        await insertImageToCell(worksheet, rowNum, 3, images[0], 100, 100);
      }
      rowNum++;
    }

    worksheet.getRow(1).font = { bold: true };
    worksheet.autoFilter = 'A1:H1';

    const filename = `物品台账_${new Date().toISOString().split('T')[0]}.xlsx`;
    
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(filename)}"; filename*=UTF-8''${encodeURIComponent(filename)}`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error('Export items error:', err);
    return res.status(500).json(error('导出失败', 500));
  }
};

const exportSpaces = async (req, res) => {
  try {
    const spaces = await MgrSpace.findAll({
      order: [['create_time', 'DESC']]
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('空间列表');

    worksheet.columns = [
      { header: '空间名称', key: 'spaceName', width: 25 },
      { header: '位置', key: 'location', width: 30 },
      { header: '面积', key: 'area', width: 10 },
      { header: '适用场景', key: 'applicableScene', width: 20 },
      { header: '空间用途', key: 'usage', width: 30 },
      { header: '状态', key: 'status', width: 10 }
    ];

    spaces.forEach(space => {
      worksheet.addRow({
        spaceName: space.spaceName,
        location: space.location,
        area: space.area,
        applicableScene: space.applicableScene,
        usage: space.usage,
        status: space.status === 1 ? '显示' : '隐藏'
      });
    });

    worksheet.getRow(1).font = { bold: true };
    worksheet.autoFilter = 'A1:F1';

    const filename = `空间列表_${new Date().toISOString().split('T')[0]}.xlsx`;
    
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(filename)}"; filename*=UTF-8''${encodeURIComponent(filename)}`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error('Export spaces error:', err);
    return res.status(500).json(error('导出失败', 500));
  }
};

const exportActivities = async (req, res) => {
  try {
    const activities = await MgrExchangeActivity.findAll({
      order: [['create_time', 'DESC']]
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('旧物活动记录');

    worksheet.columns = [
      { header: '活动标题', key: 'title', width: 30 },
      { header: '活动口号', key: 'slogan', width: 25 },
      { header: '活动时间', key: 'activityTime', width: 20 },
      { header: '活动标签', key: 'tags', width: 25 },
      { header: '活动状态', key: 'status', width: 10 }
    ];

    activities.forEach(activity => {
      worksheet.addRow({
        title: activity.title,
        slogan: activity.slogan,
        activityTime: activity.activityTime,
        tags: activity.tags,
        status: activity.status === 1 ? '已发布' : '未发布'
      });
    });

    worksheet.getRow(1).font = { bold: true };
    worksheet.autoFilter = 'A1:E1';

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=旧物活动记录_${new Date().toISOString().split('T')[0]}.xlsx`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error('Export activities error:', err);
    return res.status(500).json(error('导出失败', 500));
  }
};

const exportExchangeItems = async (req, res) => {
  try {
    const { activityId } = req.params;
    const items = await MgrExchangeItem.findAll({
      where: { activityId },
      order: [['create_time', 'DESC']]
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('旧物清单');

    worksheet.columns = [
      { header: '物品名称', key: 'itemName', width: 25 },
      { header: '物品故事', key: 'story', width: 40 },
      { header: '是否重点', key: 'highlight', width: 10 }
    ];

    items.forEach(item => {
      worksheet.addRow({
        itemName: item.itemName,
        story: item.story,
        highlight: item.highlight ? '是' : '否'
      });
    });

    worksheet.getRow(1).font = { bold: true };
    worksheet.autoFilter = 'A1:C1';

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=旧物清单_${new Date().toISOString().split('T')[0]}.xlsx`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error('Export exchange items error:', err);
    return res.status(500).json(error('导出失败', 500));
  }
};

const exportPlans = async (req, res) => {
  try {
    const plans = await MgrSpacePlan.findAll({
      order: [['create_time', 'DESC']]
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('空间方案记录');

    worksheet.columns = [
      { header: '方案名称', key: 'planName', width: 30 },
      { header: '方案类型', key: 'category', width: 12 },
      { header: '设计时间', key: 'designTime', width: 15 },
      { header: '是否置顶', key: 'isTop', width: 10 },
      { header: '状态', key: 'status', width: 10 },
      { header: '方案图片', key: 'images', width: 20 }
    ];

    let rowNum = 2;
    for (const plan of plans) {
      worksheet.addRow({
        planName: plan.planName,
        category: plan.category === 'fixed' ? '固定方案' : '临时方案',
        designTime: plan.designTime,
        isTop: plan.isTop === 1 ? '是' : '否',
        status: plan.status === 1 ? '已发布' : '未发布'
      });

      const images = typeof plan.images === 'string' ? JSON.parse(plan.images) : plan.images;
      if (images && Array.isArray(images) && images.length > 0) {
        await insertImageToCell(worksheet, rowNum, 6, images[0], 120, 100);
      }
      rowNum++;
    }

    worksheet.getRow(1).font = { bold: true };
    worksheet.autoFilter = 'A1:F1';

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=空间方案记录_${new Date().toISOString().split('T')[0]}.xlsx`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error('Export plans error:', err);
    return res.status(500).json(error('导出失败', 500));
  }
};

const exportLogs = async (req, res) => {
  try {
    const { startTime, endTime } = req.query;
    const where = {};
    if (startTime) where.create_time = { [Op.gte]: startTime };
    if (endTime) where.create_time = { ...where.create_time, [Op.lte]: endTime };

    const logs = await SysLog.findAll({
      where,
      order: [['create_time', 'DESC']],
      limit: 10000
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('操作日志');

    worksheet.columns = [
      { header: '操作人', key: 'username', width: 15 },
      { header: '操作类型', key: 'action', width: 12 },
      { header: '操作模块', key: 'module', width: 20 },
      { header: '操作详情', key: 'detail', width: 40 },
      { header: '操作时间', key: 'create_time', width: 20 }
    ];

    logs.forEach(log => {
      worksheet.addRow({
        username: log.username,
        action: getActionText(log.action),
        module: getModuleText(log.module),
        detail: log.detail,
        create_time: log.create_time
      });
    });

    worksheet.getRow(1).font = { bold: true };
    worksheet.autoFilter = 'A1:E1';

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=操作日志_${new Date().toISOString().split('T')[0]}.xlsx`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error('Export logs error:', err);
    return res.status(500).json(error('导出失败', 500));
  }
};

const getActionText = (action) => {
  const map = {
    'create': '新增',
    'update': '修改',
    'delete': '删除',
    'upload': '上传',
    'login': '登录'
  };
  return map[action] || action;
};

const getModuleText = (module) => {
  const map = {
    'sys_user': '用户管理',
    'sys_role': '角色管理',
    'mgr_space': '空间管理',
    'mgr_item': '物品管理',
    'exchange_activity': '旧物活动',
    'exchange_item': '旧物清单',
    'space_plan': '空间方案',
    'calendar_task': '日历任务',
    'sys_log': '系统日志'
  };
  return map[module] || module;
};

const getTaskTypeText = (type) => {
  const map = { normal: '常规任务', maintenance: '维护任务', event: '活动任务', urgent: '紧急任务' };
  return map[type] || type;
};

const getRecurrenceText = (type) => {
  const map = { none: '不重复', weekly: '每周', monthly: '每月' };
  return map[type] || type;
};

const exportTasks = async (req, res) => {
  try {
    const { year, month } = req.query;
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate = new Date(year, month, 0).toISOString().split('T')[0];

    const tasks = await MgrCalendarTask.findAll({
      where: { date: { [Op.between]: [startDate, endDate] } },
      order: [['date', 'ASC'], ['time', 'ASC']]
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('日历任务');

    worksheet.columns = [
      { header: '任务标题', key: 'title', width: 30 },
      { header: '任务日期', key: 'date', width: 15 },
      { header: '任务时间', key: 'time', width: 12 },
      { header: '任务类型', key: 'taskType', width: 12 },
      { header: '负责人', key: 'assignee', width: 15 },
      { header: '任务描述', key: 'description', width: 40 },
      { header: '重复类型', key: 'recurrence', width: 12 },
      { header: '完成状态', key: 'completed', width: 10 }
    ];

    tasks.forEach(task => {
      worksheet.addRow({
        title: task.title,
        date: task.date,
        time: task.time || '',
        taskType: getTaskTypeText(task.taskType),
        assignee: task.assignee || '',
        description: task.description || '',
        recurrence: getRecurrenceText(task.recurrence),
        completed: task.completed === 1 ? '已完成' : '未完成'
      });
    });

    worksheet.getRow(1).font = { bold: true };
    worksheet.autoFilter = 'A1:H1';

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=日历任务_${year}年${month}月.xlsx`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error('Export tasks error:', err);
    return res.status(500).json(error('导出失败', 500));
  }
};

module.exports = {
  exportItems,
  exportActivities,
  exportExchangeItems,
  exportPlans,
  exportLogs,
  exportTasks,
  exportSpaces
};