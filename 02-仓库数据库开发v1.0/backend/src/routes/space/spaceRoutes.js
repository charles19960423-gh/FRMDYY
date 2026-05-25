const express = require('express');
const router = express.Router();
const {
  getSpaces,
  getPublicSpaces,
  getSpaceById,
  getPublicSpaceById,
  createSpace,
  updateSpace,
  deleteSpace,
  getSpaceItems,
  batchImport
} = require('../../controllers/space/spaceController');
const authMiddleware = require('../../middleware/auth');
const permissionMiddleware = require('../../middleware/permission');
const uploadExcelMiddleware = require('../../middleware/upload-excel');

router.get('/public/list', getPublicSpaces);
router.get('/public/:id', getPublicSpaceById);

router.use(authMiddleware);

router.get('/', permissionMiddleware('space:view'), getSpaces);
router.get('/:id', permissionMiddleware('space:view'), getSpaceById);
router.get('/:id/items', permissionMiddleware('space:view'), getSpaceItems);
router.post('/', permissionMiddleware(['space:add', 'space:edit']), createSpace);
router.put('/:id', permissionMiddleware(['space:add', 'space:edit']), updateSpace);
router.delete('/:id', permissionMiddleware('space:delete'), deleteSpace);
router.post('/batch-import', permissionMiddleware(['space:add', 'space:edit']), uploadExcelMiddleware.single('file'), batchImport);

module.exports = router;