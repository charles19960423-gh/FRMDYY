const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  disableUser,
  resetPassword,
  changePassword
} = require('../../controllers/sys/userController');
const authMiddleware = require('../../middleware/auth');
const permissionMiddleware = require('../../middleware/permission');

router.use(authMiddleware);

router.get('/', permissionMiddleware('user:view'), getUsers);
router.get('/:id', permissionMiddleware('user:view'), getUserById);
router.post('/', permissionMiddleware('user:add'), createUser);
router.put('/change-pwd', changePassword);
router.put('/:id', permissionMiddleware('user:edit'), updateUser);
router.delete('/:id', permissionMiddleware('user:delete'), deleteUser);
router.put('/:id/disable', permissionMiddleware('user:edit'), disableUser);
router.put('/:id/reset-pwd', permissionMiddleware('user:edit'), resetPassword);

module.exports = router;