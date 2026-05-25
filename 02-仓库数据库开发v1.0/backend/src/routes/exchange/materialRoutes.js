const express = require('express');
const router = express.Router();
const { getMaterials, createMaterial, deleteMaterial } = require('../../controllers/exchange/materialController');
const authMiddleware = require('../../middleware/auth');
const permissionMiddleware = require('../../middleware/permission');

router.use(authMiddleware);

router.get('/:activityId', permissionMiddleware('exchange:view'), getMaterials);
router.post('/', permissionMiddleware(['exchange:add', 'exchange:edit']), createMaterial);
router.delete('/:id', permissionMiddleware('exchange:delete'), deleteMaterial);

module.exports = router;