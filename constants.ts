
import { ExecutionModule, PhaseStatus, EmployeeKSF } from './types';
import { 
  ClipboardList, 
  TrendingUp, 
  Users, 
  Award, 
  Megaphone, 
  LayoutDashboard
} from 'lucide-react';

export const INITIAL_MODULES: ExecutionModule[] = [
  {
    id: 'diagnosis',
    title: '现状诊断与顶层设计',
    icon: 'ClipboardList',
    description: '全面梳理韩春梅口腔现有资源，确立差异化竞争优势与年度战略目标。',
    status: PhaseStatus.Completed,
    timeline: '第1周',
    kpis: ['完成SWOT分析报告', '确立年度营收目标', '核心管理层统一思想'],
    tasks: [
      { id: 't1', title: '全员访谈与岗位盘点', description: '了解员工心态与能力现状', assignee: '中梁-项目组', status: 'done' },
      { id: 't2', title: '周边竞品调研', description: '分析3公里范围内竞品定价与服务', assignee: '中梁-市场部', status: 'done' },
      { id: 't3', title: '财务数据审计', description: '分析近一年客单价、复购率', assignee: '韩春梅-财务', status: 'done' },
    ],
    details: `
### 1. 核心问题诊断
*   **品牌定位模糊**: 缺乏鲜明的"韩春梅"个人IP特色，社区信任度有待转化为品牌溢价。
*   **流量渠道单一**: 过度依赖自然进店和老客转介绍，缺乏主动获客抓手。
*   **转化流程脱节**: 前台、咨询、医生配合度不高，初诊成交率低于行业平均水平（45%）。

### 2. 顶层设计方案
*   **品牌定位**: "您身边的家庭口腔健康管家" —— 打造亲民、专业、可信赖的社区专家形象。
*   **IP打造**: 强化韩春梅院长的技术权威，通过短视频+社区义诊双轮驱动。
*   **产品结构调整**: 
    *   **引流品**: 9.9元超声波洁牙（美团/抖音团购），覆盖成本，旨在进店。
    *   **锁客品**: 398元家庭年卡（包含全家涂氟、窝沟封闭、洁牙）。
    *   **升单品**: 隐形矫正、种植牙、全瓷牙修复。

---
### ⏱️ 全周期落地执行节奏
*   **按日**: 收集前一日门诊经营数据（初诊量、成交额、客单价），录入数据看板。
*   **按周**: 召开核心班子战略对齐会，复盘本周关键节点（如装修进度、证照办理），解决卡点问题。
*   **按月**: 产出《月度经营分析报告》，对比预设战略目标，动态调整下月战术动作。
*   **按年**: 组织全员年度战略规划大会，确立新一年的业绩倍增目标与资源投入计划。
`
  },
  {
    id: 'operations',
    title: '运营标准化体系 (SOP)',
    icon: 'LayoutDashboard',
    description: '建立前台接待、医患沟通、诊疗流程、回访服务的全链路SOP。',
    status: PhaseStatus.InProgress,
    timeline: '第2-4周',
    kpis: ['SOP执行合格率95%+', '初诊成交率提升至60%', '患者满意度98%+'],
    tasks: [
      { id: 't4', title: '前台接待SOP制定', description: '标准化话术、预检分诊流程', assignee: '中梁-运营', status: 'doing' },
      { id: 't5', title: '四手操作规范培训', description: '提升医生与护士配合效率', assignee: '韩春梅-医疗部', status: 'todo' },
      { id: 't6', title: '复购升单路径设计', description: '洁牙转牙周、补牙转修复话术', assignee: '中梁-培训', status: 'doing' },
    ],
    details: `
### 接待与咨询标准化
1.  **进门三分钟**: 必须完成茶水递送、基本信息建档、初诊意向询问。
2.  **可视化接诊**: 使用口腔内窥镜，让患者"看到"问题，而非仅仅"听到"问题。
3.  **ABC角色配合**: 
    *   **A (医生)**: 权威诊断，出具治疗方案。
    *   **B (咨询师)**: 费用洽谈，情感维系，促成成交。
    *   **C (护士)**: 辅助配合，氛围营造。

### 晨夕会制度
*   **晨会 (8:30-8:50)**: 检查仪容仪表，通报昨日业绩，安排今日预约患者重点。
*   **夕会 (18:00-18:30)**: 复盘今日未成交案例，总结问题，表彰优秀案例。

---
### ⏱️ 全周期落地执行节奏
*   **按小时**: 前台每小时巡查候诊区环境（卫生、茶水、杂志）；咨询师跟进未及时到店的预约客户。
*   **按日**: 
    *   **08:20** 检查全员仪容仪表、工牌佩戴。
    *   **18:00** 检查《工作日志》填写情况，确保今日事今日毕。
*   **按周**: 每周四晚 18:30-20:00 进行全员技能通关演练（接诊话术、实操配合），不合格者下周补考。
*   **按月**: 开展“神秘顾客”暗访活动，对SOP执行情况进行评分，与绩效挂钩。
*   **按年**: 根据行业最新标准（如DSD美学设计流程）全面更新SOP手册，组织全员再培训。
`
  },
  {
    id: 'marketing',
    title: '全域营销与拓客',
    icon: 'Megaphone',
    description: '线上美团/抖音运营，线下社区地推与异业联盟，构建流量护城河。',
    status: PhaseStatus.InProgress,
    timeline: '第2个月起持续',
    kpis: ['月新增初诊100人+', '抖音同城榜前三', '异业联盟合作商家5家'],
    tasks: [
      { id: 't7', title: '美团店铺装修升级', description: '优化头图、案例展示、评价管理', assignee: '中梁-网运', status: 'doing' },
      { id: 't8', title: '抖音短视频陪跑', description: '每周3条科普/剧情视频拍摄剪辑', assignee: '中梁-新媒体', status: 'doing' },
      { id: 't9', title: '周边社区义诊策划', description: '每月2次进社区/学校/幼儿园', assignee: '韩春梅-市场部', status: 'todo' },
    ],
    details: `
### 线上营销矩阵
*   **美团/大众点评**: 
    *   策略: 刷亮五星好评，优化"问大家"。
    *   团购: 设置不同梯度的引流套餐（19.9/68/128）。
*   **抖音同城**:
    *   内容: 韩院长科普（建立信任）、诊疗过程实录（展示专业）、患者好评采访（证言）。
    *   投流: 针对诊所周边5公里人群进行DOU+精准投放。

### 线下地推与异业联盟
*   **"小小牙医"体验营**: 联合周边幼儿园、绘本馆举办，精准获取儿童及家长客户。
*   **商超合作**: 与周边大型超市、美容院合作，积分兑换洁牙卡，资源置换。

---
### ⏱️ 全周期落地执行节奏
*   **按小时**: 新媒体专员每小时查看美团/抖音私信与评论，回复速度需<10分钟，避免线索流失。
*   **按日**: 
    *   **10:00** 发布一条高质量朋友圈（科普/案例/生活）。
    *   **15:00** 统计当日各渠道进线量，对投流计划进行微调。
*   **按周**: 
    *   周一：策划下周短视频脚本与直播主题。
    *   周五：复盘本周投流ROI（投入产出比），优化关键词。
*   **按月**: 策划一场大型线下主题活动（如：社区义诊、小小牙医、异业联盟），确保月度流量底盘。
*   **按年**: 制定年度营销日历（3.8女神节、6.1儿童节、9.20爱牙日、双11、周年庆），提前储备物料与预算。
`
  },
  {
    id: 'team',
    title: '薪酬绩效与团队打造',
    icon: 'Users',
    description: '设计激励性薪酬体系，激活团队自驱力，打造狼性营销团队。',
    status: PhaseStatus.Pending,
    timeline: '第3个月',
    kpis: ['人效提升30%', '核心员工流失率<5%', '全员具备营销意识'],
    tasks: [
      { id: 't10', title: '薪酬制度改革', description: '底薪+绩效+提成+分红模式设计', assignee: '中梁-HR', status: 'todo' },
      { id: 't11', title: 'PK机制引入', description: '分组PK，设立奖金池', assignee: '韩春梅-行政', status: 'todo' },
    ],
    details: `
### 薪酬激励机制 (3-4-3原则)
*   **30% 底薪**: 保障基本生活，通过考勤和基础行为规范考核。
*   **40% 绩效**: 挂钩过程指标（如电话拨打量、初诊接待量、老客激活量）。
*   **30% 提成**: 挂钩结果指标（个人业绩、通过率、客单价）。

### 晋升通道
*   **咨询师**: 初级 -> 中级 -> 高级 -> 咨询主管 -> 经营店长。
*   **合伙人机制**: 对于优秀核心骨干（如主治医师、店长），开放干股分红，由"打工心态"转变为"老板心态"。

---
### ⏱️ 全周期落地执行节奏
*   **按日**: 员工每日登录KSF系统查看个人业绩进度（达成率），自我管理，自我纠偏。
*   **按周**: 部门主管对业绩进度<80%的员工进行“过程跟盯”面谈，找出卡点，制定下周改进计划。
*   **按月**: 
    *   核算上月KSF得分与奖金，确保薪资发放零差错。
    *   举办月度启动会，颁发“销售冠军”、“服务之星”现金奖励，树立标杆。
*   **按季**: 进行季度人才盘点与职级晋升考核，核心骨干合伙人分红预核算。
*   **按年**: 根据年度经营目标，动态调整KSF指标库与权重，全员签订新一年度《绩效责任书》。
`
  },
  {
    id: 'service',
    title: '服务体验与感动服务',
    icon: 'Award',
    description: '通过细节服务提升患者体验，促进口碑传播与转介绍。',
    status: PhaseStatus.Pending,
    timeline: '长期执行',
    kpis: ['转介绍率提升至40%', '零客诉', 'NPS净推荐值>60'],
    tasks: [
      { id: 't12', title: '术后关怀SOP', description: '2小时/24小时/7天回访标准', assignee: '客服部', status: 'todo' },
      { id: 't13', title: '节日礼品定制', description: '针对VIP客户的生日、节日关怀', assignee: '行政部', status: 'todo' },
    ],
    details: `
### 感动服务细节
1.  **看牙恐惧消除**: 候诊区提供安抚玩偶、轻音乐、香薰。
2.  **个性化档案**: 记录患者喜好（怕疼、喜欢聊天、赶时间等），复诊时提前准备。
3.  **惊喜服务**: 
    *   儿童患者治疗后奖励小玩具/贴纸。
    *   下雨天为没带伞的患者提供定制雨伞。
    *   术后提供冰袋、专用漱口水及注意事项小卡片。

### 私域流量运营
*   建立"韩春梅口腔-爱牙管家"企业微信，进行标签化管理（种植潜客、正畸复诊、儿牙家长）。
*   朋友圈剧本：每天4条（专业科普1条 + 案例展示1条 + 生活展示1条 + 互动活动1条），杜绝硬广刷屏。

---
### ⏱️ 全周期落地执行节奏
*   **按小时**: 前台每小时巡查卫生间卫生（无水渍、无异味）；关注候诊区患者等待时长，超过15分钟需主动安抚。
*   **按日**: 严格执行“24小时术后回访”制度，询问疼痛情况及注意事项，记录患者反馈。
*   **按周**: 汇总本周患者好评与差评，在周例会上进行案例复盘，优化服务细节。
*   **按月**: 
    *   统计NPS净推荐值，分析客户满意度趋势。
    *   为当月过生日的VIP客户寄送定制生日礼物或祝福短信。
*   **按年**: 举办“微笑大使”年度感恩答谢晚宴，邀请高价值老客户及转介绍达人参与，巩固客情关系。
`
  },
];

export const MOCK_CLINIC_TARGETS = [
  { id: 'c1', name: '全院月度总营收', target: 600000, actual: 425000, unit: '元', type: 'revenue' },
  { id: 'c2', name: '初诊总客流量', target: 200, actual: 145, unit: '人', type: 'volume' },
  { id: 'c3', name: '大众点评评分', target: 5.0, actual: 4.8, unit: '分', type: 'quality' },
];

// MOCK DATA FOR KSF SYSTEM
export const MOCK_EMPLOYEES_KSF: EmployeeKSF[] = [
  {
    id: 'e1',
    name: '王小美',
    role: '高级咨询师',
    baseSalary: 3000,
    ksfSalaryPackage: 3000, // 拿出3000元作为KSF考核包
    commissionAccumulated: 8540,
    indicators: [
      { id: 'k1', name: '个人总业绩', weight: 50, target: 100000, actual: 82000, unit: '元', description: '个人负责的接诊收费总额' },
      { id: 'k2', name: '初诊成交率', weight: 30, target: 50, actual: 45, unit: '%', description: '初诊患者当天成交比例' },
      { id: 'k3', name: '微信添加率', weight: 20, target: 95, actual: 98, unit: '%', description: '进店顾客添加企微比例' },
    ],
    weightHistory: [
       { id: 'h1', date: '2024-05-01', indicatorName: '初诊成交率', oldWeight: 25, newWeight: 30, reason: '提升新人转化能力', operator: '韩院长' }
    ],
    trackingLogs: [
      {
        id: 'l1',
        date: '2024-05-10',
        indicatorId: 'k2',
        status: 'risk',
        followUpStatus: 'processing',
        content: '观察到近期初诊接待时，价格铺垫不够，导致后续报价时患者抗性大。',
        actionPlan: '本周内背诵新的种植牙报价话术，并进行一次模拟演练。',
        manager: '韩院长'
      }
    ]
  },
  {
    id: 'e2',
    name: '李建国',
    role: '主治医师',
    baseSalary: 8000,
    ksfSalaryPackage: 5000,
    commissionAccumulated: 15200,
    indicators: [
      { id: 'k1', name: '个人医疗业绩', weight: 60, target: 200000, actual: 210000, unit: '元', description: '实际治疗收费金额' },
      { id: 'k2', name: '客户满意度', weight: 20, target: 98, actual: 100, unit: '%', description: '术后回访满意度评分' },
      { id: 'k3', name: '升单转化率', weight: 20, target: 30, actual: 25, unit: '%', description: '洁牙/补牙转化为高客单项目' },
    ],
    weightHistory: [],
    trackingLogs: []
  },
  {
    id: 'e3',
    name: '赵前台',
    role: '前台主管',
    baseSalary: 3500,
    ksfSalaryPackage: 1500,
    commissionAccumulated: 1200,
    indicators: [
      { id: 'k1', name: '电话接听率', weight: 40, target: 100, actual: 95, unit: '%', description: '三声内接听且无漏接' },
      { id: 'k2', name: '预约到诊率', weight: 40, target: 60, actual: 55, unit: '%', description: '预约患者实际到店比例' },
      { id: 'k3', name: '数据录入准确性', weight: 20, target: 100, actual: 100, unit: '%', description: '系统录入无差错' },
    ],
    weightHistory: [],
    trackingLogs: []
  }
];
