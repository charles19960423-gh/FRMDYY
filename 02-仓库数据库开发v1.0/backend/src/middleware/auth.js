const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/jwt');
const { error } = require('../utils/response');
const { SysUser } = require('../models');

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json(error('未登录或登录已过期', 401));
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, jwtSecret);

    const user = await SysUser.findByPk(decoded.userId, {
      attributes: { exclude: ['password'] },
      include: ['role']
    });

    if (!user || user.status !== 1) {
      return res.status(401).json(error('用户不存在或已被禁用', 401));
    }

    req.user = user;
    next();
  } catch (err) {
    console.error('Auth error:', err);
    return res.status(401).json(error('认证失败', 401));
  }
};

module.exports = authMiddleware;