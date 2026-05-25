const jwt = require('jsonwebtoken');
const { jwtSecret, jwtExpiresIn } = require('../../config/jwt');
const { success, error } = require('../../utils/response');
const { comparePassword, hashPassword } = require('../../utils/password');
const { SysUser, SysRole, SysLoginLog } = require('../../models');

const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json(error('用户名和密码不能为空', 400));
    }

    const user = await SysUser.findOne({
      where: { username },
      include: ['role']
    });

    if (!user) {
      return res.status(401).json(error('用户不存在', 401));
    }

    if (user.status !== 1) {
      return res.status(401).json(error('用户已被禁用', 401));
    }

    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json(error('密码错误', 401));
    }

    const token = jwt.sign(
      { userId: user.id, username: user.username, roleCode: user.role?.roleCode },
      jwtSecret,
      { expiresIn: jwtExpiresIn }
    );

    user.lastLoginTime = new Date();
    user.lastLoginIp = req.ip || req.connection.remoteAddress;
    await user.save();

    await SysLoginLog.create({
      userId: user.id,
      username: user.username,
      nickname: user.nickname,
      ip: user.lastLoginIp,
      userAgent: req.headers['user-agent'],
      status: 1
    });

    const userData = {
      id: user.id,
      username: user.username,
      nickname: user.nickname,
      role: user.role,
      lastLoginTime: user.lastLoginTime
    };

    return res.json(success({ token, user: userData }, '登录成功'));
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json(error('登录失败', 500));
  }
};

const logout = async (req, res) => {
  try {
    return res.json(success(null, '登出成功'));
  } catch (err) {
    console.error('Logout error:', err);
    return res.status(500).json(error('登出失败', 500));
  }
};

const getCurrentUser = async (req, res) => {
  try {
    const user = await SysUser.findByPk(req.user.id, {
      attributes: { exclude: ['password'] },
      include: ['role']
    });
    return res.json(success(user, '获取成功'));
  } catch (err) {
    console.error('Get user error:', err);
    return res.status(500).json(error('获取用户信息失败', 500));
  }
};

module.exports = { login, logout, getCurrentUser };