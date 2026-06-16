const mongoose = require('mongoose');
const { INSPECTION_PARTS, ANT_SIGNS, HARM_LEVELS } = require('../constants');

const inspectionDetailSchema = new mongoose.Schema({
  part: {
    type: String,
    enum: INSPECTION_PARTS,
    required: true,
  },
  signs: [{
    type: String,
    enum: ANT_SIGNS,
  }],
  description: {
    type: String,
    trim: true,
  },
  photos: [{
    type: String,
  }],
});

const inspectionSchema = new mongoose.Schema({
  buildingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Building',
    required: [true, '关联建筑不能为空'],
  },
  planId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'InspectionPlan',
  },
  inspectionDate: {
    type: Date,
    required: [true, '巡检日期不能为空'],
    default: Date.now,
  },
  inspectorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, '巡检人员不能为空'],
  },
  details: [inspectionDetailSchema],
  overallHarmLevel: {
    type: String,
    enum: HARM_LEVELS,
    required: [true, '整体危害等级不能为空'],
    default: '无',
  },
  remarks: {
    type: String,
    trim: true,
  },
  hasWorkOrder: {
    type: Boolean,
    default: false,
  },
  weather: {
    type: String,
    trim: true,
  },
}, {
  timestamps: true,
});

inspectionSchema.index({ buildingId: 1, inspectionDate: -1 });
inspectionSchema.index({ inspectorId: 1 });
inspectionSchema.index({ overallHarmLevel: 1 });

module.exports = mongoose.model('Inspection', inspectionSchema);
