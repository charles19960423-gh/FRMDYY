const { success, error } = require('../../utils/response');
const { MgrItem, MgrExchangeActivity, MgrExchangeItem, SysLog } = require('../../models');
const { Op } = require('sequelize');

const formatDateTime = (date) => {
  if (!date) return null;
  const d = new Date(date);
  if (isNaN(d.getTime())) return null;
  const utcHours = d.getUTCHours();
  const utcMinutes = d.getUTCMinutes();
  const utcSeconds = d.getUTCSeconds();
  let hours = utcHours + 8;
  let day = d.getUTCDate();
  let month = d.getUTCMonth() + 1;
  let year = d.getUTCFullYear();
  if (hours >= 24) {
    hours -= 24;
    day += 1;
    if (day > [31, 28 + (year % 4 === 0 && year % 100 !== 0 || year % 400 === 0 ? 1 : 0), 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1]) {
      day = 1;
      month += 1;
      if (month > 12) {
        month = 1;
        year += 1;
      }
    }
  }
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hours).padStart(2, '0')}:${String(utcMinutes).padStart(2, '0')}:${String(utcSeconds).padStart(2, '0')}`;
};

const getInventoryList = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, keyword, category } = req.query;
    
    const where = { status: 4 };
    
    if (keyword) {
      where[Op.or] = [
        { itemCode: { [Op.like]: `%${keyword}%` } },
        { itemName: { [Op.like]: `%${keyword}%` } }
      ];
    }
    if (category) {
      where.category = category;
    }
    
    const { count, rows } = await MgrItem.findAndCountAll({
      where,
      offset: (page - 1) * pageSize,
      limit: parseInt(pageSize),
      order: [['create_time', 'DESC']]
    });
    
    const list = rows.map(item => {
      const data = item.toJSON();
      return {
        id: data.id,
        itemId: data.id,
        itemCode: data.itemCode,
        itemName: data.itemName,
        category: data.category,
        spec: data.spec || '',
        location: data.location || '',
        status: 'pending',
        createTime: formatDateTime(data.create_time || data.createTime),
        activityId: null
      };
    });

    return res.json(success({ list, total: count }, '获取成功'));
  } catch (err) {
    console.error('Get inventory list error:', err);
    return res.status(500).json(error('获取置换库存失败', 500));
  }
};

const assignToActivity = async (req, res) => {
  try {
    const { activityId } = req.params;
    const { itemIds } = req.body;

    const activity = await MgrExchangeActivity.findByPk(activityId);
    if (!activity) {
      return res.status(404).json(error('活动不存在', 404));
    }

    for (const itemId of itemIds) {
      const item = await MgrItem.findByPk(itemId);
      if (item) {
        await SysLog.create({
          userId: req.user.id,
          username: req.user.username,
          action: 'assign',
          module: 'exchange_inventory',
          targetId: itemId,
          detail: JSON.stringify({ activityId, itemName: item.itemName }),
          ip: req.ip || req.connection.remoteAddress
        });
      }
    }

    return res.json(success(null, '分配成功'));
  } catch (err) {
    console.error('Assign to activity error:', err);
    return res.status(500).json(error('分配失败', 500));
  }
};

const unassignFromActivity = async (req, res) => {
  try {
    const { inventoryId } = req.params;

    await SysLog.create({
      userId: req.user.id,
      username: req.user.username,
      action: 'unassign',
      module: 'exchange_inventory',
      targetId: inventoryId,
      detail: JSON.stringify({}),
      ip: req.ip || req.connection.remoteAddress
    });

    return res.json(success(null, '取消分配成功'));
  } catch (err) {
    console.error('Unassign from activity error:', err);
    return res.status(500).json(error('取消分配失败', 500));
  }
};

const removeFromInventory = async (req, res) => {
  try {
    const { id } = req.params;

    const item = await MgrItem.findByPk(id);
    if (!item) {
      return res.status(404).json(error('物品不存在', 404));
    }

    await item.update({ status: 2 });

    await SysLog.create({
      userId: req.user.id,
      username: req.user.username,
      action: 'remove',
      module: 'exchange_inventory',
      targetId: id,
      detail: JSON.stringify({ itemName: item.itemName }),
      ip: req.ip || req.connection.remoteAddress
    });

    return res.json(success(null, '移出成功'));
  } catch (err) {
    console.error('Remove from inventory error:', err);
    return res.status(500).json(error('移出失败', 500));
  }
};

module.exports = {
  getInventoryList,
  assignToActivity,
  unassignFromActivity,
  removeFromInventory
};
