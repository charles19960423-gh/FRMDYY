const { success, error } = require('../../utils/response');
const { MgrItem, MgrSpace, SysLog } = require('../../models');
const ExcelJS = require('exceljs');
const fs = require('fs');
const { Op } = require('sequelize');

const getItems = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, category, status, spaceId, keyword } = req.query;
    const offset = (page - 1) * pageSize;
    const where = {};
    if (category) where.category = category;
    if (status !== undefined) where.status = status;
    if (spaceId) where.spaceId = spaceId;
    if (keyword) {
      where[Op.or] = [
        { itemName: { [Op.like]: `%${keyword}%` } },
        { itemCode: { [Op.like]: `%${keyword}%` } }
      ];
    }

    const { count, rows } = await MgrItem.findAndCountAll({
      where,
      include: ['space', 'keeper'],
      limit: parseInt(pageSize),
      offset: offset,
      order: [['create_time', 'DESC']]
    });

    return res.json(success({ list: rows, total: count, page: parseInt(page), pageSize: parseInt(pageSize) }, '获取成功'));
  } catch (err) {
    console.error('Get items error:', err);
    return res.status(500).json(error('获取物品列表失败', 500));
  }
};

const searchItems = async (req, res) => {
  try {
    const { keyword } = req.query;
    const { Op } = require('sequelize');
    const where = {};
    if (keyword) {
      where[Op.or] = [
        { itemName: { [Op.like]: `%${keyword}%` } },
        { itemCode: { [Op.like]: `%${keyword}%` } }
      ];
    }

    const items = await MgrItem.findAll({
      where,
      include: ['space', 'keeper'],
      limit: 20,
      order: [['create_time', 'DESC']]
    });

    return res.json(success(items, '搜索成功'));
  } catch (err) {
    console.error('Search items error:', err);
    return res.status(500).json(error('搜索失败', 500));
  }
};

const getItemById = async (req, res) => {
  try {
    const item = await MgrItem.findByPk(req.params.id, {
      include: ['space', 'keeper']
    });
    if (!item) {
      return res.status(404).json(error('物品不存在', 404));
    }
    return res.json(success(item, '获取成功'));
  } catch (err) {
    console.error('Get item error:', err);
    return res.status(500).json(error('获取物品信息失败', 500));
  }
};

const createItem = async (req, res) => {
  try {
    const { itemName, itemCode, category, spec, quantity, purchaseDate, spaceId, keeperId, status, images, remark } = req.body;

    const existItem = await MgrItem.findOne({ where: { itemCode } });
    if (existItem) {
      return res.status(400).json(error('物品编号已存在', 400));
    }

    const item = await MgrItem.create({
      itemName,
      itemCode,
      category,
      spec,
      quantity: quantity || 1,
      purchaseDate,
      spaceId,
      keeperId,
      status: status !== undefined ? status : 1,
      images,
      remark
    });

    await SysLog.create({
      userId: req.user.id,
      username: req.user.username,
      action: 'create',
      module: 'item',
      targetId: item.id,
      detail: JSON.stringify({ itemName, itemCode }),
      ip: req.ip || req.connection.remoteAddress
    });

    return res.json(success(item, '创建成功'));
  } catch (err) {
    console.error('Create item error:', err);
    return res.status(500).json(error('创建物品失败', 500));
  }
};

const updateItem = async (req, res) => {
  try {
    const item = await MgrItem.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json(error('物品不存在', 404));
    }

    const { itemName, itemCode, category, spec, quantity, purchaseDate, spaceId, keeperId, status, images, remark } = req.body;

    if (itemCode && itemCode !== item.itemCode) {
      const existItem = await MgrItem.findOne({ where: { itemCode } });
      if (existItem) {
        return res.status(400).json(error('物品编号已存在', 400));
      }
    }

    await item.update({
      itemName: itemName || item.itemName,
      itemCode: itemCode || item.itemCode,
      category: category || item.category,
      spec: spec !== undefined ? spec : item.spec,
      quantity: quantity !== undefined ? quantity : item.quantity,
      purchaseDate: purchaseDate !== undefined ? purchaseDate : item.purchaseDate,
      spaceId: spaceId !== undefined ? spaceId : item.spaceId,
      keeperId: keeperId !== undefined ? keeperId : item.keeperId,
      status: status !== undefined ? status : item.status,
      images: images !== undefined ? images : item.images,
      remark: remark !== undefined ? remark : item.remark
    });

    await SysLog.create({
      userId: req.user.id,
      username: req.user.username,
      action: 'update',
      module: 'item',
      targetId: item.id,
      detail: JSON.stringify({ itemName: item.itemName }),
      ip: req.ip || req.connection.remoteAddress
    });

    return res.json(success(item, '更新成功'));
  } catch (err) {
    console.error('Update item error:', err);
    return res.status(500).json(error('更新物品失败', 500));
  }
};

const deleteItem = async (req, res) => {
  try {
    const item = await MgrItem.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json(error('物品不存在', 404));
    }

    await item.destroy();

    await SysLog.create({
      userId: req.user.id,
      username: req.user.username,
      action: 'delete',
      module: 'item',
      targetId: item.id,
      detail: JSON.stringify({ itemName: item.itemName }),
      ip: req.ip || req.connection.remoteAddress
    });

    return res.json(success(null, '删除成功'));
  } catch (err) {
    console.error('Delete item error:', err);
    return res.status(500).json(error('删除物品失败', 500));
  }
};

const exchangeItem = async (req, res) => {
  try {
    const item = await MgrItem.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json(error('物品不存在', 404));
    }

    await item.update({ status: 4 });

    await SysLog.create({
      userId: req.user.id,
      username: req.user.username,
      action: 'set_exchange',
      module: 'item',
      targetId: item.id,
      detail: JSON.stringify({ itemName: item.itemName }),
      ip: req.ip || req.connection.remoteAddress
    });

    return res.json(success(null, '物品已加入置换库存'));
  } catch (err) {
    console.error('Set exchange item error:', err);
    return res.status(500).json(error('加入置换库存失败', 500));
  }
};

const removeItemFromInventory = async (req, res) => {
  try {
    const item = await MgrItem.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json(error('物品不存在', 404));
    }

    await item.update({ status: 2 });

    await SysLog.create({
      userId: req.user.id,
      username: req.user.username,
      action: 'remove_from_inventory',
      module: 'item',
      targetId: item.id,
      detail: JSON.stringify({ itemName: item.itemName }),
      ip: req.ip || req.connection.remoteAddress
    });

    return res.json(success(null, '移出置换库存成功'));
  } catch (err) {
    console.error('Remove item from inventory error:', err);
    return res.status(500).json(error('移出失败', 500));
  }
};

const getCategories = async (req, res) => {
  try {
    const categories = ['拍摄设备', '灯光影音', '道具摆件', '办公物资', '其他配件'];
    return res.json(success(categories, '获取成功'));
  } catch (err) {
    console.error('Get categories error:', err);
    return res.status(500).json(error('获取分类失败', 500));
  }
};

const exportItems = async (req, res) => {
  try {
    const items = await MgrItem.findAll({
      include: ['space', 'keeper']
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('物品台账');

    worksheet.columns = [
      { header: '物品编号', key: 'itemCode', width: 15 },
      { header: '物品名称', key: 'itemName', width: 20 },
      { header: '分类', key: 'category', width: 15 },
      { header: '规格', key: 'spec', width: 15 },
      { header: '采购日期', key: 'purchaseDate', width: 12 },
      { header: '存放位置', key: 'location', width: 20 },
      { header: '保管人', key: 'keeper', width: 15 },
      { header: '状态', key: 'status', width: 10 },
      { header: '备注', key: 'remark', width: 20 },
      { header: '图片URL', key: 'images', width: 30 }
    ];

    const statusMap = { 1: '正常', 2: '闲置', 3: '维修', 4: '置换' };

    items.forEach(item => {
      let imagesStr = '';
      if (item.images) {
        const images = typeof item.images === 'string' ? JSON.parse(item.images) : item.images;
        if (Array.isArray(images) && images.length > 0) {
          imagesStr = images.join(',');
        }
      }

      worksheet.addRow({
        itemCode: item.itemCode,
        itemName: item.itemName,
        category: item.category,
        spec: item.spec,
        purchaseDate: item.purchaseDate ? item.purchaseDate.toISOString().split('T')[0] : '',
        location: item.location || (item.space ? item.space.spaceName : ''),
        keeper: item.keeper ? item.keeper.nickname : '',
        status: statusMap[item.status] || '',
        remark: item.remark,
        images: imagesStr
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=物品台账.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error('Export items error:', err);
    return res.status(500).json(error('导出失败', 500));
  }
};

const batchImport = async (req, res) => {
  try {
    if (!req.files || !req.files.file || req.files.file.length === 0) {
      return res.status(400).json(error('请选择要上传的Excel文件', 400));
    }

    const excelFile = req.files.file[0];
    const imageFiles = req.files.images || [];
    const filePath = excelFile.path;
    
    const workbook = new ExcelJS.Workbook();
    
    await workbook.xlsx.readFile(filePath);
    
    const worksheet = workbook.getWorksheet(1);
    if (!worksheet) {
      fs.unlinkSync(filePath);
      imageFiles.forEach(img => fs.unlinkSync(img.path));
      return res.status(400).json(error('Excel文件中没有工作表', 400));
    }

    const rows = [];
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber > 1) {
        const rowData = {
          itemCode: row.getCell(1)?.value || '',
          itemName: row.getCell(2)?.value || '',
          category: row.getCell(4)?.value || row.getCell(3)?.value || '',
          spec: row.getCell(5)?.value || row.getCell(4)?.value || '',
          quantity: row.getCell(6)?.value || row.getCell(5)?.value || 1,
          purchaseDate: row.getCell(7)?.value || row.getCell(6)?.value || '',
          location: row.getCell(8)?.value || row.getCell(7)?.value || '',
          keeperName: row.getCell(9)?.value || '',
          status: row.getCell(10)?.value || row.getCell(8)?.value || row.getCell(7)?.value || '正常',
          remark: row.getCell(11)?.value || '',
          imageNames: row.getCell(12)?.value || row.getCell(11)?.value || row.getCell(10)?.value || row.getCell(3)?.value || ''
        };
        if (rowData.itemName || rowData.itemCode) {
          rows.push(rowData);
        }
      }
    });

    if (rows.length === 0) {
      fs.unlinkSync(filePath);
      imageFiles.forEach(img => fs.unlinkSync(img.path));
      return res.status(400).json(error('Excel文件中没有有效数据', 400));
    }

    const statusTextMap = { '正常': 1, '闲置': 2, '维修': 3, '置换': 4 };

    const createdItems = [];
    const errors = [];
    
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNum = i + 2;
      
      try {
        const existItem = await MgrItem.findOne({ where: { itemCode: row.itemCode } });
        if (existItem) {
          errors.push(`第${rowNum}行：物品编号${row.itemCode}已存在`);
          continue;
        }

        let status = 1;
        if (typeof row.status === 'number') {
          status = row.status;
        } else if (typeof row.status === 'string') {
          const statusStr = row.status.trim();
          status = statusTextMap[statusStr] || (parseInt(statusStr) || 1);
        }

        let keeperId = null;
        if (row.keeperName) {
          const keeper = await require('../../models').SysUser.findOne({ 
            where: { nickname: row.keeperName } 
          });
          if (keeper) {
            keeperId = keeper.id;
          }
        }

        let images = [];
        if (row.imageNames) {
          const imageNameStr = String(row.imageNames).trim();
          const imageNameList = imageNameStr.split(',').map(name => name.trim()).filter(name => name);
          
          imageNameList.forEach(imageName => {
            const matchedImage = imageFiles.find(img => 
              img.originalname.toLowerCase().includes(imageName.toLowerCase()) ||
              imageName.toLowerCase().includes(path.parse(img.originalname).name.toLowerCase())
            );
            if (matchedImage) {
              const relativePath = `/uploads/${matchedImage.filename}`;
              images.push(relativePath);
            }
          });
        }

        let purchaseDate = null;
        if (row.purchaseDate) {
          try {
            let dateValue = row.purchaseDate;
            if (typeof dateValue === 'number') {
              const excelEpoch = new Date(1899, 11, 30);
              purchaseDate = new Date(excelEpoch.getTime() + dateValue * 24 * 60 * 60 * 1000);
            } else {
              purchaseDate = new Date(dateValue);
            }
            
            if (isNaN(purchaseDate.getTime())) {
              purchaseDate = null;
            } else {
              purchaseDate = purchaseDate.toISOString().split('T')[0];
            }
          } catch (e) {
            purchaseDate = null;
          }
        }

        const quantity = parseInt(row.quantity) || 1;
        
        const item = await MgrItem.create({
          itemCode: row.itemCode,
          itemName: row.itemName,
          category: row.category,
          spec: row.spec,
          quantity: quantity,
          purchaseDate: purchaseDate,
          keeperId: keeperId,
          status: status,
          remark: row.remark,
          images: images.length > 0 ? images : []
        });
        
        createdItems.push(item);

        await SysLog.create({
          userId: req.user.id,
          username: req.user.username,
          action: 'create',
          module: 'item',
          targetId: item.id,
          detail: JSON.stringify({ itemName: row.itemName, itemCode: row.itemCode }),
          ip: req.ip || req.connection.remoteAddress
        });
      } catch (err) {
        errors.push(`第${rowNum}行：导入失败 - ${err.message}`);
        console.error(`Row ${rowNum} import error:`, err);
      }
    }

    fs.unlinkSync(filePath);
    imageFiles.forEach(img => {
      try {
        fs.unlinkSync(img.path);
      } catch (e) {
        console.error('Delete temp image file error:', e);
      }
    });

    const result = {
      successCount: createdItems.length,
      failCount: errors.length,
      errors: errors.slice(0, 20)
    };

    if (errors.length > 0) {
      return res.json(success(result, `导入完成，成功${createdItems.length}条，失败${errors.length}条`));
    }
    
    return res.json(success(result, `导入成功，共${createdItems.length}条`));
  } catch (err) {
    console.error('Batch import item error:', err);
    if (req.files && req.files.file) {
      try {
        fs.unlinkSync(req.files.file[0].path);
      } catch (e) {
        console.error('Delete temp file error:', e);
      }
    }
    if (req.files && req.files.images) {
      req.files.images.forEach(img => {
        try {
          fs.unlinkSync(img.path);
        } catch (e) {
          console.error('Delete temp image file error:', e);
        }
      });
    }
    return res.status(500).json(error('导入失败，请检查文件格式', 500));
  }
};

module.exports = {
  getItems,
  searchItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
  exchangeItem,
  removeItemFromInventory,
  getCategories,
  exportItems,
  batchImport
};