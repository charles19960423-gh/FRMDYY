const { error } = require('../utils/response');

const permissionMiddleware = (requiredPermissions) => {
  return (req, res, next) => {
    try {
      const user = req.user;

      if (!user || !user.role) {
        return res.status(403).json(error('权限不足', 403));
      }

      if (user.role.roleCode === 'super_admin') {
        return next();
      }

      const userPermissions = user.role.permissions || [];

      if (typeof requiredPermissions === 'string') {
        requiredPermissions = [requiredPermissions];
      }

      const hasPermission = requiredPermissions.some(p => userPermissions.includes(p));

      if (!hasPermission) {
        return res.status(403).json(error('权限不足', 403));
      }

      next();
    } catch (err) {
      console.error('Permission error:', err);
      return res.status(500).json(error('权限检查失败', 500));
    }
  };
};

module.exports = permissionMiddleware;