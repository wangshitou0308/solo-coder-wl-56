require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Building = require('../models/Building');
const Inspection = require('../models/Inspection');
const WorkOrder = require('../models/WorkOrder');
const { ROLES } = require('../constants');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB 连接成功');
  } catch (error) {
    console.error('MongoDB 连接失败:', error.message);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    console.log('开始清除现有数据...');
    await User.deleteMany({});
    await Building.deleteMany({});
    await Inspection.deleteMany({});
    await WorkOrder.deleteMany({});
    console.log('数据清除完成');

    console.log('开始创建用户数据...');
    const hashedPassword = await bcrypt.hash('123456', 10);

    const admin = await User.create({
      username: 'admin',
      password: '123456',
      realName: '系统管理员',
      phone: '13800138000',
      role: ROLES.ADMIN,
    });

    const expert = await User.create({
      username: 'expert',
      password: '123456',
      realName: '张专家',
      phone: '13800138001',
      role: ROLES.EXPERT,
    });

    const worker1 = await User.create({
      username: 'worker1',
      password: '123456',
      realName: '李防治员',
      phone: '13800138002',
      role: ROLES.WORKER,
    });

    const worker2 = await User.create({
      username: 'worker2',
      password: '123456',
      realName: '王防治员',
      phone: '13800138003',
      role: ROLES.WORKER,
    });

    console.log('用户数据创建完成');

    console.log('开始创建建筑数据...');
    const buildings = await Building.insertMany([
      {
        name: '孔庙大成殿',
        address: '曲阜市鼓楼北街1号',
        district: '曲阜市',
        constructionYear: '宋代',
        structureType: '木构',
        protectionLevel: '全国重点',
        area: 800,
        description: '曲阜孔庙的主体建筑，是祭祀孔子的中心场所',
        contactPerson: '孔馆长',
        contactPhone: '0537-4414002',
        inspectionCycle: 'quarterly',
        lastHarmLevel: '无',
        createdBy: admin._id,
      },
      {
        name: '孟府大堂',
        address: '邹城市亚圣府街44号',
        district: '邹城市',
        constructionYear: '明代',
        structureType: '砖木',
        protectionLevel: '全国重点',
        area: 350,
        description: '孟府的主体建筑，是孟子后裔处理公务的场所',
        contactPerson: '孟主任',
        contactPhone: '0537-5213897',
        inspectionCycle: 'quarterly',
        lastHarmLevel: '轻度',
        createdBy: admin._id,
      },
      {
        name: '太白楼',
        address: '济宁市中区太白楼中路',
        district: '任城区',
        constructionYear: '唐代',
        structureType: '砖木',
        protectionLevel: '省级',
        area: 200,
        description: '唐代大诗人李白曾经饮酒赋诗的地方',
        contactPerson: '王馆长',
        contactPhone: '0537-2213778',
        inspectionCycle: 'quarterly',
        lastHarmLevel: '中度',
        createdBy: expert._id,
      },
      {
        name: '铁塔寺',
        address: '济宁市中区铁塔寺街',
        district: '任城区',
        constructionYear: '北宋',
        structureType: '砖木',
        protectionLevel: '全国重点',
        area: 500,
        description: '以铁塔闻名的佛教寺庙',
        contactPerson: '释住持',
        contactPhone: '0537-2213779',
        inspectionCycle: 'monthly',
        lastHarmLevel: '重度',
        createdBy: admin._id,
      },
      {
        name: '微山岛三贤墓',
        address: '微山县微山岛',
        district: '微山县',
        constructionYear: '汉代',
        structureType: '砖混',
        protectionLevel: '市级',
        area: 1000,
        description: '微子、张良、目夷君的墓地',
        contactPerson: '李主任',
        contactPhone: '0537-8438188',
        inspectionCycle: 'quarterly',
        lastHarmLevel: '无',
        createdBy: expert._id,
      },
      {
        name: '梁山寨',
        address: '梁山县越山南路36号',
        district: '梁山县',
        constructionYear: '宋代',
        structureType: '砖木',
        protectionLevel: '省级',
        area: 1200,
        description: '水浒故事的发生地，有大量古建筑群',
        contactPerson: '张经理',
        contactPhone: '0537-7339777',
        inspectionCycle: 'quarterly',
        lastHarmLevel: '轻度',
        createdBy: admin._id,
      },
      {
        name: '中都佛牙舍利塔',
        address: '汶上县宝相寺路',
        district: '汶上县',
        constructionYear: '宋代',
        structureType: '砖混',
        protectionLevel: '全国重点',
        area: 300,
        description: '藏有佛牙舍利的著名佛塔',
        contactPerson: '郑法师',
        contactPhone: '0537-7212777',
        inspectionCycle: 'quarterly',
        lastHarmLevel: '无',
        createdBy: expert._id,
      },
      {
        name: '尼山孔庙',
        address: '曲阜市尼山镇尼山村',
        district: '曲阜市',
        constructionYear: '五代',
        structureType: '木构',
        protectionLevel: '全国重点',
        area: 600,
        description: '孔子诞生地的孔庙',
        contactPerson: '孔主任',
        contactPhone: '0537-4512366',
        inspectionCycle: 'monthly',
        lastHarmLevel: '中度',
        createdBy: admin._id,
      },
    ]);
    console.log(`建筑数据创建完成，共 ${buildings.length} 处建筑`);

    console.log('开始创建巡检记录数据...');
    const now = new Date();
    const inspections = [];

    for (let i = 0; i < buildings.length; i++) {
      const building = buildings[i];
      const inspectionDate = new Date(now);
      inspectionDate.setDate(inspectionDate.getDate() - Math.floor(Math.random() * 30));

      const harmLevels = ['无', '轻度', '中度', '重度'];
      const randomHarmLevel = building.lastHarmLevel || harmLevels[Math.floor(Math.random() * 4)];

      const parts = ['地基', '木柱', '梁架', '门窗', '屋顶'];
      const selectedParts = parts.slice(0, 3 + Math.floor(Math.random() * 3));

      const details = selectedParts.map(part => ({
        part,
        signs: randomHarmLevel === '无' ? [] : ['蚁道', '分飞孔', '蛀屑', '活蚁'].slice(0, Math.floor(Math.random() * 3) + 1),
        description: `${part}检查正常${randomHarmLevel !== '无' ? '，发现少量白蚁迹象' : ''}`,
        photos: [],
      }));

      inspections.push({
        buildingId: building._id,
        inspectionDate,
        inspectorId: i % 2 === 0 ? worker1._id : worker2._id,
        details,
        overallHarmLevel: randomHarmLevel,
        remarks: `第${i + 1}次常规巡检`,
        hasWorkOrder: randomHarmLevel === '中度' || randomHarmLevel === '重度',
        weather: '晴',
      });
    }

    const createdInspections = await Inspection.insertMany(inspections);
    console.log(`巡检记录创建完成，共 ${createdInspections.length} 条记录`);

    console.log('开始创建施药工单数据...');
    const workOrders = [];

    const harmBuildings = buildings.filter(b => ['中度', '重度'].includes(b.lastHarmLevel));

    for (let i = 0; i < harmBuildings.length; i++) {
      const building = harmBuildings[i];
      const relatedInspection = createdInspections.find(
        insp => insp.buildingId.toString() === building._id.toString()
      );

      const methods = ['液剂灌注', '粉剂喷洒', '诱杀包投放', '屏障处理'];
      const method = methods[Math.floor(Math.random() * methods.length)];

      const points = [];
      for (let j = 0; j < 3 + Math.floor(Math.random() * 4); j++) {
        points.push({
          x: Math.floor(Math.random() * 100),
          y: Math.floor(Math.random() * 100),
          description: `施药点${j + 1}`,
          method,
          dosage: 50 + Math.floor(Math.random() * 200),
          dosageUnit: 'ml',
        });
      }

      const statuses = ['pending', 'in_progress', 'completed', 'reviewed'];
      const status = statuses[i % statuses.length];

      const workOrder = {
        buildingId: building._id,
        inspectionId: relatedInspection ? relatedInspection._id : null,
        title: `${building.name}白蚁防治施药`,
        description: `针对${building.lastHarmLevel}蚁害进行施药处理`,
        priority: building.lastHarmLevel === '重度' ? 'high' : 'medium',
        status,
        assignedTo: worker1._id,
        pesticideMethod: method,
        pesticideType: '联苯菊酯',
        pesticideDosage: points.reduce((sum, p) => sum + p.dosage, 0),
        pesticideUnit: 'ml',
        points,
        scheduledDate: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000),
        actualDate: status === 'completed' || status === 'reviewed' ? new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000) : null,
        executorId: status === 'completed' || status === 'reviewed' ? worker1._id : null,
        executionNotes: status === 'completed' || status === 'reviewed' ? '施药完成，按计划执行' : null,
        reviewDate: status === 'reviewed' ? new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000) : null,
        reviewerId: status === 'reviewed' ? expert._id : null,
        reviewComments: status === 'reviewed' ? '施药规范，效果良好' : null,
        visitDate: status === 'completed' || status === 'reviewed' ? new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000) : null,
        visitTaskCreated: status === 'completed' || status === 'reviewed',
        createdBy: expert._id,
      };

      workOrders.push(workOrder);
    }

    const createdWorkOrders = await WorkOrder.insertMany(workOrders);
    console.log(`施药工单创建完成，共 ${createdWorkOrders.length} 条工单`);

    console.log('\n========================================');
    console.log('  种子数据初始化完成！');
    console.log('========================================');
    console.log('');
    console.log('默认账户:');
    console.log('  管理员 - admin / 123456');
    console.log('  审核专家 - expert / 123456');
    console.log('  防治员 - worker1 / 123456');
    console.log('  防治员 - worker2 / 123456');
    console.log('');
    console.log(`建筑数据: ${buildings.length} 处`);
    console.log(`巡检记录: ${createdInspections.length} 条`);
    console.log(`施药工单: ${createdWorkOrders.length} 条`);
    console.log('');

    process.exit(0);
  } catch (error) {
    console.error('种子数据初始化失败:', error);
    process.exit(1);
  }
};

const runSeed = async () => {
  await connectDB();
  await seedData();
};

runSeed();
