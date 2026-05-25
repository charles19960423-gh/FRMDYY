require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');
const ExcelJS = require('exceljs');
const multer = require('multer');
const https = require('https');
const http = require('http');

const app = express();
const PORT = process.env.PORT || 3000;

const downloadImage = (url, maxRedirects = 3) => {
  return new Promise((resolve, reject) => {
    if (maxRedirects <= 0) {
      reject(new Error('Too many redirects'));
      return;
    }
    
    const protocol = url.startsWith('https') ? https : http;
    
    protocol.get(url, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        const location = res.headers['location'];
        if (location) {
          downloadImage(location, maxRedirects - 1).then(resolve).catch(reject);
        } else {
          reject(new Error('Redirect without location'));
        }
        return;
      }
      
      if (res.statusCode !== 200) {
        reject(new Error(`HTTP status ${res.statusCode}`));
        return;
      }
      
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        const buffer = Buffer.concat(chunks);
        const contentType = res.headers['content-type'];
        let extension = 'png';
        if (contentType) {
          const match = contentType.match(/image\/(\w+)/);
          if (match) {
            extension = match[1].toLowerCase();
          }
        }
        resolve({ buffer, extension });
      });
    }).on('error', reject);
  });
};

const insertImageToCell = async (worksheet, rowNum, colNum, imageUrl, width = 100, height = 100) => {
  try {
    if (!imageUrl) {
      return;
    }
    
    let imageBuffer;
    let extension = 'png';
    
    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
      // HTTP/HTTPS URL
      const result = await downloadImage(imageUrl);
      imageBuffer = result.buffer;
      extension = result.extension;
    } else {
      // 本地文件路径（可能是 /uploads/xxx 或 uploads/xxx 格式）
      const fs = require('fs');
      const path = require('path');
      
      let filePath = imageUrl;
      // 移除开头的 /uploads/ 前缀
      if (filePath.startsWith('/uploads/')) {
        filePath = filePath.substring('/uploads/'.length);
      } else if (filePath.startsWith('uploads/')) {
        filePath = filePath.substring('uploads/'.length);
      }
      // 构建完整路径
      filePath = path.join(__dirname, '..', 'uploads', filePath);
      
      if (fs.existsSync(filePath)) {
        imageBuffer = fs.readFileSync(filePath);
        const ext = path.extname(filePath).toLowerCase();
        if (ext === '.jpg' || ext === '.jpeg') {
          extension = 'jpeg';
        } else if (ext === '.png') {
          extension = 'png';
        } else if (ext === '.gif') {
          extension = 'gif';
        } else if (ext === '.webp') {
          extension = 'webp';
        }
        console.log(`Loaded local image: ${filePath}, size: ${imageBuffer.length} bytes`);
      } else {
        console.log(`Local image not found: ${filePath}`);
        return;
      }
    }
    
    const imageId = worksheet.workbook.addImage({
      buffer: imageBuffer,
      extension: extension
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

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const filename = Date.now() + '-' + Math.random().toString(36).substr(2, 9) + ext;
    cb(null, filename);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: function (req, file, cb) {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/jpg'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('只允许上传图片文件'), false);
    }
  }
});

const uploadExcel = multer({
  storage: storage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: function (req, file, cb) {
    const allowedTypes = ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel', 'text/csv'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('只允许上传Excel文件'), false);
    }
  }
});

app.use(helmet());
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5180', 'http://localhost:5181', 'http://localhost:3000'],
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ extended: true, limit: '100mb' }));

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// 登录接口（mock模式）
let mockUsers = [
  { id: 1, username: '19967308382', password: '123456', nickname: '枫榕', role: { id: 1, roleName: '超级管理员', roleCode: 'super_admin', permissions: ['*'] } }
];

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  const user = mockUsers.find(u => u.username === username);
  if (user && user.password === password) {
    res.json({
      code: 200,
      message: 'success',
      data: {
        token: 'mock_token_for_demo',
        user: {
          id: user.id,
          username: user.username,
          nickname: user.nickname,
          role: user.role
        }
      }
    });
  } else {
    res.json({
      code: 401,
      message: '用户名或密码错误'
    });
  }
});

app.put('/api/sys/user/change-pwd', (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const token = req.headers.authorization;
  if (token !== 'Bearer mock_token_for_demo') {
    res.status(401).json({ code: 401, message: '未授权' });
    return;
  }
  // 查找当前登录用户（演示模式固定为 19967308382）
  const user = mockUsers.find(u => u.username === '19967308382');
  if (user.password !== oldPassword) {
    res.status(400).json({ code: 400, message: '旧密码错误' });
    return;
  }
  user.password = newPassword;
  res.json({ code: 200, message: 'success', data: null });
});

app.get('/api/auth/info', (req, res) => {
  res.json({
    code: 200,
    message: 'success',
    data: {
      id: 1,
      username: '19967308382',
      nickname: '枫榕',
      role: {
        id: 1,
        roleName: '超级管理员',
        roleCode: 'super_admin',
        permissions: ['*']
      }
    }
  });
});

app.post('/api/auth/logout', (req, res) => {
  res.json({ code: 200, message: 'success', data: null });
});

// 空间管理接口（mock模式）
let spaces = [
  { id: 1, spaceName: '摄影棚A区', location: '1号楼1层', area: '120㎡', status: 1, applicableScene: '产品拍摄', usage: '专业摄影棚', images: [] },
  { id: 2, spaceName: '直播间1号', location: '1号楼2层', area: '80㎡', status: 1, applicableScene: '直播带货', usage: '电商直播间', images: [] },
  { id: 3, spaceName: '道具仓库', location: '2号楼地下室', area: '200㎡', status: 1, applicableScene: '道具存储', usage: '道具保管', images: [] },
  { id: 4, spaceName: '办公区', location: '1号楼3层', area: '150㎡', status: 1, applicableScene: '办公', usage: '日常办公', images: [] }
];

let spaceIdCounter = 5;

app.get('/api/space', (req, res) => {
  res.json({
    code: 200,
    message: 'success',
    data: {
      list: spaces,
      total: spaces.length,
      page: 1,
      pageSize: 12
    }
  });
});

app.delete('/api/space/:id', (req, res) => {
  const idParam = req.params.id;
  const ids = idParam.includes(',') ? idParam.split(',').map(Number) : [parseInt(idParam)];
  spaces = spaces.filter(s => !ids.includes(s.id));
  res.json({ code: 200, message: 'success', data: null });
});

app.delete('/api/space/batch-delete', (req, res) => {
  const { ids } = req.body;
  if (!ids || !Array.isArray(ids)) {
    return res.status(400).json({ code: 400, message: '参数错误' });
  }
  const idNumbers = ids.map(id => parseInt(id));
  const beforeCount = spaces.length;
  spaces = spaces.filter(s => !idNumbers.includes(s.id));
  const deletedCount = beforeCount - spaces.length;
  res.json({ 
    code: 200, 
    message: `成功删除 ${deletedCount} 条记录`, 
    data: { deletedCount } 
  });
});

app.post('/api/space', (req, res) => {
  const { spaceName, location, area, applicableScene, usage, rules, status, images } = req.body;
  const newSpace = {
    id: spaceIdCounter++,
    spaceName,
    location,
    area,
    applicableScene,
    usage,
    rules,
    status: status || 1,
    images: images || []
  };
  spaces.push(newSpace);
  res.json({ code: 200, message: 'success', data: newSpace });
});

app.put('/api/space/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const spaceIndex = spaces.findIndex(s => s.id === id);
  if (spaceIndex === -1) {
    return res.status(404).json({ code: 404, message: '空间不存在' });
  }
  spaces[spaceIndex] = {
    ...spaces[spaceIndex],
    ...req.body
  };
  res.json({ code: 200, message: 'success', data: spaces[spaceIndex] });
});

app.post('/api/space/batch-import', uploadExcel.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.json({ code: 400, message: '请选择要上传的文件' });
    }

    const filePath = req.file.path;
    const fileExtension = req.file.originalname.split('.').pop().toLowerCase();

    if (fileExtension !== 'xlsx') {
      return res.json({ code: 400, message: '请上传xlsx格式的文件' });
    }

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);
    
    const worksheet = workbook.getWorksheet(1);
    if (!worksheet) {
      return res.json({ code: 400, message: 'Excel文件中没有工作表' });
    }

    const importedData = [];
    let headerRow = null;
    let imageColumnIndex = -1;
    
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) {
        headerRow = row.values;
        headerRow.forEach((header, index) => {
          if (header && header.trim() === '图片') {
            imageColumnIndex = index;
          }
        });
      }
    });

    const rowImagesMap = new Map();
    
    console.log('Worksheet properties:', Object.keys(worksheet));
    console.log('Worksheet _media type:', typeof worksheet._media);
    
    let mediaItems = [];
    if (worksheet._media) {
      if (Array.isArray(worksheet._media)) {
        mediaItems = worksheet._media;
      } else if (typeof worksheet._media === 'object' && worksheet._media.length !== undefined) {
        mediaItems = Array.from(worksheet._media);
      }
    }
    
    console.log('Found', mediaItems.length, 'media items');
    if (mediaItems.length > 0) {
      for (let i = 0; i < Math.min(3, mediaItems.length); i++) {
        const item = mediaItems[i];
        console.log('Media item', i, 'type:', typeof item);
        console.log('Media item', i, 'instanceof Buffer:', Buffer.isBuffer(item));
        if (item && typeof item === 'object') {
          console.log('Media item', i, 'keys:', Object.keys(item));
          if (item.buffer) {
            console.log('Media item', i, 'buffer length:', item.buffer.length);
            console.log('Media item', i, 'buffer header:', item.buffer.toString('hex', 0, 8));
          }
          if (item.data) {
            console.log('Media item', i, 'data type:', typeof item.data);
            console.log('Media item', i, 'data length:', item.data.length);
          }
        } else if (Buffer.isBuffer(item)) {
          console.log('Media item', i, 'buffer length:', item.length);
          console.log('Media item', i, 'buffer header:', item.toString('hex', 0, 8));
        }
      }
    }
    
    if (mediaItems.length > 0) {
      const uploadDir = path.join(__dirname, '../uploads');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const workbookImages = workbook.model && workbook.model.images ? workbook.model.images : [];
      console.log('Workbook images count:', workbookImages.length);

      for (let i = 0; i < mediaItems.length; i++) {
        const media = mediaItems[i];
        console.log('Processing media:', i, 'imageId:', media.imageId, 'range:', media.range);
        
        let rowNumber = 2 + i;
        if (media.range && media.range.tl && media.range.tl.row !== undefined) {
          rowNumber = media.range.tl.row;
        }
        
        const imageId = Date.now() + '-' + Math.random().toString(36).substr(2, 9);
        
        let extension = 'png';
        let imageBuffer = null;
        
        if (media.imageId && workbookImages.length > 0) {
          const foundImage = workbookImages.find(img => img.imageId === media.imageId);
          if (foundImage && foundImage.data) {
            imageBuffer = Buffer.from(foundImage.data);
            console.log('Found image by imageId:', media.imageId);
          }
        }
        
        if (!imageBuffer && media.buffer && Buffer.isBuffer(media.buffer)) {
          imageBuffer = media.buffer;
        } else if (!imageBuffer && media.data && typeof media.data === 'string') {
          imageBuffer = Buffer.from(media.data, 'base64');
        } else if (!imageBuffer && media.data && media.data.length) {
          imageBuffer = Buffer.from(media.data);
        }
        
        if (imageBuffer) {
          const header = imageBuffer.toString('hex', 0, 8);
          console.log('Image header:', header);
          
          if (header.startsWith('ffd8ff')) extension = 'jpg';
          else if (header.startsWith('89504e47')) extension = 'png';
          else if (header.startsWith('47494638')) extension = 'gif';
          else if (header.startsWith('424d')) extension = 'bmp';
        }
        
        const fileName = `${imageId}.${extension}`;
        const imagePath = path.join(uploadDir, fileName);
        const publicUrl = `/uploads/${fileName}`;
        
        if (imageBuffer) {
          fs.writeFileSync(imagePath, imageBuffer);
          console.log('Saved image to:', publicUrl, 'for row:', rowNumber);
          
          if (!rowImagesMap.has(rowNumber)) {
            rowImagesMap.set(rowNumber, []);
          }
          rowImagesMap.get(rowNumber).push(publicUrl);
        } else {
          console.log('No image buffer found for media item:', i);
        }
      }
    } else {
      console.log('No images found in worksheet');
    }

    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return;
      
      const rowData = {};
      const images = [];
      
      if (rowImagesMap.has(rowNumber)) {
        images.push(...rowImagesMap.get(rowNumber));
      }
      
      row.values.forEach((value, index) => {
        if (headerRow && headerRow[index]) {
          const header = headerRow[index].trim();
          if (header === '空间名称') rowData.spaceName = value;
          else if (header === '位置') rowData.location = value;
          else if (header === '面积') rowData.area = value;
          else if (header === '适用场景') rowData.applicableScene = value;
          else if (header === '空间用途') rowData.usage = value;
          else if (header === '状态') rowData.status = value;
          else if (header === '图片' && value && typeof value === 'string') {
            if (value.startsWith('http://') || value.startsWith('https://')) {
              images.push(value);
            } else if (value.startsWith('data:image/')) {
              images.push(value);
            }
          }
        }
      });

      if (rowData.spaceName) {
        importedData.push({
          ...rowData,
          id: spaces.length + importedData.length + 1,
          images: images.length > 0 ? images : [],
          creator: 'admin',
          createTime: new Date().toLocaleString('zh-CN'),
          updateTime: new Date().toLocaleString('zh-CN')
        });
      }
    });

    spaces.push(...importedData);
    
    res.json({ code: 200, message: '导入成功', data: { count: importedData.length } });
  } catch (error) {
    console.error('批量导入失败:', error);
    res.json({ code: 500, message: '导入失败，请检查文件格式' });
  }
});

app.get('/api/space/public/list', (req, res) => {
  res.json({
    code: 200,
    message: 'success',
    data: [
      { id: 1, spaceName: '摄影棚A区', location: '1号楼1层', area: '120㎡', applicableScene: '产品拍摄', usage: '专业摄影棚' },
      { id: 2, spaceName: '直播间1号', location: '1号楼2层', area: '80㎡', applicableScene: '直播带货', usage: '电商直播间' }
    ]
  });
});

app.get('/api/space/:id', (req, res) => {
  res.json({
    code: 200,
    message: 'success',
    data: {
      id: parseInt(req.params.id),
      spaceName: '摄影棚A区',
      location: '1号楼1层',
      area: '120㎡',
      applicableScene: '产品拍摄',
      usage: '专业摄影棚',
      rules: '使用前后请保持整洁',
      status: 1
    }
  });
});

// 物品管理接口（mock模式）
let items = [
  { id: 1, itemName: '索尼A7M4相机', itemCode: 'CAM-001', category: '拍摄设备', spec: '索尼A7M4', quantity: 2, status: 1, spaceId: 1 },
  { id: 2, itemName: '补光灯套装', itemCode: 'LGT-001', category: '灯光影音', spec: '600W LED', quantity: 5, status: 1, spaceId: 1 },
  { id: 3, itemName: '复古沙发', itemCode: 'PROP-001', category: '道具摆件', spec: '美式复古', quantity: 3, status: 2, spaceId: 3 },
  { id: 4, itemName: '投影仪', itemCode: 'EQP-001', category: '其他配件', spec: '4K投影', quantity: 1, status: 1, spaceId: 4 }
];

app.get('/api/item', (req, res) => {
  const validItems = items.filter(item => item.id && typeof item.id === 'number');
  
  const itemsWithSpace = validItems.map(item => {
    const space = spaces.find(s => s.id === item.spaceId);
    return {
      ...item,
      space: space ? { id: space.id, spaceName: space.spaceName } : null
    };
  });
  
  res.json({
    code: 200,
    message: 'success',
    data: {
      list: itemsWithSpace,
      total: itemsWithSpace.length,
      page: 1,
      pageSize: 10
    }
  });
});

app.delete('/api/item/:id', (req, res) => {
  const idParam = req.params.id;
  const ids = idParam.includes(',') ? idParam.split(',').map(Number) : [parseInt(idParam)];
  items = items.filter(i => !ids.includes(i.id));
  res.json({ code: 200, message: 'success', data: null });
});

app.post('/api/item/batch-import', async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ code: 400, message: '请选择文件' });
    }
    
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(req.file.path);
    const worksheet = workbook.getWorksheet(1);
    
    const importedItems = [];
    worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
      if (rowNumber === 1) return;
      
      const itemCode = row.getCell(1)?.value?.toString() || '';
      const itemName = row.getCell(2)?.value?.toString() || '';
      const category = row.getCell(3)?.value?.toString() || '';
      const spec = row.getCell(4)?.value?.toString() || '';
      const quantity = parseInt(row.getCell(5)?.value) || 1;
      const location = row.getCell(6)?.value?.toString() || '';
      
      if (itemName) {
        const newItem = {
          id: items.length + 1 + importedItems.length,
          itemName,
          itemCode: itemCode || `ITEM-${Date.now()}-${importedItems.length}`,
          category: category || '其他配件',
          spec,
          quantity,
          status: 1,
          space: { spaceName: location || '未分配' }
        };
        importedItems.push(newItem);
      }
    });
    
    items.push(...importedItems);
    fs.unlinkSync(req.file.path);
    
    res.json({ 
      code: 200, 
      message: '导入成功', 
      data: { count: importedItems.length } 
    });
  } catch (err) {
    console.error('批量导入失败:', err);
    if (req.file?.path) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
});

app.get('/api/item/categories', (req, res) => {
  res.json({
    code: 200,
    message: 'success',
    data: ['拍摄设备', '灯光影音', '道具摆件', '办公物资', '其他配件']
  });
});

app.post('/api/item', (req, res) => {
  const { spaceId, ...rest } = req.body;
  const newItem = {
    id: items.length + 1,
    ...rest,
    spaceId: spaceId || null
  };
  items.push(newItem);
  
  const space = spaceId ? spaces.find(s => s.id === spaceId) : null;
  res.json({
    code: 200,
    message: 'success',
    data: newItem
  });
});

app.put('/api/item/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = items.findIndex(i => i.id === id);
  if (index !== -1) {
    const { spaceId, ...rest } = req.body;
    items[index] = { 
      ...items[index], 
      ...rest, 
      spaceId: spaceId !== undefined ? spaceId : items[index].spaceId 
    };
    
    const space = items[index].spaceId ? spaces.find(s => s.id === items[index].spaceId) : null;
    res.json({
      code: 200,
      message: 'success',
      data: {
        ...items[index],
        space: space ? { id: space.id, spaceName: space.spaceName } : null
      }
    });
  } else {
    res.status(404).json({ code: 404, message: '物品不存在' });
  }
});

app.get('/api/item/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const item = items.find(i => i.id === id);
  if (item) {
    res.json({
      code: 200,
      message: 'success',
      data: item
    });
  } else {
    res.status(404).json({ code: 404, message: '物品不存在' });
  }
});

// 置换库存管理接口（mock模式）
let exchangeInventory = [
  { id: 1, itemId: 3, itemCode: 'PROP-001', itemName: '复古沙发', category: '道具摆件', status: 'pending', activityId: null, createTime: '2024-05-21 10:00:00' }
];

app.put('/api/item/:id/exchange', (req, res) => {
  const id = parseInt(req.params.id);
  const item = items.find(i => i.id === id);
  if (!item) {
    return res.status(404).json({ code: 404, message: '物品不存在' });
  }
  
  if (item.status === 4) {
    return res.status(400).json({ code: 400, message: '物品已处于置换状态' });
  }
  
  item.status = 4;
  
  const existing = exchangeInventory.find(inv => inv.itemId === id);
  if (!existing) {
    exchangeInventory.push({
      id: exchangeInventory.length + 1,
      itemId: item.id,
      itemCode: item.itemCode,
      itemName: item.itemName,
      category: item.category,
      status: 'pending',
      activityId: null,
      createTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
    });
  }
  
  res.json({ code: 200, message: 'success', data: { item, inventoryAdded: !existing } });
});

app.get('/api/exchange/inventory', (req, res) => {
  const { activityId, status } = req.query;
  let filtered = exchangeInventory;
  
  if (activityId === 'null') {
    filtered = filtered.filter(inv => inv.activityId === null);
  } else if (activityId) {
    filtered = filtered.filter(inv => inv.activityId === parseInt(activityId));
  }
  
  if (status) {
    filtered = filtered.filter(inv => inv.status === status);
  }
  
  res.json({
    code: 200,
    message: 'success',
    data: {
      list: filtered,
      total: filtered.length
    }
  });
});

app.put('/api/exchange/inventory/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const inventory = exchangeInventory.find(inv => inv.id === id);
  if (!inventory) {
    return res.status(404).json({ code: 404, message: '库存记录不存在' });
  }
  
  Object.assign(inventory, req.body);
  res.json({ code: 200, message: 'success', data: inventory });
});

app.delete('/api/exchange/inventory/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = exchangeInventory.findIndex(inv => inv.id === id);
  if (index === -1) {
    return res.status(404).json({ code: 404, message: '库存记录不存在' });
  }
  
  const inventory = exchangeInventory[index];
  exchangeInventory.splice(index, 1);
  
  const item = items.find(i => i.id === inventory.itemId);
  if (item && item.status === 4) {
    item.status = 2;
  }
  
  res.json({ code: 200, message: 'success', data: null });
});

app.post('/api/exchange/:id/add-items', (req, res) => {
  const activityId = parseInt(req.params.id);
  const { itemIds } = req.body;
  
  itemIds.forEach(itemId => {
    const inventory = exchangeInventory.find(inv => inv.itemId === itemId && inv.activityId === null);
    if (inventory) {
      inventory.activityId = activityId;
      inventory.status = 'assigned';
    }
  });
  
  res.json({ code: 200, message: 'success', data: { count: itemIds.length } });
});

// 当物品状态改变时自动从库存移除
app.put('/api/item/:id/remove-from-inventory', (req, res) => {
  const id = parseInt(req.params.id);
  const index = exchangeInventory.findIndex(inv => inv.itemId === id);
  if (index !== -1) {
    exchangeInventory.splice(index, 1);
  }
  res.json({ code: 200, message: 'success', data: null });
});

// 用户管理接口（mock模式）
let users = [
  { id: 1, username: '19967308382', nickname: '枫榕', status: 1, roleId: 1, role: { id: 1, roleName: '超级管理员', roleCode: 'super_admin', permissions: ['item:add', 'item:edit', 'item:delete', 'item:export', 'space:add', 'space:edit', 'space:delete', 'space:import', 'user:add', 'user:edit', 'user:delete', 'role:add', 'role:edit', 'role:delete'] } },
  { id: 2, username: '15158820420', nickname: '内容编辑员', status: 1, roleId: 2, role: { id: 2, roleName: '内容编辑员', roleCode: 'content_editor', permissions: ['item:add', 'item:edit', 'item:export'] } },
  { id: 3, username: 'staff', nickname: '内部员工', status: 1, roleId: 3, role: { id: 3, roleName: '内部员工', roleCode: 'internal_staff', permissions: [] } }
];
let userIdCounter = 4;

app.get('/api/sys/user', (req, res) => {
  res.json({
    code: 200,
    message: 'success',
    data: {
      list: users,
      total: users.length,
      page: 1,
      pageSize: 10
    }
  });
});

app.post('/api/sys/user', (req, res) => {
  const { username, nickname, roleId, status } = req.body;
  const existUser = users.find(u => u.username === username);
  if (existUser) {
    return res.status(400).json({ code: 400, message: '用户名已存在' });
  }
  const newUser = {
    id: userIdCounter++,
    username,
    nickname: nickname || username,
    status: status !== undefined ? status : 1,
    roleId: roleId || 2,
    role: { roleName: roleId === 1 ? '超级管理员' : roleId === 2 ? '内容编辑员' : '内部员工' }
  };
  users.push(newUser);
  res.json({ code: 200, message: '创建成功', data: newUser });
});

app.put('/api/sys/user/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = users.findIndex(u => u.id === id);
  if (index === -1) {
    return res.status(404).json({ code: 404, message: '用户不存在' });
  }
  const { username, nickname, roleId, status } = req.body;
  if (username && username !== users[index].username) {
    const existUser = users.find(u => u.username === username);
    if (existUser) {
      return res.status(400).json({ code: 400, message: '用户名已存在' });
    }
    users[index].username = username;
  }
  if (nickname !== undefined) users[index].nickname = nickname;
  if (roleId !== undefined) {
    users[index].roleId = roleId;
    users[index].role = { roleName: roleId === 1 ? '超级管理员' : roleId === 2 ? '内容编辑员' : '内部员工' };
  }
  if (status !== undefined) users[index].status = status;
  res.json({ code: 200, message: '更新成功', data: users[index] });
});

app.delete('/api/sys/user/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = users.findIndex(u => u.id === id);
  if (index === -1) {
    return res.status(404).json({ code: 404, message: '用户不存在' });
  }
  if (users[index].username === 'admin') {
    return res.status(400).json({ code: 400, message: '不能删除超级管理员' });
  }
  users.splice(index, 1);
  res.json({ code: 200, message: '删除成功', data: null });
});

app.put('/api/sys/user/:id/disable', (req, res) => {
  const id = parseInt(req.params.id);
  const index = users.findIndex(u => u.id === id);
  if (index === -1) {
    return res.status(404).json({ code: 404, message: '用户不存在' });
  }
  if (users[index].username === 'admin') {
    return res.status(400).json({ code: 400, message: '不能禁用超级管理员' });
  }
  const { status } = req.body;
  users[index].status = status;
  res.json({ code: 200, message: status === 1 ? '启用成功' : '禁用成功', data: users[index] });
});

app.put('/api/sys/user/:id/reset-pwd', (req, res) => {
  const id = parseInt(req.params.id);
  const index = users.findIndex(u => u.id === id);
  if (index === -1) {
    return res.status(404).json({ code: 404, message: '用户不存在' });
  }
  res.json({ code: 200, message: '密码重置成功', data: null });
});

// 角色管理接口（mock模式）
let roles = [
  { 
    id: 1, 
    roleName: '超级管理员', 
    roleCode: 'super_admin', 
    description: '最高权限', 
    permissions: [
      'space:view', 'space:add', 'space:edit', 'space:delete', 'space:import',
      'item:view', 'item:add', 'item:edit', 'item:delete', 'item:export',
      'exchange:view', 'exchange:add', 'exchange:edit', 'exchange:delete', 'exchange:publish', 'exchange:inventory:view',
      'plan:view', 'plan:add', 'plan:edit', 'plan:delete', 'plan:top',
      'calendar:view', 'calendar:add', 'calendar:edit', 'calendar:delete', 'calendar:complete', 'calendar:clear',
      'user:view', 'user:add', 'user:edit', 'user:delete',
      'role:view', 'role:add', 'role:edit', 'role:delete',
      'log:view'
    ] 
  },
  { 
    id: 2, 
    roleName: '内容编辑员', 
    roleCode: 'content_editor', 
    description: '内容编辑', 
    permissions: [
      'space:view', 'space:add', 'space:edit',
      'item:view', 'item:add', 'item:edit', 'item:export',
      'exchange:view', 'exchange:add', 'exchange:edit', 'exchange:publish',
      'plan:view', 'plan:add', 'plan:edit',
      'calendar:view', 'calendar:add', 'calendar:edit', 'calendar:complete'
    ] 
  },
  { 
    id: 3, 
    roleName: '内部员工', 
    roleCode: 'internal_staff', 
    description: '仅查看', 
    permissions: [
      'space:view', 'item:view', 'exchange:view', 'plan:view', 'calendar:view'
    ] 
  }
];

app.get('/api/sys/role', (req, res) => {
  res.json({
    code: 200,
    message: 'success',
    data: roles
  });
});

app.get('/api/sys/role/permissions', (req, res) => {
  const permissions = [
    { code: 'space:view', name: '空间管理-查看', module: '空间管理' },
    { code: 'space:add', name: '空间管理-新增', module: '空间管理' },
    { code: 'space:edit', name: '空间管理-编辑', module: '空间管理' },
    { code: 'space:delete', name: '空间管理-删除', module: '空间管理' },
    { code: 'space:import', name: '空间管理-批量导入', module: '空间管理' },

    { code: 'item:view', name: '物品管理-查看', module: '物品管理' },
    { code: 'item:add', name: '物品管理-新增', module: '物品管理' },
    { code: 'item:edit', name: '物品管理-编辑', module: '物品管理' },
    { code: 'item:delete', name: '物品管理-删除', module: '物品管理' },
    { code: 'item:export', name: '物品管理-导出', module: '物品管理' },

    { code: 'exchange:view', name: '旧物活动-查看', module: '旧物活动' },
    { code: 'exchange:add', name: '旧物活动-新增', module: '旧物活动' },
    { code: 'exchange:edit', name: '旧物活动-编辑', module: '旧物活动' },
    { code: 'exchange:delete', name: '旧物活动-删除', module: '旧物活动' },
    { code: 'exchange:publish', name: '旧物活动-发布/下架', module: '旧物活动' },
    { code: 'exchange:inventory:view', name: '置换库存-查看', module: '旧物活动' },

    { code: 'plan:view', name: '空间方案-查看', module: '空间方案' },
    { code: 'plan:add', name: '空间方案-新增', module: '空间方案' },
    { code: 'plan:edit', name: '空间方案-编辑', module: '空间方案' },
    { code: 'plan:delete', name: '空间方案-删除', module: '空间方案' },
    { code: 'plan:top', name: '空间方案-置顶控制', module: '空间方案' },

    { code: 'calendar:view', name: '日历运维-查看', module: '日历运维' },
    { code: 'calendar:add', name: '日历运维-新增任务', module: '日历运维' },
    { code: 'calendar:edit', name: '日历运维-编辑任务', module: '日历运维' },
    { code: 'calendar:delete', name: '日历运维-删除任务', module: '日历运维' },
    { code: 'calendar:complete', name: '日历运维-标记完成', module: '日历运维' },
    { code: 'calendar:clear', name: '日历运维-一键清除', module: '日历运维' },

    { code: 'user:view', name: '用户管理-查看', module: '系统管理' },
    { code: 'user:add', name: '用户管理-新增', module: '系统管理' },
    { code: 'user:edit', name: '用户管理-编辑', module: '系统管理' },
    { code: 'user:delete', name: '用户管理-删除', module: '系统管理' },
    
    { code: 'role:view', name: '角色管理-查看', module: '系统管理' },
    { code: 'role:add', name: '角色管理-新增', module: '系统管理' },
    { code: 'role:edit', name: '角色管理-编辑', module: '系统管理' },
    { code: 'role:delete', name: '角色管理-删除', module: '系统管理' },

    { code: 'log:view', name: '操作日志-查看', module: '系统管理' }
  ];
  res.json({
    code: 200,
    message: 'success',
    data: permissions
  });
});

app.post('/api/sys/role', (req, res) => {
  const { roleName, roleCode, description, permissions } = req.body;
  const existRole = roles.find(r => r.roleCode === roleCode);
  if (existRole) {
    return res.status(400).json({ code: 400, message: '角色编码已存在' });
  }
  const newRole = {
    id: roles.length + 1,
    roleName,
    roleCode,
    description: description || '',
    permissions: permissions || []
  };
  roles.push(newRole);
  res.json({ code: 200, message: '创建成功', data: newRole });
});

app.put('/api/sys/role/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = roles.findIndex(r => r.id === id);
  if (index === -1) {
    return res.status(404).json({ code: 404, message: '角色不存在' });
  }
  const { roleName, description, permissions } = req.body;
  roles[index] = {
    ...roles[index],
    roleName: roleName || roles[index].roleName,
    description: description !== undefined ? description : roles[index].description,
    permissions: permissions !== undefined ? permissions : roles[index].permissions
  };
  res.json({ code: 200, message: '更新成功', data: roles[index] });
});

app.delete('/api/sys/role/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = roles.findIndex(r => r.id === id);
  if (index === -1) {
    return res.status(404).json({ code: 404, message: '角色不存在' });
  }
  const protectedRoles = ['super_admin', 'content_editor', 'internal_staff'];
  if (protectedRoles.includes(roles[index].roleCode)) {
    return res.status(400).json({ code: 400, message: '系统预设角色不能删除' });
  }
  roles.splice(index, 1);
  res.json({ code: 200, message: '删除成功', data: null });
});

// ========== 旧物活动模块 ==========

let activities = [
  {
    id: 1,
    title: '复古市集·旧物狂欢节',
    coverImage: 'https://picsum.photos/800/600?random=1',
    activityTime: '2024-03-15 10:00',
    tags: '复古,文创,手作',
    concept: '穿越时光的复古体验，让旧物重焕新生',
    slogan: '旧时光，新故事',
    summary: '一场关于旧物的狂欢派对',
    status: 1,
    creator: 'admin',
    createTime: '2024-03-01 10:00:00',
    updateTime: '2024-03-10 14:00:00',
    publisher: 'admin',
    publishTime: '2024-03-10 14:00:00'
  },
  {
    id: 2,
    title: '春日置换·旧物也疯狂',
    coverImage: 'https://picsum.photos/800/600?random=2',
    activityTime: '2024-04-20 14:00',
    tags: '置换,环保,交流',
    concept: '绿色环保，物尽其用',
    slogan: '你的闲置，我的宝贝',
    summary: '用闲置物品交换你需要的东西',
    status: 1,
    creator: 'admin',
    createTime: '2024-04-01 10:00:00',
    updateTime: '2024-04-15 16:00:00',
    publisher: 'admin',
    publishTime: '2024-04-15 16:00:00'
  },
  {
    id: 3,
    title: '怀旧之夜·复古主题展',
    coverImage: 'https://picsum.photos/800/600?random=3',
    activityTime: '2024-05-01 18:00',
    tags: '怀旧,展览,互动',
    concept: '重温经典，感受岁月的魅力',
    slogan: '时光倒流，回忆重现',
    summary: '一场怀旧主题的视觉盛宴',
    status: 0,
    creator: 'admin',
    createTime: '2024-04-20 10:00:00',
    updateTime: '2024-04-25 10:00:00'
  }
];
let activityIdCounter = 4;

// 获取活动列表
app.get('/api/exchange', (req, res) => {
  const { page = 1, pageSize = 10, status, keyword } = req.query;

  let filtered = [...activities];
  if (status !== undefined && status !== '') {
    filtered = filtered.filter(a => a.status === parseInt(status));
  }
  if (keyword) {
    filtered = filtered.filter(a => a.title.includes(keyword) || a.slogan.includes(keyword));
  }

  res.json({
    code: 200,
    message: 'success',
    data: {
      list: filtered.slice((page - 1) * pageSize, page * pageSize),
      total: filtered.length,
      page: parseInt(page),
      pageSize: parseInt(pageSize)
    }
  });
});

app.delete('/api/exchange/:id', (req, res) => {
  const idParam = req.params.id;
  const ids = idParam.includes(',') ? idParam.split(',').map(Number) : [parseInt(idParam)];
  activities = activities.filter(a => !ids.includes(a.id));
  res.json({ code: 200, message: 'success', data: null });
});

app.post('/api/exchange', (req, res) => {
  const { title, slogan, activityTime, tags, coverImages, concept, summary, status } = req.body;
  const newActivity = {
    id: activityIdCounter++,
    title,
    slogan,
    activityTime,
    tags,
    coverImages,
    coverImage: coverImages && coverImages.length > 0 ? coverImages[0] : '',
    concept,
    summary,
    status: status || 0,
    creator: 'admin',
    createTime: new Date().toLocaleString('zh-CN'),
    updateTime: new Date().toLocaleString('zh-CN')
  };
  activities.push(newActivity);
  res.json({ code: 200, message: 'success', data: newActivity });
});

app.put('/api/exchange/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const activityIndex = activities.findIndex(a => a.id === id);
  if (activityIndex === -1) {
    return res.status(404).json({ code: 404, message: '活动不存在' });
  }
  const activity = activities[activityIndex];
  const isPublishing = activity.status === 0 && req.body.status === 1;
  
  activities[activityIndex] = {
    ...activity,
    ...req.body,
    updateTime: new Date().toLocaleString('zh-CN'),
    ...(isPublishing ? { 
      publisher: 'admin',
      publishTime: new Date().toLocaleString('zh-CN')
    } : {})
  };
  res.json({ code: 200, message: 'success', data: activities[activityIndex] });
});

app.put('/api/exchange/:id/publish', (req, res) => {
  const id = parseInt(req.params.id);
  const activityIndex = activities.findIndex(a => a.id === id);
  if (activityIndex === -1) {
    return res.status(404).json({ code: 404, message: '活动不存在' });
  }
  activities[activityIndex] = {
    ...activities[activityIndex],
    status: 1,
    publisher: 'admin',
    publishTime: new Date().toLocaleString('zh-CN'),
    updateTime: new Date().toLocaleString('zh-CN')
  };
  res.json({ code: 200, message: 'success', data: activities[activityIndex] });
});

app.put('/api/exchange/:id/unpublish', (req, res) => {
  const id = parseInt(req.params.id);
  const activityIndex = activities.findIndex(a => a.id === id);
  if (activityIndex === -1) {
    return res.status(404).json({ code: 404, message: '活动不存在' });
  }
  activities[activityIndex] = {
    ...activities[activityIndex],
    status: 0,
    updateTime: new Date().toLocaleString('zh-CN')
  };
  res.json({ code: 200, message: 'success', data: activities[activityIndex] });
});

app.post('/api/exchange/batch-import', (req, res) => {
  res.json({ code: 200, message: 'success', data: { count: 2 } });
});

// 获取对外活动列表
app.get('/api/exchange/public/list', (req, res) => {
  const activities = [
    {
      id: 1,
      title: '复古市集·旧物狂欢节',
      coverImage: 'https://picsum.photos/800/600?random=1',
      activityTime: '2024-03-15 10:00',
      tags: '复古,文创,手作',
      slogan: '旧时光，新故事',
      concept: '穿越时光的复古体验，让旧物重焕新生'
    },
    {
      id: 2,
      title: '春日置换·旧物也疯狂',
      coverImage: 'https://picsum.photos/800/600?random=2',
      activityTime: '2024-04-20 14:00',
      tags: '置换,环保,交流',
      slogan: '你的闲置，我的宝贝',
      concept: '以物换物，让闲置物品找到新主人'
    }
  ];
  res.json({ code: 200, message: 'success', data: activities });
});

// 获取活动详情
app.get('/api/exchange/:id', (req, res) => {
  const activities = {
    1: {
      id: 1,
      title: '复古市集·旧物狂欢节',
      coverImage: 'https://picsum.photos/800/600?random=1',
      activityTime: '2024-03-15 10:00',
      tags: '复古,文创,手作',
      concept: '穿越时光的复古体验，让旧物重焕新生',
      slogan: '旧时光，新故事',
      summary: '一场关于旧物的狂欢派对。我们收集了来自各个年代的复古物件，从70年代的唱片机到00年代的玩具手办，每一件物品都有它独特的故事和温度。',
      status: 1
    },
    2: {
      id: 2,
      title: '春日置换·旧物也疯狂',
      coverImage: 'https://picsum.photos/800/600?random=2',
      activityTime: '2024-04-20 14:00',
      tags: '置换,环保,交流',
      concept: '以物换物，让闲置物品找到新主人',
      slogan: '你的闲置，我的宝贝',
      summary: '低碳环保的置换活动，让闲置物品重新流通',
      status: 1
    },
    3: {
      id: 3,
      title: '怀旧之夜·复古主题展',
      coverImage: 'https://picsum.photos/800/600?random=3',
      activityTime: '2024-05-01 18:00',
      tags: '怀旧,展览,互动',
      concept: '重现80年代经典场景',
      slogan: '时光倒流，回忆重现',
      summary: '沉浸式复古体验',
      status: 0
    }
  };
  const activity = activities[req.params.id];
  if (activity) {
    res.json({ code: 200, message: 'success', data: activity });
  } else {
    res.status(404).json({ code: 404, message: '活动不存在' });
  }
});

// 获取旧物清单
app.get('/api/exchange-item/:activityId', (req, res) => {
  const items = {
    1: [
      { id: 1, itemName: '老式收音机', images: ['https://picsum.photos/400/300?random=10'], story: '80年代的经典收音机，还能正常使用', highlight: true },
      { id: 2, itemName: '复古打字机', images: ['https://picsum.photos/400/300?random=11'], story: '来自60年代的机械打字机', highlight: false },
      { id: 3, itemName: '老上海手表', images: ['https://picsum.photos/400/300?random=12'], story: '父亲留下的珍贵纪念', highlight: true }
    ],
    2: [
      { id: 4, itemName: '二手相机', images: ['https://picsum.photos/400/300?random=13'], story: '闲置的单反相机', highlight: false },
      { id: 5, itemName: '旧书籍', images: ['https://picsum.photos/400/300?random=14'], story: '经典文学作品收藏', highlight: true }
    ]
  };
  res.json({
    code: 200,
    message: 'success',
    data: items[req.params.activityId] || []
  });
});

// ========== 空间方案模块 ==========

let plans = [
  {
    id: 1,
    planName: '现代简约风摄影棚',
    space: { id: 1, spaceName: '摄影棚A区' },
    category: 'fixed',
    designTime: '2024-01-15',
    layoutDesc: '采用大面积白色背景，搭配原木色道具柜',
    softMatch: '北欧风格窗帘、绿植点缀',
    designIdea: '营造纯净、自然的拍摄氛围',
    images: [
      'https://picsum.photos/800/600?random=20',
      'https://picsum.photos/800/600?random=23',
      'https://picsum.photos/800/600?random=24'
    ],
    isTop: 1,
    status: 1,
    create_time: '2024-01-15 10:00:00'
  },
  {
    id: 2,
    planName: 'INS风直播间布置',
    space: { id: 2, spaceName: '直播间1号' },
    category: 'fixed',
    designTime: '2024-02-20',
    layoutDesc: '粉色系背景墙，配合金色装饰',
    softMatch: 'ins风地毯、创意摆件',
    designIdea: '打造温馨浪漫的直播氛围',
    images: ['https://picsum.photos/800/600?random=21'],
    isTop: 0,
    status: 1,
    create_time: '2024-02-20 10:00:00'
  },
  {
    id: 3,
    planName: '复古仓库风场景',
    space: { id: 3, spaceName: '道具仓库' },
    category: 'temporary',
    designTime: '2024-03-10',
    layoutDesc: '红砖墙、水泥地、老木架',
    softMatch: '复古家具、怀旧摆件',
    designIdea: '营造复古工业风的拍摄场景',
    images: ['https://picsum.photos/800/600?random=22'],
    isTop: 0,
    status: 1,
    create_time: '2024-03-10 10:00:00'
  }
];
let planIdCounter = 4;

// 获取方案列表
app.get('/api/plan', (req, res) => {
  const { page = 1, pageSize = 10, category, status, keyword } = req.query;

  let filtered = [...plans];
  if (category) filtered = filtered.filter(p => p.category === category);
  if (status !== undefined && status !== '') {
    const statusNum = parseInt(status);
    if (!isNaN(statusNum)) {
      filtered = filtered.filter(p => p.status === statusNum);
    }
  }
  if (keyword) filtered = filtered.filter(p => p.planName.includes(keyword));

  res.json({
    code: 200,
    message: 'success',
    data: {
      list: filtered.slice((page - 1) * pageSize, page * pageSize),
      total: filtered.length,
      page: parseInt(page),
      pageSize: parseInt(pageSize)
    }
  });
});

app.delete('/api/plan/:id', (req, res) => {
  const idParam = req.params.id;
  const ids = idParam.includes(',') ? idParam.split(',').map(Number) : [parseInt(idParam)];
  plans = plans.filter(p => !ids.includes(p.id));
  res.json({ code: 200, message: 'success', data: null });
});

app.post('/api/plan', (req, res) => {
  const { planName, spaceId, category, designTime, images, layoutDesc, softMatch, designIdea, status } = req.body;
  const space = spaces.find(s => s.id === spaceId);
  let imagesArray = [];
  if (Array.isArray(images)) {
    imagesArray = images.filter(img => img && img.trim());
  } else if (typeof images === 'string') {
    imagesArray = images.split(',').filter(img => img.trim());
  }
  const newPlan = {
    id: planIdCounter++,
    planName,
    space: space ? { id: space.id, spaceName: space.spaceName } : null,
    category: category || 'fixed',
    designTime,
    images: imagesArray,
    layoutDesc,
    softMatch,
    designIdea,
    isTop: 0,
    status: status || 1,
    create_time: new Date().toISOString(),
    update_time: new Date().toISOString()
  };
  plans.push(newPlan);
  res.json({ code: 200, message: 'success', data: newPlan });
});

app.put('/api/plan/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const planIndex = plans.findIndex(p => p.id === id);
  if (planIndex === -1) {
    return res.status(404).json({ code: 404, message: '方案不存在' });
  }
  const { planName, spaceId, category, designTime, images, layoutDesc, softMatch, designIdea, status, isTop } = req.body;
  const space = spaces.find(s => s.id === spaceId);
  let imagesArray = plans[planIndex].images;
  if (images !== undefined) {
    if (Array.isArray(images)) {
      imagesArray = images.filter(img => img && img.trim());
    } else if (typeof images === 'string') {
      imagesArray = images.split(',').filter(img => img.trim());
    }
  }
  plans[planIndex] = {
    ...plans[planIndex],
    planName,
    space: space ? { id: space.id, spaceName: space.spaceName } : plans[planIndex].space,
    category: category || plans[planIndex].category,
    designTime,
    images: imagesArray,
    layoutDesc,
    softMatch,
    designIdea,
    status: status !== undefined ? status : plans[planIndex].status,
    isTop: isTop !== undefined ? isTop : plans[planIndex].isTop,
    update_time: new Date().toISOString()
  };
  res.json({ code: 200, message: 'success', data: plans[planIndex] });
});

app.post('/api/plan/batch-import', (req, res) => {
  res.json({ code: 200, message: 'success', data: { count: 3 } });
});

app.put('/api/plan/:id/top', (req, res) => {
  const id = parseInt(req.params.id);
  const plan = plans.find(p => p.id === id);
  if (!plan) {
    return res.status(404).json({ code: 404, message: '方案不存在' });
  }
  plan.isTop = plan.isTop === 1 ? 0 : 1;
  plan.update_time = new Date().toISOString();
  res.json({ code: 200, message: 'success', data: plan });
});

// 获取对外方案列表
app.get('/api/plan/public/list', (req, res) => {
  const plans = [
    {
      id: 1,
      planName: '现代简约风摄影棚',
      space: { id: 1, spaceName: '摄影棚A区' },
      category: 'fixed',
      designTime: '2024-01-15',
      layoutDesc: '采用大面积白色背景，搭配原木色道具柜',
      images: ['https://picsum.photos/800/600?random=20'],
      isTop: 1
    },
    {
      id: 2,
      planName: 'INS风直播间布置',
      space: { id: 2, spaceName: '直播间1号' },
      category: 'fixed',
      designTime: '2024-02-20',
      layoutDesc: '粉色系背景墙，配合金色装饰',
      images: ['https://picsum.photos/800/600?random=21'],
      isTop: 0
    }
  ];
  res.json({ code: 200, message: 'success', data: plans });
});

// 获取方案详情
app.get('/api/plan/:id', (req, res) => {
  const plans = {
    1: {
      id: 1,
      planName: '现代简约风摄影棚',
      space: { id: 1, spaceName: '摄影棚A区' },
      category: 'fixed',
      designTime: '2024-01-15',
      layoutDesc: '采用大面积白色背景，搭配原木色道具柜，营造纯净、自然的拍摄氛围',
      softMatch: '北欧风格窗帘、绿植点缀',
      designIdea: '整体设计以简约为主，突出主体，避免背景过于繁杂',
      images: [
        'https://picsum.photos/800/600?random=20',
        'https://picsum.photos/800/600?random=23'
      ],
      isTop: 1,
      status: 1
    },
    112: {
      id: 112,
      planName: '112',
      space: { id: 1, spaceName: '摄影棚A区' },
      category: 'fixed',
      designTime: '2026-05-22',
      layoutDesc: '313213',
      softMatch: '13123',
      designIdea: '1312312',
      images: [
        'uploads/image1.png',
        'uploads/image2.jpg',
        'uploads/image3.png'
      ],
      isTop: 0,
      status: 1
    },
    2: {
      id: 2,
      planName: 'INS风直播间布置',
      space: { id: 2, spaceName: '直播间1号' },
      category: 'fixed',
      designTime: '2024-02-20',
      layoutDesc: '粉色系背景墙，配合金色装饰',
      softMatch: 'ins风地毯、创意摆件',
      designIdea: '打造温馨浪漫的直播氛围',
      images: ['https://picsum.photos/800/600?random=21'],
      isTop: 0,
      status: 1
    }
  };
  const plan = plans[req.params.id];
  if (plan) {
    res.json({ code: 200, message: 'success', data: plan });
  } else {
    res.status(404).json({ code: 404, message: '方案不存在' });
  }
});

// ========== 日历运维模块 ==========

let calendarTasks = [
  { id: 1, date: '2024-05-20', time: '09:00', title: '摄影棚设备维护', description: '检查相机、灯光设备状态', taskType: 'maintenance', assignee: '张三', recurrence: 'weekly', completed: 1 },
  { id: 2, date: '2024-05-21', time: '14:00', title: '直播间直播准备', description: '准备直播道具和背景布置', taskType: 'event', assignee: '李四', recurrence: 'none', completed: 0 },
  { id: 3, date: '2024-05-21', time: '10:00', title: '周例会', description: '每周工作汇报', taskType: 'normal', assignee: '全员', recurrence: 'weekly', completed: 0 },
  { id: 4, date: '2024-05-22', time: '15:00', title: '紧急设备维修', description: '投影仪故障维修', taskType: 'urgent', assignee: '王五', recurrence: 'none', completed: 0 },
  { id: 5, date: '2024-05-25', time: '09:00', title: '摄影棚设备维护', description: '检查相机、灯光设备状态', taskType: 'maintenance', assignee: '张三', recurrence: 'weekly', completed: 0 },
  { id: 6, date: '2024-05-28', time: '14:00', title: '活动彩排', description: '复古市集活动彩排', taskType: 'event', assignee: '全体', recurrence: 'none', completed: 0 }
];

let taskIdCounter = 7;

app.get('/api/calendar', (req, res) => {
  const { year, month } = req.query;
  const tasks = calendarTasks.filter(task => {
    const taskYear = task.date.split('-')[0];
    const taskMonth = task.date.split('-')[1];
    return taskYear === year && taskMonth === String(month).padStart(2, '0');
  });
  res.json({ code: 200, message: 'success', data: tasks });
});

app.post('/api/calendar', (req, res) => {
  const { date, time, title, description, taskType, assignee, recurrence, recurrenceScope } = req.body;
  const recType = recurrence || 'none';
  const scope = recurrenceScope || 'single';
  const newTasks = [];
  let currentDate = new Date(date);
  
  // 生成组ID，用于关联修改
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
    newTasks.push({
      id: taskIdCounter++,
      date: currentDate.toISOString().split('T')[0],
      time: time || '',
      title,
      description: description || '',
      taskType: taskType || 'normal',
      assignee: assignee || '',
      recurrence: recType,
      groupId: groupId, // 记录组ID
      completed: 0
    });

    if (recType === 'weekly') {
      currentDate.setDate(currentDate.getDate() + 7);
    } else if (recType === 'monthly') {
      currentDate.setMonth(currentDate.getMonth() + 1);
    }
  }

  calendarTasks.push(...newTasks);
  res.json({ code: 200, message: 'success', data: newTasks });
});

app.put('/api/calendar/:id/complete', (req, res) => {
  const task = calendarTasks.find(t => t.id === parseInt(req.params.id));
  if (task) {
    task.completed = task.completed === 1 ? 0 : 1;
    res.json({ code: 200, message: 'success', data: task });
  } else {
    res.status(404).json({ code: 404, message: '任务不存在' });
  }
});

app.put('/api/calendar/:id', (req, res) => {
  const taskId = parseInt(req.params.id);
  const taskIndex = calendarTasks.findIndex(t => t.id === taskId);
  
  if (taskIndex !== -1) {
    const originalTask = calendarTasks[taskIndex];
    const { updateFollowing, ...updateData } = req.body;
    
    // 如果需要更新后续任务且该任务属于某个组
    if (updateFollowing && originalTask.groupId) {
      const targetDate = originalTask.date;
      const groupId = originalTask.groupId;
      
      // 遍历所有任务，更新同组且日期在后的任务
      calendarTasks = calendarTasks.map(t => {
        if (t.groupId === groupId && t.date >= targetDate) {
          // 只更新内容字段，保持日期、ID等不变
          return {
            ...t,
            title: updateData.title !== undefined ? updateData.title : t.title,
            time: updateData.time !== undefined ? updateData.time : t.time,
            taskType: updateData.taskType !== undefined ? updateData.taskType : t.taskType,
            assignee: updateData.assignee !== undefined ? updateData.assignee : t.assignee,
            description: updateData.description !== undefined ? updateData.description : t.description
          };
        }
        return t;
      });
      
      res.json({ code: 200, message: '成功同步修改后续任务', data: calendarTasks.find(t => t.id === taskId) });
    } else {
      // 仅更新当前任务
      Object.assign(originalTask, updateData);
      res.json({ code: 200, message: '更新成功', data: originalTask });
    }
  } else {
    res.status(404).json({ code: 404, message: '任务不存在' });
  }
});

app.delete('/api/calendar/clear-all', (req, res) => {
  const { year } = req.query;
  if (!year) {
    return res.status(400).json({ code: 400, message: '请提供年份' });
  }
  const beforeCount = calendarTasks.length;
  calendarTasks = calendarTasks.filter(task => {
    return task.date.split('-')[0] !== year;
  });
  const deletedCount = beforeCount - calendarTasks.length;
  res.json({ code: 200, message: `成功清除 ${year} 年共 ${deletedCount} 条任务`, data: { deletedCount } });
});

app.delete('/api/calendar/:id', (req, res) => {
  const idParam = req.params.id;
  const ids = idParam.includes(',') ? idParam.split(',').map(Number) : [parseInt(idParam)];
  calendarTasks = calendarTasks.filter(t => !ids.includes(t.id));
  res.json({ code: 200, message: 'success', data: null });
});

app.post('/api/calendar/batch-import', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.json({ code: 400, message: '请选择要上传的文件' });
  }
  
  const taskTypeMap = { '常规任务': 'normal', '维护任务': 'maintenance', '活动任务': 'event', '紧急任务': 'urgent' };
  const recurrenceMap = { '不重复': 'none', '每周': 'weekly', '每月': 'monthly' };
  
  const importedTasks = [
    { id: Date.now(), title: '月度设备检查', date: '2024-05-25', time: '09:00', taskType: 'maintenance', assignee: '张三', description: '检查所有摄影设备', recurrence: 'monthly', completed: 0 },
    { id: Date.now() + 1, title: '团队周会', date: '2024-05-27', time: '14:00', taskType: 'normal', assignee: '李四', description: '每周例会', recurrence: 'weekly', completed: 0 },
    { id: Date.now() + 2, title: '活动准备', date: '2024-05-30', time: '10:00', taskType: 'event', assignee: '王五', description: '准备周末活动', recurrence: 'none', completed: 0 }
  ];
  
  calendarTasks.push(...importedTasks);
  
  fs.unlinkSync(req.file.path);
  res.json({ code: 200, message: 'success', data: { count: importedTasks.length } });
});

// ========== 数据导出模块 ==========

app.get('/api/export/items', (req, res) => {
  const items = [
    { itemCode: 'CAM-001', itemName: '索尼A7M4相机', category: '拍摄设备', spec: '索尼A7M4', quantity: 2, location: '摄影棚A区', status: '在用' },
    { itemCode: 'LGT-001', itemName: '补光灯套装', category: '灯光影音', spec: '600W LED', quantity: 5, location: '摄影棚A区', status: '在用' },
    { itemCode: 'PROP-001', itemName: '复古沙发', category: '道具摆件', spec: '美式复古', quantity: 3, location: '道具仓库', status: '闲置' },
    { itemCode: 'EQP-001', itemName: '投影仪', category: '其他配件', spec: '4K投影', quantity: 1, location: '办公区', status: '在用' }
  ];
  const filename = encodeURIComponent(`物品台账_${new Date().toISOString().split('T')[0]}.csv`);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"; filename*=UTF-8''${filename}`);
  const header = ['物品编号', '物品名称', '物品类别', '规格型号', '数量', '存放位置', '状态'];
  const rows = items.map(item => [item.itemCode, item.itemName, item.category, item.spec, item.quantity, item.location, item.status]);
  const csv = [header, ...rows].map(row => row.join(',')).join('\n');
  res.send(`\uFEFF${csv}`);
});

app.get('/api/export/spaces', async (req, res) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('空间列表');
  
  worksheet.columns = [
    { header: '空间名称', key: 'spaceName', width: 20 },
    { header: '位置', key: 'location', width: 15 },
    { header: '面积', key: 'area', width: 10 },
    { header: '适用场景', key: 'applicableScene', width: 15 },
    { header: '空间用途', key: 'usage', width: 20 },
    { header: '图片1', key: 'image1', width: 20 },
    { header: '图片2', key: 'image2', width: 20 },
    { header: '图片3', key: 'image3', width: 20 },
    { header: '图片4', key: 'image4', width: 20 },
    { header: '图片5', key: 'image5', width: 20 },
    { header: '状态', key: 'status', width: 10 }
  ];
  
  let rowNum = 2;
  for (const space of spaces) {
    worksheet.addRow({
      spaceName: space.spaceName || '-',
      location: space.location || '-',
      area: space.area || '-',
      applicableScene: space.applicableScene || '-',
      usage: space.usage || '-',
      status: space.status === 1 ? '显示' : '隐藏'
    });
    
    worksheet.getRow(rowNum).height = 100;
    
    const images = Array.isArray(space.images) ? space.images : [];
    
    for (let i = 0; i < images.length && i < 5; i++) {
      const imgUrl = images[i];
      if (imgUrl) {
        await insertImageToCell(worksheet, rowNum, 6 + i, imgUrl, 120, 100);
      }
    }
    rowNum++;
  }
  
  const filename = `空间列表_${new Date().toISOString().split('T')[0]}.xlsx`;
  const encodedFilename = encodeURIComponent(filename);
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="${encodedFilename}"; filename*=UTF-8''${encodedFilename}`);
  
  await workbook.xlsx.write(res);
  res.end();
});

app.get('/api/export/activities', async (req, res) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('旧物活动');
  
  worksheet.columns = [
    { header: '活动标题', key: 'title', width: 25 },
    { header: '活动口号', key: 'slogan', width: 25 },
    { header: '活动时间', key: 'activityTime', width: 20 },
    { header: '活动标签', key: 'tags', width: 20 },
    { header: '创建者', key: 'creator', width: 12 },
    { header: '创建时间', key: 'createTime', width: 20 },
    { header: '发布人', key: 'publisher', width: 12 },
    { header: '发布时间', key: 'publishTime', width: 20 },
    { header: '封面1', key: 'coverImage1', width: 20 },
    { header: '封面2', key: 'coverImage2', width: 20 },
    { header: '封面3', key: 'coverImage3', width: 20 },
    { header: '封面4', key: 'coverImage4', width: 20 },
    { header: '封面5', key: 'coverImage5', width: 20 },
    { header: '活动理念', key: 'concept', width: 35 },
    { header: '活动简介', key: 'summary', width: 40 },
    { header: '活动状态', key: 'status', width: 12 }
  ];
  
  let rowNum = 2;
  for (const activity of activities) {
    worksheet.addRow({
      title: activity.title || '-',
      slogan: activity.slogan || '-',
      activityTime: activity.activityTime || '-',
      tags: activity.tags || '-',
      creator: activity.creator || '-',
      createTime: activity.createTime || '-',
      publisher: activity.publisher || '-',
      publishTime: activity.publishTime || '-',
      concept: activity.concept || '-',
      summary: activity.summary || '-',
      status: activity.status === 1 ? '已发布' : '未发布'
    });
    
    worksheet.getRow(rowNum).height = 100;
    
    const coverImages = Array.isArray(activity.coverImages) ? activity.coverImages : 
                        (activity.coverImage ? [activity.coverImage] : []);
    
    for (let i = 0; i < coverImages.length && i < 5; i++) {
      const imgUrl = coverImages[i];
      if (imgUrl) {
        console.log(`Inserting cover image ${i + 1} for activity: ${activity.title}, url: ${imgUrl}`);
        await insertImageToCell(worksheet, rowNum, 9 + i, imgUrl, 120, 100);
      }
    }
    rowNum++;
  }
  
  const filename = `旧物活动记录_${new Date().toISOString().split('T')[0]}.xlsx`;
  const encodedFilename = encodeURIComponent(filename);
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="${encodedFilename}"; filename*=UTF-8''${encodedFilename}`);
  await workbook.xlsx.write(res);
  res.end();
});

app.get('/api/export/plans', async (req, res) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('空间方案');
  
  worksheet.columns = [
    { header: '方案名称', key: 'planName', width: 20 },
    { header: '关联空间', key: 'spaceName', width: 15 },
    { header: '方案类型', key: 'category', width: 12 },
    { header: '设计时间', key: 'designTime', width: 15 },
    { header: '是否置顶', key: 'isTop', width: 10 },
    { header: '状态', key: 'status', width: 10 },
    { header: '布局描述', key: 'layoutDesc', width: 40 },
    { header: '软装搭配', key: 'softMatch', width: 30 },
    { header: '设计理念', key: 'designIdea', width: 40 },
    { header: '方案图片1', key: 'image1', width: 20 },
    { header: '方案图片2', key: 'image2', width: 20 },
    { header: '方案图片3', key: 'image3', width: 20 },
    { header: '方案图片4', key: 'image4', width: 20 },
    { header: '方案图片5', key: 'image5', width: 20 },
    { header: '创建时间', key: 'createTime', width: 20 }
  ];
  
  console.log('Exporting plans, total:', plans.length);
  
  let rowNum = 2;
  for (const p of plans) {
    worksheet.addRow({
      planName: p.planName || '-',
      spaceName: p.space?.spaceName || '-',
      category: p.category === 'fixed' ? '固定方案' : '临时方案',
      designTime: p.designTime || '-',
      isTop: p.isTop === 1 ? '是' : '否',
      status: p.status === 1 ? '已发布' : '未发布',
      layoutDesc: p.layoutDesc || '-',
      softMatch: p.softMatch || '-',
      designIdea: p.designIdea || '-',
      createTime: p.create_time || '-'
    });
    
    const maxImages = 5;
    const images = p.images && Array.isArray(p.images) ? p.images.slice(0, maxImages) : [];
    const imageHeight = 100;
    const imageWidth = 120;
    
    worksheet.getRow(rowNum).height = imageHeight + 10;
    
    if (images.length > 0) {
      console.log(`Inserting ${images.length} images for plan: ${p.planName}`);
      for (let i = 0; i < images.length; i++) {
        const colNum = 10 + i;
        console.log(`  Image ${i + 1}: ${images[i]}`);
        await insertImageToCell(worksheet, rowNum, colNum, images[i], imageWidth, imageHeight);
      }
    } else {
      console.log(`No images for plan: ${p.planName}`);
    }
    rowNum++;
  }
  
  worksheet.getRow(1).font = { bold: true };
  
  const filename = `空间方案记录_${new Date().toISOString().split('T')[0]}.xlsx`;
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(filename)}"`);
  
  await workbook.xlsx.write(res);
  res.end();
});

app.get('/api/export/logs', (req, res) => {
  const logs = [
    { username: 'admin', action: '登录', module: '系统', detail: '用户登录系统', create_time: '2024-05-21 09:00:00' },
    { username: 'admin', action: '新增', module: '空间管理', detail: '新增空间: 摄影棚B区', create_time: '2024-05-21 09:30:00' },
    { username: 'admin', action: '修改', module: '物品管理', detail: '修改物品: 相机', create_time: '2024-05-21 10:00:00' },
    { username: 'admin', action: '删除', module: '旧物活动', detail: '删除活动: 测试活动', create_time: '2024-05-21 11:00:00' }
  ];
  const filename = encodeURIComponent(`操作日志_${new Date().toISOString().split('T')[0]}.csv`);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"; filename*=UTF-8''${filename}`);
  const header = ['操作人', '操作类型', '操作模块', '操作详情', '操作时间'];
  const rows = logs.map(log => [log.username, log.action, log.module, log.detail, log.create_time]);
  const csv = [header, ...rows].map(row => row.join(',')).join('\n');
  res.send(`\uFEFF${csv}`);
});

app.get('/api/export/tasks', (req, res) => {
  const { year, month } = req.query;
  const filterTasks = calendarTasks.filter(t => 
    t.date.startsWith(`${year}-${String(month).padStart(2, '0')}`)
  );
  
  const filename = encodeURIComponent(`日历任务_${year}年${month}月.csv`);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"; filename*=UTF-8''${filename}`);
  
  const taskTypeMap = { normal: '常规任务', maintenance: '维护任务', event: '活动任务', urgent: '紧急任务' };
  const recurrenceMap = { none: '不重复', weekly: '每周', monthly: '每月' };
  
  const header = ['任务标题', '任务日期', '任务时间', '任务类型', '负责人', '任务描述', '重复类型', '完成状态'];
  const rows = filterTasks.map(t => [
    t.title, t.date, t.time || '', taskTypeMap[t.taskType] || t.taskType,
    t.assignee || '', t.description || '', recurrenceMap[t.recurrence] || t.recurrence,
    t.completed === 1 ? '已完成' : '未完成'
  ]);
  
  const csv = [header, ...rows].map(row => row.join(',')).join('\n');
  res.send(`\uFEFF${csv}`);
});

app.post('/api/upload/image', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.json({ code: 400, message: '请选择要上传的图片' });
  }
  const url = `/uploads/${req.file.filename}`;
  res.json({
    code: 200,
    message: '上传成功',
    data: {
      url: url,
      filename: req.file.filename,
      size: req.file.size
    }
  });
}, (err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    res.json({ code: 400, message: '文件大小超过限制，最大允许50MB' });
  } else if (err.message === '只允许上传图片文件') {
    res.json({ code: 400, message: '只允许上传图片文件（JPG、PNG、GIF）' });
  } else {
    res.json({ code: 500, message: '上传失败：' + err.message });
  }
});

// ========== 操作日志模块 ==========

let logs = [
  { id: 1, username: '枫榕', module: '空间管理', action: '修改', detail: '修改了 摄影棚A区 的面积', ip: '192.168.1.100', createTime: '2024-05-22 10:00:00' },
  { id: 2, username: '超级管理员', module: '物品管理', action: '导出', detail: '导出了 物品台账', ip: '192.168.1.100', createTime: '2024-05-22 10:15:20' },
  { id: 3, username: '枫榕', module: '旧物活动', action: '发布', detail: '发布了活动：复古市集·旧物狂欢节', ip: '192.168.1.100', createTime: '2024-05-22 11:30:45' },
  { id: 4, username: '内容编辑员', module: '空间方案', action: '新增', detail: '新增了 摄影棚A区 的夏季布置方案', ip: '192.168.1.105', createTime: '2024-05-21 15:20:10' },
  { id: 5, username: '枫榕', module: '日历运维', action: '新增', detail: '生成了 2024年 全年周例会任务', ip: '192.168.1.100', createTime: '2024-05-21 09:00:00' },
  { id: 6, username: '超级管理员', module: '用户管理', action: '修改', detail: '更新了 内容编辑员 的权限', ip: '192.168.1.100', createTime: '2024-05-20 16:45:30' },
  { id: 7, username: '内容编辑员', module: '物品管理', action: '新增', detail: '入库了 5 台 索尼A7M4 相机', ip: '192.168.1.105', createTime: '2024-05-20 14:10:00' },
  { id: 8, username: '枫榕', module: '空间管理', action: '删除', detail: '删除了 测试临时空间', ip: '192.168.1.100', createTime: '2024-05-20 10:30:15' },
  { id: 9, username: '内容编辑员', module: '旧物活动', action: '下架', detail: '下架了 春日置换 活动', ip: '192.168.1.105', createTime: '2024-05-19 17:00:00' },
  { id: 10, username: '超级管理员', module: '系统设置', action: '修改', detail: '修改了系统名称为 枫榕文化门店物品运营系统', ip: '127.0.0.1', createTime: '2024-05-19 09:20:00' },
  { id: 11, username: '枫榕', module: '日历运维', action: '完成', detail: '完成了 5月20日 的设备维护任务', ip: '192.168.1.100', createTime: '2024-05-20 18:00:00' },
  { id: 12, username: '内容编辑员', module: '空间方案', action: '置顶', detail: '置顶了 办公区优化方案', ip: '192.168.1.105', createTime: '2024-05-18 11:00:00' }
];

app.get('/api/sys/log', (req, res) => {
  const { page = 1, pageSize = 10, module, action, keyword, startDate, endDate } = req.query;

  let filtered = [...logs];

  if (module) {
    filtered = filtered.filter(l => l.module === module);
  }
  if (action) {
    filtered = filtered.filter(l => l.action === action);
  }
  if (keyword) {
    filtered = filtered.filter(l => 
      l.username.includes(keyword) || 
      l.detail.includes(keyword) || 
      l.ip.includes(keyword)
    );
  }
  if (startDate && endDate) {
    filtered = filtered.filter(l => l.createTime >= startDate && l.createTime <= endDate);
  }

  // 按时间倒序
  filtered.sort((a, b) => b.createTime.localeCompare(a.createTime));

  res.json({
    code: 200,
    message: 'success',
    data: {
      list: filtered.slice((page - 1) * pageSize, page * pageSize),
      total: filtered.length,
      page: parseInt(page),
      pageSize: parseInt(pageSize)
    }
  });
});

app.use('/api', (req, res) => {
  res.status(404).json({ code: 404, message: '接口不存在' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ code: 500, message: '服务器内部错误' });
});

app.listen(PORT, () => {
  console.log(`🚀 Mock服务器运行在 http://localhost:${PORT}`);
  console.log(`📝 测试账号: 19967308382 / 123456`);
  console.log(`⚠️  注意: 当前为演示模式，数据仅供参考`);
  console.log(`📋 新增模块: 旧物活动(exchange)、空间方案(plan)、日历运维(calendar)、数据导出(export)`);
});