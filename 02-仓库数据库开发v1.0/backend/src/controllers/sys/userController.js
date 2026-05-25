const { success, error } = require('../../utils/response');
const { hashPassword } = require('../../utils/password');
const { SysUser, SysRole, SysLog } = require('../../models');

const getUsers = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, status } = req.query;
    const offset = (page - 1) * pageSize;
    const where = {};
    if (status !== undefined) where.status = status;

    const { count, rows } = await SysUser.findAndCountAll({
      where,
      include: ['role'],
      attributes: { exclude: ['password'] },
      limit: parseInt(pageSize),
      offset: offset,
      order: [['create_time', 'DESC']]
    });

    return res.json(success({ list: rows, total: count, page: parseInt(page), pageSize: parseInt(pageSize) }, '获取成功'));
  } catch (err) {
    console.error('Get users error:', err);
    return res.status(500).json(error('获取用户列表失败', 500));
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await SysUser.findByPk(req.params.id, {
      attributes: { exclude: ['password'] },
      include: ['role']
    });
    if (!user) {
      return res.status(404).json(error('用户不存在', 404));
    }
    return res.json(success(user, '获取成功'));
  } catch (err) {
    console.error('Get user error:', err);
    return res.status(500).json(error('获取用户信息失败', 500));
  }
};

const createUser = async (req, res) => {
  try {
    const { username, password, nickname, roleId, status } = req.body;

    const existUser = await SysUser.findOne({ where: { username } });
    if (existUser) {
      return res.status(400).json(error('用户名已存在', 400));
    }

    const hashedPassword = await hashPassword(password || '123456');

    const user = await SysUser.create({
      username,
      password: hashedPassword,
      nickname,
      roleId,
      status: status !== undefined ? status : 1
    });

    await SysLog.create({
      userId: req.user.id,
      username: req.user.username,
      action: 'create',
      module: 'user',
      targetId: user.id,
      detail: JSON.stringify({ username: user.username }),
      ip: req.ip || req.connection.remoteAddress
    });

    return res.json(success(user, '创建成功'));
  } catch (err) {
    console.error('Create user error:', err);
    return res.status(500).json(error('创建用户失败', 500));
  }
};

const updateUser = async (req, res) => {
  try {
    const user = await SysUser.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json(error('用户不存在', 404));
    }

    const { username, nickname, roleId, status } = req.body;

    if (username && username !== user.username) {
      const existUser = await SysUser.findOne({ where: { username } });
      if (existUser) {
        return res.status(400).json(error('用户名已存在', 400));
      }
    }

    await user.update({
      username: username || user.username,
      nickname: nickname !== undefined ? nickname : user.nickname,
      roleId: roleId !== undefined ? roleId : user.roleId,
      status: status !== undefined ? status : user.status
    });

    await SysLog.create({
      userId: req.user.id,
      username: req.user.username,
      action: 'update',
      module: 'user',
      targetId: user.id,
      detail: JSON.stringify({ username: user.username }),
      ip: req.ip || req.connection.remoteAddress
    });

    return res.json(success(user, '更新成功'));
  } catch (err) {
    console.error('Update user error:', err);
    return res.status(500).json(error('更新用户失败', 500));
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await SysUser.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json(error('用户不存在', 404));
    }

    if (user.username === 'admin') {
      return res.status(400).json(error('不能删除超级管理员', 400));
    }

    await user.destroy();

    await SysLog.create({
      userId: req.user.id,
      username: req.user.username,
      action: 'delete',
      module: 'user',
      targetId: user.id,
      detail: JSON.stringify({ username: user.username }),
      ip: req.ip || req.connection.remoteAddress
    });

    return res.json(success(null, '删除成功'));
  } catch (err) {
    console.error('Delete user error:', err);
    return res.status(500).json(error('删除用户失败', 500));
  }
};

const disableUser = async (req, res) => {
  try {
    const user = await SysUser.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json(error('用户不存在', 404));
    }

    if (user.username === 'admin') {
      return res.status(400).json(error('不能禁用超级管理员', 400));
    }

    const { status } = req.body;
    await user.update({ status });

    return res.json(success(user, status === 1 ? '启用成功' : '禁用成功'));
  } catch (err) {
    console.error('Disable user error:', err);
    return res.status(500).json(error('操作失败', 500));
  }
};

const resetPassword = async (req, res) => {
  try {
    const user = await SysUser.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json(error('用户不存在', 404));
    }

    const newPassword = req.body.password || '123456';
    const hashedPassword = await hashPassword(newPassword);
    await user.update({ password: hashedPassword });

    await SysLog.create({
      userId: req.user.id,
      username: req.user.username,
      action: 'reset_pwd',
      module: 'user',
      targetId: user.id,
      detail: JSON.stringify({ username: user.username }),
      ip: req.ip || req.connection.remoteAddress
    });

    return res.json(success(null, '密码重置成功'));
  } catch (err) {
    console.error('Reset password error:', err);
    return res.status(500).json(error('重置密码失败', 500));
  }
};

const changePassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json(error('旧密码和新密码不能为空', 400));
    }

    const user = await SysUser.findByPk(userId);
    if (!user) {
      return res.status(404).json(error('用户不存在', 404));
    }

    const { comparePassword } = require('../../utils/password');
    const isMatch = await comparePassword(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json(error('旧密码错误', 400));
    }

    const hashedPassword = await hashPassword(newPassword);
    await user.update({ password: hashedPassword });

    return res.json(success(null, '密码修改成功'));
  } catch (err) {
    console.error('Change password error:', err);
    return res.status(500).json(error('修改密码失败', 500));
  }
};

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  disableUser,
  resetPassword,
  changePassword
};