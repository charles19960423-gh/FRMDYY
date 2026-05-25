const { success, error } = require('../../utils/response');
const { MgrExchangeActivity, MgrExchangeItem, MgrExchangeMaterial, SysLog } = require('../../models');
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

const getActivities = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, status, keyword } = req.query;
    const offset = (page - 1) * pageSize;
    const where = {};
    if (status !== undefined && status !== '' && status !== null) {
      where.status = parseInt(status);
    }
    if (keyword) {
      where[Op.or] = [
        { title: { [Op.like]: `%${keyword}%` } },
        { slogan: { [Op.like]: `%${keyword}%` } }
      ];
    }

    const { count, rows } = await MgrExchangeActivity.findAndCountAll({
      where,
      limit: parseInt(pageSize),
      offset: offset,
      order: [['create_time', 'DESC']]
    });

    const list = rows.map(row => {
      const data = row.toJSON();
      if (!data.coverImages || data.coverImages.length === 0) {
        if (data.coverImage) {
          data.coverImages = [data.coverImage];
        } else {
          data.coverImages = [];
        }
      }
      if (data.create_time) {
        data.createTime = formatDateTime(data.create_time);
      }
      if (data.update_time) {
        data.updateTime = formatDateTime(data.update_time);
      }
      if (data.publishTime) {
        data.publishTime = formatDateTime(data.publishTime);
      }
      return data;
    });

    return res.json(success({ list, total: count, page: parseInt(page), pageSize: parseInt(pageSize) }, '获取成功'));
  } catch (err) {
    console.error('Get activities error:', err);
    return res.status(500).json(error('获取活动列表失败', 500));
  }
};

const getPublicActivities = async (req, res) => {
  try {
    const activities = await MgrExchangeActivity.findAll({
      where: { status: 1 },
      attributes: ['id', 'title', 'coverImage', 'activityTime', 'tags', 'slogan', 'concept'],
      order: [['create_time', 'DESC']]
    });
    return res.json(success(activities, '获取成功'));
  } catch (err) {
    console.error('Get public activities error:', err);
    return res.status(500).json(error('获取活动列表失败', 500));
  }
};

const getActivityById = async (req, res) => {
  try {
    const activity = await MgrExchangeActivity.findByPk(req.params.id);
    if (!activity) {
      return res.status(404).json(error('活动不存在', 404));
    }
    return res.json(success(activity, '获取成功'));
  } catch (err) {
    console.error('Get activity error:', err);
    return res.status(500).json(error('获取活动信息失败', 500));
  }
};

const getPublicActivityById = async (req, res) => {
  try {
    const activity = await MgrExchangeActivity.findByPk(req.params.id, {
      attributes: ['id', 'title', 'coverImage', 'activityTime', 'tags', 'slogan', 'concept', 'summary']
    });
    if (!activity) {
      return res.status(404).json(error('活动不存在', 404));
    }
    return res.json(success(activity, '获取成功'));
  } catch (err) {
    console.error('Get public activity error:', err);
    return res.status(500).json(error('获取活动信息失败', 500));
  }
};

const createActivity = async (req, res) => {
  try {
    const { title, coverImages, activityTime, tags, concept, slogan, summary, status } = req.body;

    const activity = await MgrExchangeActivity.create({
      title,
      coverImages: coverImages || [],
      activityTime,
      tags,
      concept,
      slogan,
      summary,
      status: status !== undefined ? status : 0,
      creator: req.user.username,
      creatorId: req.user.id
    });

    await SysLog.create({
      userId: req.user.id,
      username: req.user.username,
      action: 'create',
      module: 'exchange_activity',
      targetId: activity.id,
      detail: JSON.stringify({ title }),
      ip: req.ip || req.connection.remoteAddress
    });

    return res.json(success(activity, '创建成功'));
  } catch (err) {
    console.error('Create activity error:', err);
    return res.status(500).json(error('创建活动失败', 500));
  }
};

const updateActivity = async (req, res) => {
  try {
    const activity = await MgrExchangeActivity.findByPk(req.params.id);
    if (!activity) {
      return res.status(404).json(error('活动不存在', 404));
    }

    const { title, coverImages, activityTime, tags, concept, slogan, summary, status } = req.body;

    await activity.update({
      title: title || activity.title,
      coverImages: coverImages !== undefined ? coverImages : activity.coverImages,
      activityTime: activityTime !== undefined ? activityTime : activity.activityTime,
      tags: tags !== undefined ? tags : activity.tags,
      concept: concept !== undefined ? concept : activity.concept,
      slogan: slogan !== undefined ? slogan : activity.slogan,
      summary: summary !== undefined ? summary : activity.summary,
      status: status !== undefined ? status : activity.status
    });

    await SysLog.create({
      userId: req.user.id,
      username: req.user.username,
      action: 'update',
      module: 'exchange_activity',
      targetId: activity.id,
      detail: JSON.stringify({ title: activity.title }),
      ip: req.ip || req.connection.remoteAddress
    });

    return res.json(success(activity, '更新成功'));
  } catch (err) {
    console.error('Update activity error:', err);
    return res.status(500).json(error('更新活动失败', 500));
  }
};

const deleteActivity = async (req, res) => {
  try {
    const activity = await MgrExchangeActivity.findByPk(req.params.id);
    if (!activity) {
      return res.status(404).json(error('活动不存在', 404));
    }

    await MgrExchangeItem.destroy({ where: { activityId: req.params.id } });
    await MgrExchangeMaterial.destroy({ where: { activityId: req.params.id } });
    await activity.destroy();

    await SysLog.create({
      userId: req.user.id,
      username: req.user.username,
      action: 'delete',
      module: 'exchange_activity',
      targetId: activity.id,
      detail: JSON.stringify({ title: activity.title }),
      ip: req.ip || req.connection.remoteAddress
    });

    return res.json(success(null, '删除成功'));
  } catch (err) {
    console.error('Delete activity error:', err);
    return res.status(500).json(error('删除活动失败', 500));
  }
};

const publishActivity = async (req, res) => {
  try {
    const activity = await MgrExchangeActivity.findByPk(req.params.id);
    if (!activity) {
      return res.status(404).json(error('活动不存在', 404));
    }

    const now = new Date();
    const offset = 8 * 60 * 60 * 1000;
    const chinaTime = new Date(now.getTime() + offset);
    await activity.update({ 
      status: 1,
      publisher: req.user.username,
      publisherId: req.user.id,
      publishTime: chinaTime
    });
    return res.json(success(activity, '发布成功'));
  } catch (err) {
    console.error('Publish activity error:', err);
    return res.status(500).json(error('发布活动失败', 500));
  }
};

const unpublishActivity = async (req, res) => {
  try {
    const activity = await MgrExchangeActivity.findByPk(req.params.id);
    if (!activity) {
      return res.status(404).json(error('活动不存在', 404));
    }

    await activity.update({ status: 0 });
    return res.json(success(activity, '下架成功'));
  } catch (err) {
    console.error('Unpublish activity error:', err);
    return res.status(500).json(error('下架活动失败', 500));
  }
};

module.exports = {
  getActivities,
  getPublicActivities,
  getActivityById,
  getPublicActivityById,
  createActivity,
  updateActivity,
  deleteActivity,
  publishActivity,
  unpublishActivity
};