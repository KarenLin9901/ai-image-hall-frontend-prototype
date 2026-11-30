import type { ComponentType, ReactNode } from 'react';
import { asset, businessName, categoryById, type Business } from './guangdang-data';
import { editorialIntroductions } from './mobile-editorial-data';
import { caseStudies, hallCaseIds, bespokeCaseIds } from './case-studies';
import CaseVisual from './CaseVisual';
import BrandScenario from './BrandScenario';
import ScenarioPlan from './ScenarioPlan';

type ImageComponent = ComponentType<{ src: string; alt: string; className?: string; eager?: boolean }>;
const products = {
  hall: {
    subtitle: '让每一次参与，都生成专属影像。',
    definition: '为一场活动定制主题的 AI 影像互动产品。',
    description: '一套主题模板，多种个性组合。活动方定主题，参与者用自己的照片和选择，生成以本人为主角的短片。通常在 60 秒以内，每个主题一般设置不超过三项选择。',
    steps: ['活动方定主题', '参与者选内容、加照片', '生成个人短片'],
    highlights: [
      ['主题创意定制', '按活动目标设计故事、画面和品牌出现的时机。'],
      ['个性化影像生成', '同一套模板里，参与者选的人物造型、地点或情节会进入自己的短片。'],
      ['低门槛互动', '一张正面照片，加上几项选择，就能参与活动。'],
      ['作品分享与品牌传播', '把产品、活动标识或主题寄语融入片尾，让参与者分享自己的版本。'],
    ],
    process: [
      ['需求沟通', '确定活动目标、参与人群、规模和开放时间。'],
      ['主题策划', '一起定故事、品牌呈现方式和参与者可以选择的内容。'],
      ['模板制作', '制作素材和配置选项，测试不同组合的成片效果。'],
      ['上线部署', '配置小程序或活动入口，完成发布前联调。'],
      ['活动运营与传播', '组织参与者体验、领取和分享作品，汇集活动影像。'],
    ],
  },
  bespoke: {
    subtitle: '让真实的故事，成为值得珍藏的影像。',
    definition: '从真实人物与资料出发的 AI 影片定制服务。',
    description: '从照片、档案和采访出发，由编导梳理故事，团队完成影像制作、声音和后期，交付一部完整影片。',
    steps: ['提供真实资料', '编导梳理故事', '团队制作成片'],
    highlights: [
      ['真实人物与故事', '采访当事人，对照照片、口述与档案，找出值得讲述的经历。'],
      ['历史场景还原', '结合项目可用的深圳广电媒资、历史照片和街区资料设计 AI 重现画面，区分原始资料与创作画面。'],
      ['专业团队交付', '从脚本、样段到配音、剪辑与调色，按观看场合确认交付版本。'],
    ],
    process: [
      ['需求沟通', '确定讲谁的故事、给谁看，以及成片用途。'],
      ['素材采集与故事梳理', '采访当事人，整理人物照片、视频、历史档案和时间线。'],
      ['创意策划与脚本创作', '编导提出叙事结构和画面方案，与委托方确认脚本。'],
      ['AI影像制作', '依照确认的资料完成人物设计、场景还原和动态画面。'],
      ['专业后期与成片交付', '完成配音、配乐、剪辑和调色，审片后交付约定的版本。'],
    ],
  },
};
const sceneCards = {
  brand: ['让参与者进入品牌故事，在自己的短片里体验新品。', '新品推广 · 品牌活动 · 城市形象传播', '红毯子弹时间'],
  event: ['为现场观众设计一段亲自参与、可以带走的影像体验。', '展会互动 · 节庆体验 · 客户答谢会', '动漫节 IP 奇幻之旅'],
  team: ['把员工的入职记忆、岗位和个人成绩拍进同一支短片。', '员工致敬 · 企业文化节 · 周年纪念', '平凡岗位，不凡的我'],
  campus: ['让每位参与者用熟悉的地点和自己的话留下集体记忆。', '毕业季 · 校园活动 · 社群纪念', '我的青春毕业电影'],
  person: ['从重要经历和人生转折中整理一部人物影片。', '银龄纪念 · 创业故事 · 生日回顾', ''],
  family: ['把亲友、同学共同经历的时光连成一个故事。', '家族传承 · 同学聚会 · 恋爱纪念', ''],
  enterprise: ['用企业档案和关键人物讲述一起走过的历程。', '创业历程 · 企业周年 · 团队故事', ''],
  city: ['从一条街、一座村或一段地方史讲起，呈现时代变迁。', '城市记忆 · 地方文化 · 村史', ''],
};
const sections = [['overview', '产品介绍'], ['benefits', '核心亮点'], ['scenes', '场景启发'], ['try', '合作流程']];
function Arrow(){return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>;}
export function EditorialHome({Image}:{Image:ImageComponent}){
 return <div className="ux-home">
   <header className="ux-home-intro"><h1>你想如何创作影像？</h1></header>
   <section className="ux-service-choices" aria-label="了解两类产品">
     {(['hall', 'bespoke'] as const).map(business => {
       const hall = business === 'hall';
       return <a className="ux-service-choice" key={business} href={'#/' + business} data-testid={'home-' + business + '-entry'}>
         <div className="ux-choice-copy"><h2>{businessName(business)}</h2>
           <p>{hall ? '为活动定制主题，每位参与者用自己的照片和选择生成短片。' : '从照片、档案和采访出发，由专业团队为你定制一部完整影片。'}</p>
           <strong>{hall ? '了解互动玩法' : '了解定制服务'}<Arrow/></strong>
         </div>
         <div className="ux-choice-image"><Image src={editorialIntroductions[business].image} alt={hall ? '主题互动创作参考' : '影片定制创作参考'} eager/></div>
       </a>;
     })}
   </section>
 </div>;
}
type ProductProps={business:Business;Image:ImageComponent;activeSection:string;onSection:(id:string)=>void;onSceneVisit:(id:string)=>void;inquiryTo:string};
export function EditorialProduct({business, Image, activeSection, onSection, onSceneVisit, inquiryTo}:ProductProps) {
  const hall = business === 'hall';
  const product = products[business];
  return <article className="journey-product" data-business={business}>
    <nav className="journey-product-nav" aria-label="产品页面目录">
      {sections.map(([id, name]) => <button type="button" key={id} aria-current={activeSection === id ? 'location' : undefined} onClick={() => onSection(id)}>{name}</button>)}
    </nav>
    <header className="journey-product-intro" id={business+'-overview'} data-nav-section="overview" tabIndex={-1}>
      <div className="journey-product-copy"><h1>{businessName(business)}</h1><h2>{product.subtitle}</h2>
        <p><strong>{product.definition}</strong>{product.description}</p>
        <ol className="journey-steps" aria-label="产品使用方式">{product.steps.map(step => <li key={step}>{step}</li>)}</ol>
      </div>
      {hall ? <figure className="journey-product-visual"><Image src={editorialIntroductions.hall.image} alt="品牌主题互动画面参考" eager/><figcaption>产品概念示意</figcaption></figure> :
        <div className="journey-materials">
          <figure className="journey-product-visual"><Image src={asset('images/dongmen-history/dongmen-street-1920.webp')} alt="深圳东门街区资料照片" eager/><figcaption>资料示例 · 深圳东门</figcaption></figure>
          <figure className="journey-product-visual"><Image src={editorialIntroductions.bespoke.image} alt="人物纪念片创作构图" eager/><figcaption>创作示意 · 人物影片</figcaption></figure>
        </div>}
    </header>
    <section className="journey-highlights" id={business+'-benefits'} data-nav-section="benefits" tabIndex={-1}>
      <div className="journey-section-heading"><h2>核心亮点</h2></div>
      <ol className="journey-feature-list">{product.highlights.map(([title, detail]) => <li key={title}><div><h3>{title}</h3><p>{detail}</p></div></li>)}</ol>
    </section>
    <section className="journey-scenarios" id={business+'-scenes'} data-nav-section="scenes" tabIndex={-1}>
      <div className="journey-section-heading"><h2>场景启发</h2></div>
      <div className="journey-case-grid">{(hall ? hallCaseIds : bespokeCaseIds).map(id => {
        const study = caseStudies[id];
        const name = categoryById.get(id)!.title;
        const [line, uses, example] = sceneCards[id];
        return <a className="journey-case-card" key={id} id={'scene-card-'+id} href={'#/category/'+id} data-testid={'product-case-'+id} onClick={()=>onSceneVisit(id)}>
          <div className="journey-case-cover"><CaseVisual Image={Image} src={study.image} sizes="(max-width: 700px) 24vw, (max-width: 1280px) 45vw, 570px" alt=""/></div>
          <div className="journey-case-copy"><h3>{name}</h3><p>{line}</p><p className="journey-uses">{uses}</p>
            <strong>{hall ? '查看玩法' : '查看案例'} · {example || study.title}<Arrow/></strong>
          </div>
        </a>;
      })}</div><p className="journey-footnote">案例以创意方案和画面示意呈现。</p>
    </section>
    <section className="journey-workflow" id={business+'-try'} data-nav-section="try" tabIndex={-1}>
      <div id={business+'-pricing'} className="journey-pricing-anchor"/>
      <div className="journey-section-heading"><h2>合作流程</h2></div>
      <ol>{product.process.map(([title, detail], index) => <li key={title}><span aria-hidden="true">{index + 1}</span><div><h3>{title}</h3><p>{detail}</p></div></li>)}</ol>
      <div className="journey-contact"><h2>{hall ? '一起策划你的活动' : '聊聊你想讲的故事'}</h2>
        <a className="button" href={'#'+inquiryTo}>{hall ? '整理活动需求' : '整理定制需求'}<Arrow/></a><small>可整理与复制需求，尚未发送给团队。</small>
      </div>
    </section>
  </article>;
}
// Historical components remain available for existing editorial integrations.
type PlanProps={categoryId:string;experienceTo?:string;Image:ImageComponent;inquiryTo:string;relatedContent?:ReactNode};
export function EditorialScenario({categoryId,Image,inquiryTo,experienceTo,relatedContent}:PlanProps){return categoryId==='brand'?<BrandScenario Image={Image} inquiryTo={inquiryTo} experienceTo={experienceTo}/>:<ScenarioPlan categoryId={categoryId} Image={Image} inquiryTo={inquiryTo} experienceTo={experienceTo} relatedContent={relatedContent}/>;}
