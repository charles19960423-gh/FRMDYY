const { success, error } = require('../../utils/response');
const { MgrSpace, MgrItem, SysLog } = require('../../models');
const Excel = require('exceljs');
const fs = require('fs');

const getSpaces = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, status } = req.query;
    const offset = (page - 1) * pageSize;
    const where = {};
    if (status !== undefined) where.status = status;

    const { count, rows } = await MgrSpace.findAndCountAll({
      where,
      limit: parseInt(pageSize),
      offset: offset,
      order: [['create_time', 'DESC']]
    });

    return res.json(success({ list: rows, total: count, page: parseInt(page), pageSize: parseInt(pageSize) }, '获取成功'));
  } catch (err) {
    console.error('Get spaces error:', err);
    return res.status(500).json(error('获取空间列表失败', 500));
  }
};

const getPublicSpaces = async (req, res) => {
  try {
    const spaces = await MgrSpace.findAll({
      where: { status: 1 },
      attributes: ['id', 'spaceName', 'location', 'area', 'images', 'applicableScene', 'usage', 'rules'],
      order: [['create_time', 'DESC']]
    });
    return res.json(success(spaces, '获取成功'));
  } catch (err) {
    console.error('Get public spaces error:', err);
    return res.status(500).json(error('获取空间列表失败', 500));
  }
};

const getSpaceById = async (req, res) => {
  try {
    const space = await MgrSpace.findByPk(req.params.id);
    if (!space) {
      return res.status(404).json(error('空间不存在', 404));
    }
    return res.json(success(space, '获取成功'));
  } catch (err) {
    console.error('Get space error:', err);
    return res.status(500).json(error('获取空间信息失败', 500));
  }
};

const getPublicSpaceById = async (req, res) => {
  try {
    const space = await MgrSpace.findByPk(req.params.id, {
      attributes: ['id', 'spaceName', 'location', 'area', 'images', 'applicableScene', 'usage', 'rules']
    });
    if (!space) {
      return res.status(404).json(error('空间不存在', 404));
    }
    return res.json(success(space, '获取成功'));
  } catch (err) {
    console.error('Get public space error:', err);
    return res.status(500).json(error('获取空间信息失败', 500));
  }
};

const createSpace = async (req, res) => {
  try {
    const { spaceName, location, area, images, applicableScene, usage, rules, forbidden, leaderId, remark, status } = req.body;

    const space = await MgrSpace.create({
      spaceName,
      location,
      area,
      images,
      applicableScene,
      usage,
      rules,
      forbidden,
      leaderId,
      remark,
      status: status !== undefined ? status : 1
    });

    await SysLog.create({
      userId: req.user.id,
      username: req.user.username,
      action: 'create',
      module: 'space',
      targetId: space.id,
      detail: JSON.stringify({ spaceName }),
      ip: req.ip || req.connection.remoteAddress
    });

    return res.json(success(space, '创建成功'));
  } catch (err) {
    console.error('Create space error:', err);
    return res.status(500).json(error('创建空间失败', 500));
  }
};

const updateSpace = async (req, res) => {
  try {
    const space = await MgrSpace.findByPk(req.params.id);
    if (!space) {
      return res.status(404).json(error('空间不存在', 404));
    }

    const { spaceName, location, area, images, applicableScene, usage, rules, forbidden, leaderId, remark, status } = req.body;

    await space.update({
      spaceName: spaceName || space.spaceName,
      location: location !== undefined ? location : space.location,
      area: area !== undefined ? area : space.area,
      images: images !== undefined ? images : space.images,
      applicableScene: applicableScene !== undefined ? applicableScene : space.applicableScene,
      usage: usage !== undefined ? usage : space.usage,
      rules: rules !== undefined ? rules : space.rules,
      forbidden: forbidden !== undefined ? forbidden : space.forbidden,
      leaderId: leaderId !== undefined ? leaderId : space.leaderId,
      remark: remark !== undefined ? remark : space.remark,
      status: status !== undefined ? status : space.status
    });

    await SysLog.create({
      userId: req.user.id,
      username: req.user.username,
      action: 'update',
      module: 'space',
      targetId: space.id,
      detail: JSON.stringify({ spaceName }),
      ip: req.ip || req.connection.remoteAddress
    });

    return res.json(success(space, '更新成功'));
  } catch (err) {
    console.error('Update space error:', err);
    return res.status(500).json(error('更新空间失败', 500));
  }
};

const deleteSpace = async (req, res) => {
  try {
    const space = await MgrSpace.findByPk(req.params.id);
    if (!space) {
      return res.status(404).json(error('空间不存在', 404));
    }

    await space.destroy();

    await SysLog.create({
      userId: req.user.id,
      username: req.user.username,
      action: 'delete',
      module: 'space',
      targetId: space.id,
      detail: JSON.stringify({ spaceName: space.spaceName }),
      ip: req.ip || req.connection.remoteAddress
    });

    return res.json(success(null, '删除成功'));
  } catch (err) {
    console.error('Delete space error:', err);
    return res.status(500).json(error('删除空间失败', 500));
  }
};

const getSpaceItems = async (req, res) => {
  try {
    const items = await MgrItem.findAll({
      where: { spaceId: req.params.id },
      order: [['create_time', 'DESC']]
    });
    return res.json(success(items, '获取成功'));
  } catch (err) {
    console.error('Get space items error:', err);
    return res.status(500).json(error('获取空间物品失败', 500));
  }
};

const batchImport = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json(error('请选择要上传的文件', 400));
    }

    const filePath = req.file.path;
    const workbook = new Excel.Workbook();
    
    await workbook.xlsx.readFile(filePath);
    
    const worksheet = workbook.getWorksheet(1);
    if (!worksheet) {
      fs.unlinkSync(filePath);
      return res.status(400).json(error('Excel文件中没有工作表', 400));
    }

    const rows = [];
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber > 1) {
        const rowData = {
          spaceName: row.getCell(1)?.value || '',
          location: row.getCell(2)?.value || '',
          area: row.getCell(3)?.value || '',
          applicableScene: row.getCell(4)?.value || '',
          usage: row.getCell(5)?.value || '',
          rules: row.getCell(6)?.value || '',
          forbidden: row.getCell(7)?.value || '',
          remark: row.getCell(8)?.value || '',
          status: row.getCell(9)?.value || 1
        };
        if (rowData.spaceName) {
          rows.push(rowData);
        }
      }
    });

    if (rows.length === 0) {
      fs.unlinkSync(filePath);
      return res.status(400).json(error('Excel文件中没有有效数据', 400));
    }

    const createdSpaces = [];
    for (const row of rows) {
      const space = await MgrSpace.create({
        spaceName: row.spaceName,
        location: row.location,
        area: row.area,
        images: [],
        applicableScene: row.applicableScene,
        usage: row.usage,
        rules: row.rules,
        forbidden: row.forbidden,
        remark: row.remark,
        status: parseInt(row.status) || 1
      });
      createdSpaces.push(space);

      await SysLog.create({
        userId: req.user.id,
        username: req.user.username,
        action: 'create',
        module: 'space',
        targetId: space.id,
        detail: JSON.stringify({ spaceName: row.spaceName }),
        ip: req.ip || req.connection.remoteAddress
      });
    }

    fs.unlinkSync(filePath);

    return res.json(success({ count: createdSpaces.length }, '导入成功'));
  } catch (err) {
    console.error('Batch import space error:', err);
    if (req.file && req.file.path) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (e) {
        console.error('Delete temp file error:', e);
      }
    }
    return res.status(500).json(error('导入失败，请检查文件格式', 500));
  }
};

module.exports = {
  getSpaces,
  getPublicSpaces,
  getSpaceById,
  getPublicSpaceById,
  createSpace,
  updateSpace,
  deleteSpace,
  getSpaceItems,
  batchImport
};