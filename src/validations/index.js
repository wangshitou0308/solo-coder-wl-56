const { body } = require('express-validator');
const { ROLES } = require('../constants');

const loginValidation = [
  body('username')
    .notEmpty().withMessage('用户名不能为空')
    .trim(),
  body('password')
    .notEmpty().withMessage('密码不能为空'),
];

const registerValidation = [
  body('username')
    .notEmpty().withMessage('用户名不能为空')
    .isLength({ max: 50 }).withMessage('用户名不能超过50个字符')
    .trim(),
  body('password')
    .notEmpty().withMessage('密码不能为空')
    .isLength({ min: 6 }).withMessage('密码至少6个字符'),
  body('realName')
    .notEmpty().withMessage('真实姓名不能为空')
    .trim(),
  body('role')
    .optional()
    .isIn(Object.values(ROLES)).withMessage('角色无效'),
  body('phone')
    .optional()
    .trim(),
];

const buildingValidation = [
  body('name')
    .notEmpty().withMessage('建筑名称不能为空')
    .isLength({ max: 100 }).withMessage('建筑名称不能超过100个字符')
    .trim(),
  body('address')
    .notEmpty().withMessage('地址不能为空')
    .trim(),
  body('district')
    .notEmpty().withMessage('所属区域不能为空')
    .trim(),
  body('structureType')
    .notEmpty().withMessage('结构类型不能为空')
    .isIn(['砖木', '木构', '砖混']).withMessage('结构类型无效'),
  body('protectionLevel')
    .notEmpty().withMessage('保护级别不能为空')
    .isIn(['全国重点', '省级', '市级', '县级']).withMessage('保护级别无效'),
];

const inspectionValidation = [
  body('buildingId')
    .notEmpty().withMessage('关联建筑不能为空')
    .isMongoId().withMessage('建筑ID无效'),
  body('inspectionDate')
    .optional()
    .isISO8601().withMessage('巡检日期格式无效'),
  body('overallHarmLevel')
    .notEmpty().withMessage('整体危害等级不能为空')
    .isIn(['无', '轻度', '中度', '重度']).withMessage('危害等级无效'),
  body('details')
    .isArray().withMessage('检查详情必须是数组'),
  body('details.*.part')
    .notEmpty().withMessage('检查部位不能为空')
    .isIn(['地基', '木柱', '梁架', '门窗', '屋顶']).withMessage('检查部位无效'),
];

const workOrderValidation = [
  body('buildingId')
    .notEmpty().withMessage('关联建筑不能为空')
    .isMongoId().withMessage('建筑ID无效'),
  body('title')
    .notEmpty().withMessage('工单标题不能为空')
    .trim(),
  body('pesticideMethod')
    .optional()
    .isIn(['液剂灌注', '粉剂喷洒', '诱杀包投放', '屏障处理']).withMessage('施药方法无效'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent']).withMessage('优先级无效'),
];

module.exports = {
  loginValidation,
  registerValidation,
  buildingValidation,
  inspectionValidation,
  workOrderValidation,
};
