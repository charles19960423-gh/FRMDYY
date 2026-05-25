const { success, error } = require('../../utils/response');
const { SysLoginLog } = require('../../models');

const getLoginLogs = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, username, status } = req.query;
    const offset = (page - 1) * pageSize;
    const where = {};
    
    if (username) where.username = username;
    if (status !== undefined) where.status = status;

    const { count, rows } = await SysLoginLog.findAndCountAll({
      where,
      limit: parseInt(pageSize),
      offset: offset,
      order: [['create_time', 'DESC']]
    });

    return res.json(success({ list: rows, total: count, page: parseInt(page), pageSize: parseInt(pageSize) }, '获取成功'));
  } catch (err) {
    console.error('Get login logs error:', err);
    return res.status(500).json(error('获取登录日志列表失败', 500));
  }
};

const createLoginLog = async (logData) => {
  try {
    await SysLoginLog.create(logData);
  } catch (err) {
    console.error('Create login log error:', err);
  }
};

module.exports = { getLoginLogs, createLoginLog };