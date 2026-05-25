const { success, error } = require('../../utils/response');
const { SysRole } = require('../../models');

const getPermissions = async (req, res) => {
  try {
    const permissions = [
      { code: 'item:add', name: '物品管理-新增', module: '物品管理' },
      { code: 'item:edit', name: '物品管理-编辑', module: '物品管理' },
      { code: 'item:delete', name: '物品管理-删除', module: '物品管理' },
      { code: 'item:view', name: '物品管理-查看', module: '物品管理' },
      { code: 'item:export', name: '物品管理-导出', module: '物品管理' },
      { code: 'space:add', name: '空间管理-新增', module: '空间管理' },
      { code: 'space:edit', name: '空间管理-编辑', module: '空间管理' },
      { code: 'space:delete', name: '空间管理-删除', module: '空间管理' },
      { code: 'space:view', name: '空间管理-查看', module: '空间管理' },
      { code: 'space:import', name: '空间管理-批量导入', module: '空间管理' },
      { code: 'user:add', name: '用户管理-新增', module: '用户管理' },
      { code: 'user:edit', name: '用户管理-编辑', module: '用户管理' },
      { code: 'user:delete', name: '用户管理-删除', module: '用户管理' },
      { code: 'user:view', name: '用户管理-查看', module: '用户管理' },
      { code: 'role:add', name: '角色管理-新增', module: '角色管理' },
      { code: 'role:edit', name: '角色管理-编辑', module: '角色管理' },
      { code: 'role:delete', name: '角色管理-删除', module: '角色管理' },
      { code: 'role:view', name: '角色管理-查看', module: '角色管理' },
      { code: 'exchange:add', name: '旧物活动-新增', module: '旧物活动' },
      { code: 'exchange:edit', name: '旧物活动-编辑', module: '旧物活动' },
      { code: 'exchange:delete', name: '旧物活动-删除', module: '旧物活动' },
      { code: 'exchange:view', name: '旧物活动-查看', module: '旧物活动' },
      { code: 'plan:add', name: '空间方案-新增', module: '空间方案' },
      { code: 'plan:edit', name: '空间方案-编辑', module: '空间方案' },
      { code: 'plan:delete', name: '空间方案-删除', module: '空间方案' },
      { code: 'plan:view', name: '空间方案-查看', module: '空间方案' },
      { code: 'plan:top', name: '空间方案-置顶', module: '空间方案' },
      { code: 'calendar:add', name: '日历运维-新增', module: '日历运维' },
      { code: 'calendar:edit', name: '日历运维-编辑', module: '日历运维' },
      { code: 'calendar:delete', name: '日历运维-删除', module: '日历运维' },
      { code: 'calendar:view', name: '日历运维-查看', module: '日历运维' },
      { code: 'calendar:complete', name: '日历运维-完成', module: '日历运维' },
      { code: 'log:view', name: '操作日志-查看', module: '操作日志' },
      { code: 'log:export', name: '操作日志-导出', module: '操作日志' }
    ];
    return res.json(success(permissions, '获取成功'));
  } catch (err) {
    console.error('Get permissions error:', err);
    return res.status(500).json(error('获取权限列表失败', 500));
  }
};

const getRoles = async (req, res) => {
  try {
    const roles = await SysRole.findAll({
      order: [['create_time', 'DESC']]
    });
    return res.json(success(roles, '获取成功'));
  } catch (err) {
    console.error('Get roles error:', err);
    return res.status(500).json(error('获取角色列表失败', 500));
  }
};

const getRoleById = async (req, res) => {
  try {
    const role = await SysRole.findByPk(req.params.id);
    if (!role) {
      return res.status(404).json(error('角色不存在', 404));
    }
    return res.json(success(role, '获取成功'));
  } catch (err) {
    console.error('Get role error:', err);
    return res.status(500).json(error('获取角色信息失败', 500));
  }
};

const createRole = async (req, res) => {
  try {
    const { roleName, roleCode, description, permissions } = req.body;

    const existRole = await SysRole.findOne({ where: { roleCode } });
    if (existRole) {
      return res.status(400).json(error('角色编码已存在', 400));
    }

    const role = await SysRole.create({ roleName, roleCode, description, permissions });
    return res.json(success(role, '创建成功'));
  } catch (err) {
    console.error('Create role error:', err);
    return res.status(500).json(error('创建角色失败', 500));
  }
};

const updateRole = async (req, res) => {
  try {
    const role = await SysRole.findByPk(req.params.id);
    if (!role) {
      return res.status(404).json(error('角色不存在', 404));
    }

    const { roleName, roleCode, description, permissions } = req.body;

    await role.update({
      roleName: roleName || role.roleName,
      roleCode: roleCode || role.roleCode,
      description: description !== undefined ? description : role.description,
      permissions: permissions !== undefined ? permissions : role.permissions
    });

    return res.json(success(role, '更新成功'));
  } catch (err) {
    console.error('Update role error:', err);
    return res.status(500).json(error('更新角色失败', 500));
  }
};

const deleteRole = async (req, res) => {
  try {
    const role = await SysRole.findByPk(req.params.id);
    if (!role) {
      return res.status(404).json(error('角色不存在', 404));
    }

    const protectedRoles = ['super_admin', 'content_editor', 'internal_staff', 'external_partner'];
    if (protectedRoles.includes(role.roleCode)) {
      return res.status(400).json(error('系统预设角色不能删除', 400));
    }

    await role.destroy();
    return res.json(success(null, '删除成功'));
  } catch (err) {
    console.error('Delete role error:', err);
    return res.status(500).json(error('删除角色失败', 500));
  }
};

module.exports = { getRoles, getRoleById, createRole, updateRole, deleteRole, getPermissions };