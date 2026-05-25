const { success, error } = require('../../utils/response');
const { MgrSpacePlan, MgrSpace, SysLog } = require('../../models');
const { Op } = require('sequelize');

const getPlans = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, spaceId, category, status, keyword } = req.query;
    const offset = (page - 1) * pageSize;
    const where = {};
    if (spaceId) where.spaceId = spaceId;
    if (category) where.category = category;
    if (status !== undefined) where.status = status;
    if (keyword) {
      where[Op.or] = [
        { planName: { [Op.like]: `%${keyword}%` } },
        { designIdea: { [Op.like]: `%${keyword}%` } }
      ];
    }

    const { count, rows } = await MgrSpacePlan.findAndCountAll({
      where,
      include: ['space'],
      limit: parseInt(pageSize),
      offset: offset,
      order: [['isTop', 'DESC'], ['create_time', 'DESC']]
    });

    return res.json(success({ list: rows, total: count, page: parseInt(page), pageSize: parseInt(pageSize) }, '获取成功'));
  } catch (err) {
    console.error('Get plans error:', err);
    return res.status(500).json(error('获取方案列表失败', 500));
  }
};

const getPublicPlans = async (req, res) => {
  try {
    const plans = await MgrSpacePlan.findAll({
      where: { status: 1 },
      include: [{ model: MgrSpace, attributes: ['id', 'spaceName'] }],
      attributes: ['id', 'planName', 'category', 'designTime', 'layoutDesc', 'images'],
      order: [['isTop', 'DESC'], ['create_time', 'DESC']]
    });
    return res.json(success(plans, '获取成功'));
  } catch (err) {
    console.error('Get public plans error:', err);
    return res.status(500).json(error('获取方案列表失败', 500));
  }
};

const getPlanById = async (req, res) => {
  try {
    const plan = await MgrSpacePlan.findByPk(req.params.id, {
      include: ['space']
    });
    if (!plan) {
      return res.status(404).json(error('方案不存在', 404));
    }
    return res.json(success(plan, '获取成功'));
  } catch (err) {
    console.error('Get plan error:', err);
    return res.status(500).json(error('获取方案信息失败', 500));
  }
};

const getPublicPlanById = async (req, res) => {
  try {
    const plan = await MgrSpacePlan.findByPk(req.params.id, {
      include: [{ model: MgrSpace, attributes: ['id', 'spaceName', 'location'] }],
      attributes: ['id', 'planName', 'category', 'designTime', 'layoutDesc', 'softMatch', 'designIdea', 'images']
    });
    if (!plan) {
      return res.status(404).json(error('方案不存在', 404));
    }
    return res.json(success(plan, '获取成功'));
  } catch (err) {
    console.error('Get public plan error:', err);
    return res.status(500).json(error('获取方案信息失败', 500));
  }
};

const createPlan = async (req, res) => {
  try {
    const { planName, spaceId, category, designTime, layoutDesc, softMatch, designIdea, images, status } = req.body;

    const plan = await MgrSpacePlan.create({
      planName,
      spaceId,
      category: category || 'fixed',
      designTime,
      layoutDesc,
      softMatch,
      designIdea,
      images,
      status: status !== undefined ? status : 1
    });

    await SysLog.create({
      userId: req.user.id,
      username: req.user.username,
      action: 'create',
      module: 'space_plan',
      targetId: plan.id,
      detail: JSON.stringify({ planName }),
      ip: req.ip || req.connection.remoteAddress
    });

    return res.json(success(plan, '创建成功'));
  } catch (err) {
    console.error('Create plan error:', err);
    return res.status(500).json(error('创建方案失败', 500));
  }
};

const updatePlan = async (req, res) => {
  try {
    const plan = await MgrSpacePlan.findByPk(req.params.id);
    if (!plan) {
      return res.status(404).json(error('方案不存在', 404));
    }

    const { planName, spaceId, category, designTime, layoutDesc, softMatch, designIdea, images, status } = req.body;

    await plan.update({
      planName: planName || plan.planName,
      spaceId: spaceId !== undefined ? spaceId : plan.spaceId,
      category: category || plan.category,
      designTime: designTime !== undefined ? designTime : plan.designTime,
      layoutDesc: layoutDesc !== undefined ? layoutDesc : plan.layoutDesc,
      softMatch: softMatch !== undefined ? softMatch : plan.softMatch,
      designIdea: designIdea !== undefined ? designIdea : plan.designIdea,
      images: images !== undefined ? images : plan.images,
      status: status !== undefined ? status : plan.status
    });

    await SysLog.create({
      userId: req.user.id,
      username: req.user.username,
      action: 'update',
      module: 'space_plan',
      targetId: plan.id,
      detail: JSON.stringify({ planName: plan.planName }),
      ip: req.ip || req.connection.remoteAddress
    });

    return res.json(success(plan, '更新成功'));
  } catch (err) {
    console.error('Update plan error:', err);
    return res.status(500).json(error('更新方案失败', 500));
  }
};

const deletePlan = async (req, res) => {
  try {
    const plan = await MgrSpacePlan.findByPk(req.params.id);
    if (!plan) {
      return res.status(404).json(error('方案不存在', 404));
    }

    await plan.destroy();

    await SysLog.create({
      userId: req.user.id,
      username: req.user.username,
      action: 'delete',
      module: 'space_plan',
      targetId: plan.id,
      detail: JSON.stringify({ planName: plan.planName }),
      ip: req.ip || req.connection.remoteAddress
    });

    return res.json(success(null, '删除成功'));
  } catch (err) {
    console.error('Delete plan error:', err);
    return res.status(500).json(error('删除方案失败', 500));
  }
};

const toggleTop = async (req, res) => {
  try {
    const plan = await MgrSpacePlan.findByPk(req.params.id);
    if (!plan) {
      return res.status(404).json(error('方案不存在', 404));
    }

    await plan.update({ isTop: plan.isTop === 1 ? 0 : 1 });

    return res.json(success(plan, plan.isTop === 1 ? '置顶成功' : '取消置顶成功'));
  } catch (err) {
    console.error('Toggle top error:', err);
    return res.status(500).json(error('操作失败', 500));
  }
};

module.exports = {
  getPlans,
  getPublicPlans,
  getPlanById,
  getPublicPlanById,
  createPlan,
  updatePlan,
  deletePlan,
  toggleTop
};