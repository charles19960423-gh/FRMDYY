const { SysLog } = require('../models');

const loggerMiddleware = (options = {}) => {
  return async (req, res, next) => {
    const originalSend = res.send;

    res.send = function(data) {
      originalSend.call(this, data);

      if (req.user && options.logActions) {
        try {
          const logData = {
            userId: req.user.id,
            username: req.user.username,
            action: req.method,
            module: options.module || 'unknown',
            ip: req.ip || req.connection.remoteAddress,
            detail: JSON.stringify({
              path: req.path,
              query: req.query,
              body: req.body
            })
          };

          SysLog.create(logData);
        } catch (err) {
          console.error('Log error:', err);
        }
      }
    };

    next();
  };
};

module.exports = loggerMiddleware;