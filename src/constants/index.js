const ROLES = {
  ADMIN: 'admin',
  EXPERT: 'expert',
  WORKER: 'worker',
};

const BUILDING_STRUCTURE_TYPES = ['砖木', '木构', '砖混'];

const PROTECTION_LEVELS = ['全国重点', '省级', '市级', '县级'];

const INSPECTION_PARTS = ['地基', '木柱', '梁架', '门窗', '屋顶'];

const ANT_SIGNS = ['蚁道', '分飞孔', '蛀屑', '活蚁'];

const HARM_LEVELS = ['无', '轻度', '中度', '重度'];

const PESTICIDE_METHODS = ['液剂灌注', '粉剂喷洒', '诱杀包投放', '屏障处理'];

const PLAN_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

const WORK_ORDER_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  REVIEWED: 'reviewed',
};

const VISIT_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
};

const INSPECTION_CYCLE = {
  QUARTERLY: 'quarterly',
  MONTHLY: 'monthly',
};

module.exports = {
  ROLES,
  BUILDING_STRUCTURE_TYPES,
  PROTECTION_LEVELS,
  INSPECTION_PARTS,
  ANT_SIGNS,
  HARM_LEVELS,
  PESTICIDE_METHODS,
  PLAN_STATUS,
  WORK_ORDER_STATUS,
  VISIT_STATUS,
  INSPECTION_CYCLE,
};
