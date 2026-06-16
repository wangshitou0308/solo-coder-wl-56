const mongoose = require('mongoose');
const { BUILDING_STRUCTURE_TYPES, PROTECTION_LEVELS, INSPECTION_CYCLE } = require('../constants');

const buildingSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, '建筑名称不能为空'],
    trim: true,
    maxlength: [100, '建筑名称不能超过100个字符'],
  },
  address: {
    type: String,
    required: [true, '地址不能为空'],
    trim: true,
  },
  district: {
    type: String,
    required: [true, '所属区域不能为空'],
    trim: true,
  },
  constructionYear: {
    type: String,
    trim: true,
  },
  structureType: {
    type: String,
    enum: BUILDING_STRUCTURE_TYPES,
    required: [true, '结构类型不能为空'],
  },
  protectionLevel: {
    type: String,
    enum: PROTECTION_LEVELS,
    required: [true, '保护级别不能为空'],
  },
  area: {
    type: Number,
    min: [0, '建筑面积不能为负数'],
  },
  description: {
    type: String,
    trim: true,
  },
  contactPerson: {
    type: String,
    trim: true,
  },
  contactPhone: {
    type: String,
    trim: true,
  },
  inspectionCycle: {
    type: String,
    enum: Object.values(INSPECTION_CYCLE),
    default: INSPECTION_CYCLE.QUARTERLY,
  },
  lastInspectionDate: {
    type: Date,
  },
  lastHarmLevel: {
    type: String,
    enum: ['无', '轻度', '中度', '重度'],
    default: '无',
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

buildingSchema.index({ district: 1 });
buildingSchema.index({ protectionLevel: 1 });
buildingSchema.index({ structureType: 1 });

module.exports = mongoose.model('Building', buildingSchema);
