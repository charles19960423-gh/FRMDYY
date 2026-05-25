const { success, error } = require('../../utils/response');
const { MgrExchangeMaterial, SysLog } = require('../../models');

const getMaterials = async (req, res) => {
  try {
    const { activityId } = req.params;
    const { materialType } = req.query;
    const where = { activityId };
    if (materialType) where.materialType = materialType;

    const materials = await MgrExchangeMaterial.findAll({
      where,
      order: [['create_time', 'DESC']]
    });
    return res.json(success(materials, '获取成功'));
  } catch (err) {
    console.error('Get materials error:', err);
    return res.status(500).json(error('获取素材列表失败', 500));
  }
};

const createMaterial = async (req, res) => {
  try {
    const { activityId, materialType, url, description } = req.body;

    const material = await MgrExchangeMaterial.create({
      activityId,
      materialType,
      url,
      description
    });

    await SysLog.create({
      userId: req.user.id,
      username: req.user.username,
      action: 'upload',
      module: 'exchange_material',
      targetId: material.id,
      detail: JSON.stringify({ materialType, activityId }),
      ip: req.ip || req.connection.remoteAddress
    });

    return res.json(success(material, '上传成功'));
  } catch (err) {
    console.error('Create material error:', err);
    return res.status(500).json(error('上传素材失败', 500));
  }
};

const deleteMaterial = async (req, res) => {
  try {
    const material = await MgrExchangeMaterial.findByPk(req.params.id);
    if (!material) {
      return res.status(404).json(error('素材不存在', 404));
    }

    await material.destroy();

    await SysLog.create({
      userId: req.user.id,
      username: req.user.username,
      action: 'delete',
      module: 'exchange_material',
      targetId: material.id,
      detail: JSON.stringify({ url: material.url }),
      ip: req.ip || req.connection.remoteAddress
    });

    return res.json(success(null, '删除成功'));
  } catch (err) {
    console.error('Delete material error:', err);
    return res.status(500).json(error('删除素材失败', 500));
  }
};

module.exports = {
  getMaterials,
  createMaterial,
  deleteMaterial
};