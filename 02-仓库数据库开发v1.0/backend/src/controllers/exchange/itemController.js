const { success, error } = require('../../utils/response');
const { MgrExchangeItem, SysLog } = require('../../models');

const getExchangeItems = async (req, res) => {
  try {
    const { activityId } = req.params;
    const items = await MgrExchangeItem.findAll({
      where: { activityId },
      order: [['create_time', 'DESC']]
    });
    return res.json(success(items, '获取成功'));
  } catch (err) {
    console.error('Get exchange items error:', err);
    return res.status(500).json(error('获取旧物清单失败', 500));
  }
};

const getExchangeItemById = async (req, res) => {
  try {
    const item = await MgrExchangeItem.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json(error('旧物不存在', 404));
    }
    return res.json(success(item, '获取成功'));
  } catch (err) {
    console.error('Get exchange item error:', err);
    return res.status(500).json(error('获取旧物信息失败', 500));
  }
};

const createExchangeItem = async (req, res) => {
  try {
    const { activityId, itemName, images, story, highlight } = req.body;

    const item = await MgrExchangeItem.create({
      activityId,
      itemName,
      images,
      story,
      highlight
    });

    await SysLog.create({
      userId: req.user.id,
      username: req.user.username,
      action: 'create',
      module: 'exchange_item',
      targetId: item.id,
      detail: JSON.stringify({ itemName, activityId }),
      ip: req.ip || req.connection.remoteAddress
    });

    return res.json(success(item, '创建成功'));
  } catch (err) {
    console.error('Create exchange item error:', err);
    return res.status(500).json(error('创建旧物失败', 500));
  }
};

const updateExchangeItem = async (req, res) => {
  try {
    const item = await MgrExchangeItem.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json(error('旧物不存在', 404));
    }

    const { itemName, images, story, highlight } = req.body;

    await item.update({
      itemName: itemName || item.itemName,
      images: images !== undefined ? images : item.images,
      story: story !== undefined ? story : item.story,
      highlight: highlight !== undefined ? highlight : item.highlight
    });

    await SysLog.create({
      userId: req.user.id,
      username: req.user.username,
      action: 'update',
      module: 'exchange_item',
      targetId: item.id,
      detail: JSON.stringify({ itemName: item.itemName }),
      ip: req.ip || req.connection.remoteAddress
    });

    return res.json(success(item, '更新成功'));
  } catch (err) {
    console.error('Update exchange item error:', err);
    return res.status(500).json(error('更新旧物失败', 500));
  }
};

const deleteExchangeItem = async (req, res) => {
  try {
    const item = await MgrExchangeItem.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json(error('旧物不存在', 404));
    }

    await item.destroy();

    await SysLog.create({
      userId: req.user.id,
      username: req.user.username,
      action: 'delete',
      module: 'exchange_item',
      targetId: item.id,
      detail: JSON.stringify({ itemName: item.itemName }),
      ip: req.ip || req.connection.remoteAddress
    });

    return res.json(success(null, '删除成功'));
  } catch (err) {
    console.error('Delete exchange item error:', err);
    return res.status(500).json(error('删除旧物失败', 500));
  }
};

module.exports = {
  getExchangeItems,
  getExchangeItemById,
  createExchangeItem,
  updateExchangeItem,
  deleteExchangeItem
};