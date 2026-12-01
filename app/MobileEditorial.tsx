import type { ComponentType, ReactNode } from 'react';
import { asset, businessName, reference, type Business } from './guangdang-data';
import { editorialIntroductions } from './mobile-editorial-data';
import { caseStudies, hallCaseIds, bespokeCaseIds } from './case-studies';
import { products } from './product-copy';
import CaseVisual from './CaseVisual';
import BrandScenario from './BrandScenario';
import ScenarioPlan from './ScenarioPlan';

type ImageComponent = ComponentType<{ src: string; alt: string; className?: string; eager?: boolean }>;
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
         <div className="ux-choice-image"><Image src={asset(hall ? 'images/guangdang/ref-2.png' : 'images/guangdang/ref-3.png')} alt={hall ? '主题互动创作参考' : '影片定制创作参考'} eager/></div>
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
        <div className="product-original-copy"><h3>产品介绍</h3>{product.introduction.map(line => <p key={line}>{line}</p>)}</div>
      </div>
      {hall ? <figure className="journey-product-visual"><Image src={reference(2)} alt="人物参与拍摄与互动的画面示意" eager/><figcaption>参与者与影像创作</figcaption></figure> :
        <div className="journey-materials">
          <figure className="journey-product-visual"><Image src={asset('images/dongmen-history/dongmen-street-1920.webp')} alt="深圳东门街区资料照片" eager/><figcaption>资料示例 · 深圳东门</figcaption></figure>
          <figure className="journey-product-visual"><Image src={editorialIntroductions.bespoke.image} alt="人物纪念片创作构图" eager/><figcaption>创作示意 · 人物影片</figcaption></figure>
        </div>}
    </header>
    <section className="journey-highlights" id={business+'-benefits'} data-nav-section="benefits" tabIndex={-1}>
      <div className="journey-section-heading"><h2>核心亮点</h2><p>{product.highlightTitle}</p></div>
      <ol className="journey-feature-list">{product.highlights.map(([title, detail]) => <li key={title}><div><h3>{title}</h3><p>{detail}</p></div></li>)}</ol>
    </section>
    <section className="journey-scenarios" id={business+'-scenes'} data-nav-section="scenes" tabIndex={-1}>
      <div className="journey-section-heading"><h2>场景启发</h2><p>{product.sceneTitle}</p></div>
      <div className="journey-case-grid">{(hall ? hallCaseIds : bespokeCaseIds).map(id => {
        const study = caseStudies[id];
        const scene = id in products.hall.scenes ? products.hall.scenes[id as keyof typeof products.hall.scenes] : products.bespoke.scenes[id as keyof typeof products.bespoke.scenes];
        return <a className="journey-case-card" key={id} id={'scene-card-'+id} href={'#/category/'+id} data-testid={'product-case-'+id} onClick={()=>onSceneVisit(id)}>
          <div className="journey-case-cover"><CaseVisual Image={Image} src={id === 'brand' ? editorialIntroductions.hall.image : study.image} sizes="(max-width: 700px) 24vw, (max-width: 1280px) 45vw, 570px" alt=""/></div>
          <div className="journey-case-copy"><div className="scene-overview"><h3>{scene.title}</h3><p>{scene.position}</p></div><ul className="scene-directions">{scene.lines.map(line => <li key={line}>{line}</li>)}</ul>
            <strong>{scene.action}<Arrow/></strong>
          </div>
        </a>;
      })}</div><p className="journey-footnote">案例以创意方案和画面示意呈现。</p>
    </section>
    <section className="journey-workflow" id={business+'-try'} data-nav-section="try" tabIndex={-1}>
      <div id={business+'-pricing'} className="journey-pricing-anchor"/>
      <div className="journey-section-heading"><h2>合作流程</h2>{product.processTitle && <p>{product.processTitle}</p>}</div>
      <ol>{product.process.map(([title, detail], index) => <li key={title}><span aria-hidden="true">{index + 1}</span><div><h3>{title}</h3><p>{detail}</p></div></li>)}</ol>
      <div className="journey-contact"><h2>{product.endingTitle}</h2>{product.ending.map(line => <p key={line}>{line}</p>)}
        <a className="button" href={'#'+inquiryTo}>{hall ? '整理活动需求' : '整理定制需求'}<Arrow/></a><small>可整理与复制需求，尚未发送给团队。</small>
      </div>
    </section>
  </article>;
}
// Historical components remain available for existing editorial integrations.
type PlanProps={categoryId:string;experienceTo?:string;Image:ImageComponent;inquiryTo:string;relatedContent?:ReactNode};
export function EditorialScenario({categoryId,Image,inquiryTo,experienceTo,relatedContent}:PlanProps){return categoryId==='brand'?<BrandScenario Image={Image} inquiryTo={inquiryTo} experienceTo={experienceTo}/>:<ScenarioPlan categoryId={categoryId} Image={Image} inquiryTo={inquiryTo} experienceTo={experienceTo} relatedContent={relatedContent}/>;}
