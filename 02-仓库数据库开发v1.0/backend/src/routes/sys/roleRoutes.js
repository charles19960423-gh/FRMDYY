const express = require('express');
const router = express.Router();
const { getRoles, getRoleById, createRole, updateRole, deleteRole, getPermissions } = require('../../controllers/sys/roleController');
const authMiddleware = require('../../middleware/auth');
const permissionMiddleware = require('../../middleware/permission');

router.use(authMiddleware);

router.get('/permissions', getPermissions);
router.get('/', getRoles);
router.get('/:id', getRoleById);
router.post('/', permissionMiddleware('role:add'), createRole);
router.put('/:id', permissionMiddleware('role:edit'), updateRole);
router.delete('/:id', permissionMiddleware('role:delete'), deleteRole);

module.exports = router;