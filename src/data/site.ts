export interface ContactLink {
  label: string;
  url: string;
}

export interface Profile {
  name: string;
  email: string;
  links: ContactLink[];
}

export interface ChapterNavItem {
  id: string;
  number: string;
  label: string;
}

export interface ServiceItem {
  title: string;
  english: string;
  description: string;
  detail: string;
  steps: string[];
}

export interface CaseItem {
  title: string;
  category: string;
  description: string;
  problem: string;
  action: string;
  outcome: string;
  url?: string;
}

export type SheetSectionId =
  | 'services'
  | 'practice'
  | 'opensource'
  | 'notes'
  | 'contact';

export interface SheetSectionMeta {
  id: SheetSectionId;
  numeral: string;
  label: string;
  tabLabel: string;
  indexLabel: string;
  title: string;
  lede: string;
  illustration: string;
  illustrationAlt: string;
}

export interface NotePlaceholder {
  title: string;
  state: string;
}

export const siteMeta = {
  title: 'Dennis · SRE & AI 工程',
  description:
    'Dennis，专注 SRE 与 AI 工程。关注故障排查、运维自动化、稳定性提升与 AI 工程实践，记录系统与智能背后的取舍。',
  headerRole: 'SRE & AI ENGINEERING',
  brandMark: 'DW',
  heroTitleLines: ['让系统从容运行，', '让 AI 真正落地'] as const,
  heroEyebrow: '系统与智能背后，总有人在。',
  heroRole: 'SRE / AI ENGINEERING / AUTOMATION',
  heroCoordinate: '01 / SYSTEMS & AI',
  heroFooterTopics: ['故障排查', '运维自动化', '稳定性提升', 'AI 工程'],
  footerRole: 'SRE & AI',
  footerNote: '保持好奇，持续改进。',
} as const;

export const profile: Profile = {
  name: 'Dennis',
  email: '',
  links: [{ label: 'GitHub', url: 'https://github.com/wjunlove123' }],
};

export const chapters: ChapterNavItem[] = [
  { id: 'home', number: '01', label: '首页' },
  { id: 'services', number: '02', label: '我能做什么' },
  { id: 'practice', number: '03', label: '实践' },
  { id: 'opensource', number: '04', label: '开源日报' },
  { id: 'notes', number: '05', label: '认知笔记' },
  { id: 'contact', number: '06', label: '联系' },
];

export const services: ServiceItem[] = [
  {
    title: '故障排查',
    english: 'Incident response',
    description: '从现象到根因，把零散的线索连起来。',
    detail:
      '梳理故障时间线，结合日志、指标与链路信息定位问题，验证修复，并整理可执行的复盘改进。',
    steps: ['梳理现象', '定位与验证', '复盘与改进'],
  },
  {
    title: '运维自动化',
    english: 'Automation',
    description: '让重复的工作，交给可复用的流程。',
    detail:
      '从日常重复操作出发，将检查、执行与反馈串成流程，减少手工步骤，让操作更一致、更容易追溯。',
    steps: ['识别重复工作', '编排执行流程', '验证与反馈'],
  },
  {
    title: '稳定性提升',
    english: 'Reliability engineering',
    description: '把一次问题的解决，变成长期的改进。',
    detail:
      '围绕可观测性、告警、变更和恢复流程识别薄弱环节，按影响确定改进顺序，让稳定性有据可依。',
    steps: ['识别风险', '确定改进顺序', '持续验证'],
  },
  {
    title: 'AI 工程与智能运维',
    english: 'AI engineering & AIOps',
    description: '把大模型与 Agent 工作流，稳定接入真实运维与工程链路。',
    detail:
      '围绕告警分诊、日志上下文聚合、Agent 工作流与工具编排，把 AI 能力可靠地嵌入真实工程与运维链路，保留人工确认与可观测边界。',
    steps: ['明确问题边界', '编排工具与上下文', '人工确认与可观测'],
  },
];

// 只填写真实且允许公开的内容。
export const cases: CaseItem[] = [
  {
    title: 'RiskHub',
    category: '风险治理',
    description:
      '轻量级风险聚合与闭环治理平台，让分散的巡检发现进入可追踪的整改流程。',
    problem:
      '巡检结果散落在扫描平台、Excel 和人工台账中。重复上报、字段口径不一，责任分派与整改验证容易脱节。',
    action:
      '通过 Excel 与 API 接入风险，标准化并去重聚合为统一台账，串联分级、分派、整改、独立验证与审计。',
    outcome:
      '已实现可运行的 MVP，支持角色权限、SLA 提醒与飞书通知。历史趋势聚合及部分治理规则的自动执行仍待完善。',
    url: 'https://github.com/wjunlove123/riskhub',
  },
];

export const notePlaceholders: NotePlaceholder[] = [
  { title: '排障记录', state: '整理中' },
  { title: '自动化手记', state: '整理中' },
  { title: '稳定性思考', state: '整理中' },
  { title: 'AI 工程手记', state: '整理中' },
];

export const sheetSections: SheetSectionMeta[] = [
  {
    id: 'services',
    numeral: 'i',
    label: '我能做什么',
    tabLabel: '能力',
    indexLabel: '02 / WHAT I DO',
    title: '把复杂的问题，处理清楚。',
    lede: '专注 SRE 与 AI 工程。关注故障背后的原因，也关注如何用自动化与 AI 让系统更从容。',
    illustration: '/assets/riso/spot-services.png',
    illustrationAlt: '孔版油印工程工具盘与流程节点插画',
  },
  {
    id: 'practice',
    numeral: 'ii',
    label: '实践案例',
    tabLabel: '实践',
    indexLabel: '03 / IN PRACTICE',
    title: '实践，留下记录。',
    lede: '从问题出现，到系统恢复。记录过程，也记录取舍。',
    illustration: '/assets/riso/spot-practice.png',
    illustrationAlt: '孔版油印工程日志本与红灯状态插画',
  },
  {
    id: 'opensource',
    numeral: 'iii',
    label: 'SRE 开源日报',
    tabLabel: '日报',
    indexLabel: '04 / OPEN SOURCE',
    title: 'SRE 开源日报',
    lede: '跟踪一线开源工程与 AIOps 工具演进。',
    illustration: '/assets/riso/spot-opensource.png',
    illustrationAlt: '孔版油印复古技术早报插画',
  },
  {
    id: 'notes',
    numeral: 'iv',
    label: '认知笔记',
    tabLabel: '笔记',
    indexLabel: '05 / FIELD NOTES',
    title: '认知笔记',
    lede: '写给自己，也分享给同行。',
    illustration: '/assets/riso/spot-notes.png',
    illustrationAlt: '孔版油印网格手账与钢笔插画',
  },
  {
    id: 'contact',
    numeral: 'v',
    label: '聊聊合作',
    tabLabel: '联系',
    indexLabel: '06 / LET’S CONNECT',
    title: '聊聊你的系统。',
    lede: '正在处理棘手的故障，想用自动化与 AI 减少重复操作，或让系统运行得更稳？欢迎交流。',
    illustration: '/assets/riso/spot-contact.png',
    illustrationAlt: '孔版油印电台信箱、咖啡杯与纸飞机插画',
  },
];
