const express = require('express');
const router = express.Router();
const {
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
} = require('../../controllers/item/itemController');
const authMiddleware = require('../../middleware/auth');
const permissionMiddleware = require('../../middleware/permission');
const uploadMultipartMiddleware = require('../../middleware/upload-multipart');

router.use(authMiddleware);

router.get('/', permissionMiddleware('item:view'), getItems);
router.get('/search', permissionMiddleware('item:view'), searchItems);
router.get('/categories', permissionMiddleware('item:view'), getCategories);
router.get('/export', permissionMiddleware('item:export'), exportItems);
router.get('/:id', permissionMiddleware('item:view'), getItemById);
router.post('/', permissionMiddleware(['item:add', 'item:edit']), createItem);
router.put('/:id', permissionMiddleware(['item:add', 'item:edit']), updateItem);
router.delete('/:id', permissionMiddleware('item:delete'), deleteItem);
router.put('/:id/exchange', permissionMiddleware(['item:add', 'item:edit']), exchangeItem);
router.put('/:id/remove-from-inventory', permissionMiddleware(['item:add', 'item:edit']), removeItemFromInventory);
router.post('/batch-import', permissionMiddleware(['item:add', 'item:edit']), uploadMultipartMiddleware.fields([{ name: 'file', maxCount: 1 }, { name: 'images', maxCount: 20 }]), batchImport);

module.exports = router;