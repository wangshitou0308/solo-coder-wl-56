const { ROLES } = require('../constants');

const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: '未授权',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: '权限不足，无法执行此操作',
      });
    }

    next();
  };
};

const requireAdmin = requireRole(ROLES.ADMIN);
const requireExpertOrAdmin = requireRole(ROLES.EXPERT, ROLES.ADMIN);
const requireWorkerOrAbove = requireRole(ROLES.WORKER, ROLES.EXPERT, ROLES.ADMIN);

module.exports = {
  requireRole,
  requireAdmin,
  requireExpertOrAdmin,
  requireWorkerOrAbove,
};
