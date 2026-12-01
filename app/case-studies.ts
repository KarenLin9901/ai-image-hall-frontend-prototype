import { asset, reference } from './guangdang-data';
import { editorialPlans } from './mobile-editorial-data';
import { bespokeScenarioPlans } from './scenario-bespoke-plans';

export type CaseId = 'brand' | 'event' | 'team' | 'campus' | 'person' | 'family' | 'enterprise' | 'city';
export type HallCaseId = 'brand' | 'event' | 'team' | 'campus';
export type CaseGroup = {
  id: string;
  label: string;
  options: string[];
  note?: string;
  customText?: string;
  year?: boolean;
  firstYear?: number;
  dependsOn?: string;
  optionsByParent?: Record<string, string[]>;
};

export function optionsFor(group: CaseGroup, choices: Record<string, string>) {
  return group.dependsOn ? group.optionsByParent?.[choices[group.dependsOn]] || [] : group.options;
}

export function validChoice(group: CaseGroup, choices: Record<string, string>) {
  const value = choices[group.id]?.trim();
  if (!value) return false;
  if (group.year) return /^[1-9]\d{3}$/.test(value) && Number(value) >= (group.firstYear ?? 1000) && Number(value) <= new Date().getFullYear();
  return group.customText ? true : optionsFor(group, choices).includes(value);
}

export type CaseStudy = {
  id: CaseId;
  business: 'hall' | 'bespoke';
  scene: string;
  title: string;
  subtitle: string;
  intro: string;
  image: string;
  groups: CaseGroup[];
  frames: { title: string; text: string; image: string }[];
  brandLine: string;
  usage: string;
  material: string;
  resultTitle: string;
};

export const hallCaseIds: HallCaseId[] = ['brand', 'event', 'team', 'campus'];
export const bespokeCaseIds: CaseId[] = ['person', 'family', 'enterprise', 'city'];

const theme = (name: string) => asset(`images/themes-v3/${name}-1920.webp`);

// These four examples follow the H5 presentation in the second half of the supplied document.
// They describe proposed activities, not delivered customer projects or live generation services.
const scenarioPhoto = (id: number) => asset('images/guangdang/ref-' + id + '.png');
const hallCases: Record<HallCaseId, CaseStudy> = {
  brand: {
    id: 'brand', business: 'hall', scene: '品牌传播',
    title: '展开高光，定格非凡',
    subtitle: '我的明星时刻，由我闪耀。',
    intro: '走上盛典红毯，选一套造型、一个专属 Pose。用子弹时间留下自己的高光时刻，让华为折叠屏新品自然进入画面。',
    image: theme('brand-star'),
    groups: [
      { id: 'look', label: '红毯造型', options: ['高定礼服', '优雅长裙', '潮流西装', '未来科技风'] },
      { id: 'pose', label: '高光 Pose', options: ['优雅回眸', '侧身亮相', '单手挥手', '张开双臂'] },
    ],
    frames: [
      { title: '红毯亮相', text: '人物从红毯尽头走向灯光，在标记处摆出所选 Pose。', image: theme('brand-star') },
      { title: '环绕定格', text: '人物保持姿势，镜头绕其一周，周围闪光灯依次亮起。', image: reference(5) },
      { title: '人物与新品同框', text: '定格落在人物与折叠屏新品的双主体构图，留出品牌宣传语位置。', image: asset('images/editorial-20261029/brand-story-1920.webp') },
    ],
    brandLine: '华为官方产品图、新品宣传语与品牌标识，由客户提供并确认使用范围。',
    usage: '品牌方希望观众体验新品，并愿意分享自己与产品同框的高光画面。',
    material: '参与者准备一张本人照片；品牌方确认产品素材、宣传语与活动视觉。',
    resultTitle: '让每个人，都拥有自己的明星时刻',
  },
  event: {
    id: 'event', business: 'hall', scene: '活动互动',
    title: '动漫节 IP 奇幻之旅',
    subtitle: '穿越次元，成为故事主角。',
    intro: '从现实走进奇幻世界，与喜欢的动漫伙伴同框。选一处场景、一次互动，留下属于自己的冒险瞬间。',
    image: scenarioPhoto(5),
    groups: [
      { id: 'partner', label: '我的动漫伙伴', options: ['星际领航员', '森林守护者', '古城探险家'], note: '此处用原创角色演示。活动可配置获授权的动漫角色及对应场景。' },
      { id: 'scene', label: '我的奇幻场景', options: [], dependsOn: 'partner', optionsByParent: {
        星际领航员: ['空间站观景舱', '星港起飞台'], 森林守护者: ['月光森林', '古树秘境'], 古城探险家: ['城堡回廊', '地下遗迹'],
      } },
      { id: 'interaction', label: '我的冒险故事', options: ['一起探索未知世界', '并肩寻找失落的宝藏'], customText: '写下你想和伙伴一起做的事' },
    ],
    frames: [
      { title: '穿越次元', text: '从现实场景进入所选的动漫世界。', image: scenarioPhoto(5) },
      { title: '角色登场', text: '与选择的动漫伙伴同框，成为故事的一部分。', image: scenarioPhoto(4) },
      { title: '奇幻互动', text: '把选定或写下的冒险情节安排进相遇后的互动段落。', image: scenarioPhoto(5) },
      { title: '专属定格', text: '与动漫伙伴共同完成高光画面，留下奇幻记忆。', image: scenarioPhoto(4) },
    ],
    brandLine: '活动主题与 IP 呈现按项目确认；实际使用须有相应素材授权。',
    usage: '动漫节主办方希望观众能进入角色的世界，留下一段现场互动纪念。',
    material: '参与者准备一张本人照片；主办方确认主题与可使用的角色素材。',
    resultTitle: '每个人，都是自己故事里的主角',
  },
  team: {
    id: 'team', business: 'hall', scene: '员工关怀',
    title: '平凡岗位，不凡的我',
    subtitle: '每一份努力，都值得被看见。',
    intro: '从入职领到第一张工牌，到在岗位上做出成绩，用一支 30–60 秒的短片讲述员工和企业一起成长的经历。',
    image: scenarioPhoto(6),
    groups: [
      { id: 'year', label: '我的入职年份', options: [], year: true, note: '填写四位年份。正式活动可按企业成立年份限定范围。' },
      { id: 'role', label: '我的岗位角色', options: ['技术研发', '市场营销', '一线生产', '客户服务', '管理人员'] },
      { id: 'highlight', label: '我的高光时刻', options: [], dependsOn: 'role', optionsByParent: {
        技术研发: ['攻克技术难题', '带教研发新人'], 市场营销: ['促成重要合作', '策划品牌活动'],
        一线生产: ['改进生产工艺', '守住产品质量关'], 客户服务: ['解决客户难题', '收到客户感谢信'],
        管理人员: ['带领团队完成项目', '培养团队骨干'],
      } },
    ],
    frames: [
      { title: '入职第一天', text: '从填写的年份开始，第一次走进公司，领取工牌。', image: reference(10) },
      { title: '走进岗位', text: '镜头切到所选岗位的代表性工作场景。', image: asset('images/guangdang-v2/craft-1920.webp') },
      { title: '我的高光', text: '重现与岗位相符的高光时刻，讲清楚员工做成了什么。', image: reference(6) },
      { title: '企业寄语', text: '以员工肖像、企业标识与致敬寄语收尾。', image: reference(8) },
    ],
    brandLine: '企业标识、员工姓名及岗位、企业文化标语或关怀寄语，按活动配置确认。',
    usage: '企业 HR 或工会希望在员工活动中呈现每个人的具体贡献。',
    material: '参与者准备一张本人照片；企业方确认岗位场景、标识和关怀寄语。',
    resultTitle: '每一个平凡的你，都是企业不可或缺的力量',
  },
  campus: {
    id: 'campus', business: 'hall', scene: '校园毕业季',
    title: '我的青春毕业电影',
    subtitle: '把青春留在这里。',
    intro: '走过熟悉的校园，回看奋斗、友情与热烈青春。在毕业之前，给自己留下一部青春电影。',
    image: scenarioPhoto(7),
    groups: [
      { id: 'place', label: '我的校园记忆', options: ['教学楼', '图书馆', '操场', '宿舍', '食堂', '校园林荫道', '校园标志性建筑'] },
      { id: 'story', label: '我的青春片段', options: ['图书馆备考', '球场挥汗', '宿舍夜谈', '社团排练', '与朋友漫步校园'] },
      { id: 'ending', label: '我的毕业寄语', options: ['青春不散场', '愿我们前程似锦'], customText: '写一句想留给校园或朋友的话' },
    ],
    frames: [
      { title: '校园记忆', text: '从选择的校园地点展开，回到熟悉的环境。', image: reference(7) },
      { title: '青春故事', text: '按所选故事，呈现奋斗时光、好友相伴或热烈青春。', image: theme('campus-memory') },
      { title: '毕业时刻', text: '最后一帧以字幕呈现毕业生选填的寄语原句。', image: scenarioPhoto(7) },
    ],
    brandLine: '学校确认校园名称与毕业季标识。个人寄语作为片尾字幕。',
    usage: '学校希望每位毕业生都有一段带着个人校园记忆的毕业影像。',
    material: '参与者准备一张本人照片；学校确认校园地点、毕业主题与可使用的素材。',
    resultTitle: '青春不散场，未来皆可期',
  },
};

const bespokeCopy = {
  person: {
    scene: '人物纪实',
    intro: '从真实经历与关键选择中找到主线，让职业价值与个人热爱被看见。',
    usage: '人物表彰、职业纪念与机构传播。',
    material: '人物经历、照片影像与访谈线索；确认用途与使用范围。',
    brandLine: '制作范围、交付版本与使用范围按项目确认。',
    resultTitle: '让一段经历成为完整影片',
    frames: ['从工作状态、工具或日常细节认识人物。', '围绕一次转折或坚持，讲清选择的原因。', '用工作记录与同伴见证呈现具体贡献。', '回到人物当下，以理解与寄语收束。'],
  },
  family: {
    scene: '家庭纪念',
    intro: '沿着老照片、家书与口述，把不同代际的经历连成家人可以共同观看的记忆。',
    usage: '家庭关怀、团聚纪念与家庭留存。',
    material: '老照片、家书与口述；核对人物关系、时间和观看范围。',
    brandLine: '照片、重现与成片示意分开说明，版本按需约定。',
    resultTitle: '让零散记忆成为共同的故事',
    frames: ['从照片、家书或一句话，找到共同的起点。', '讲清人物关系与照片背后的生活。', '整理家人的回忆，看见陪伴与变化。', '以今天的讲述或寄语，把心意留给家人。'],
  },
  enterprise: {
    scene: '企业周年',
    intro: '从创业历程、关键人物与重要项目中找到主线，把企业的共同记忆组织成完整故事。',
    usage: '企业周年、内部文化与品牌传播。',
    material: '企业档案、照片与人物访谈；核实发展节点、用途和使用范围。',
    brandLine: '短版按项目约定；参考图不作为企业历史档案。',
    resultTitle: '一部承载共同历程的企业影片',
    frames: ['从企业起点与当时的问题，说明为何出发。', '选取可核实的节点，解释变化的原因。', '用人物、团队与项目行动呈现共同努力。', '连接当下工作与已确认的未来方向。'],
  },
  city: {
    scene: '城市文旅',
    intro: '从一条街区、一个地标或一段生活切入，让有依据的城市记忆与今天的观看者相遇。',
    usage: '街区展陈、文旅传播与公共文化。',
    material: '可核实的照片、地方档案与口述；确认史料、重现和使用范围。',
    brandLine: '现代照片不充当史料；AI 重现另作标识。',
    resultTitle: '让城市记忆拥有今天的表达',
    frames: ['从空间或生活细节，交代讲述范围。', '用核实资料讲变化，不补写未知细节。', '以人物回忆与日常生活连接空间。', '联系当下观看，留下地方文化线索。'],
  },
};

function bespokeCase(id: 'person' | 'family' | 'enterprise' | 'city'): CaseStudy {
  const plan = editorialPlans[id];
  const detail = bespokeScenarioPlans[id];
  const copy = bespokeCopy[id];
  const opening = scenarioPhoto({person:8, family:9, enterprise:10, city:11}[id]);
  const images = [opening, detail.visuals.detail.src, detail.visuals.outcome.src, opening];
  return {
    id, business: 'bespoke', scene: copy.scene,
    title: plan.title,
    subtitle: detail.lead,
    intro: copy.intro,
    image: opening,
    groups: [],
    frames: detail.narrative.map((frame, index) => ({ title: frame.title, text: copy.frames[index], image: images[index % images.length] })),
    brandLine: copy.brandLine,
    usage: copy.usage,
    material: copy.material,
    resultTitle: copy.resultTitle,
  };
}

export const caseStudies: Record<CaseId, CaseStudy> = {
  ...hallCases,
  person: bespokeCase('person'),
  family: bespokeCase('family'),
  enterprise: bespokeCase('enterprise'),
  city: bespokeCase('city'),
};

export function getCaseStudy(id: string): CaseStudy | undefined {
  return Object.prototype.hasOwnProperty.call(caseStudies, id) ? caseStudies[id as CaseId] : undefined;
}
