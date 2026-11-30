import type { ComponentType } from 'react';
import type { CaseDraft } from './CaseExperience';
import { businessName, type Business } from './guangdang-data';
import { getCaseStudy, validChoice } from './case-studies';
import CaseVisual from './CaseVisual';

export type InquiryDraft = { direction: string; description: string; organization: string; timing: string; scope: string; name: string; contact: string };
type Props = {
  route: string;
  drafts: Record<string, CaseDraft>;
  caseOrder: string[];
  inquiries: Record<string, InquiryDraft>;
  savedIds: string[];
  persistent: boolean;
  onUnsave: (id: string) => void;
  inquiryLink: (key: string) => string;
  Image: ComponentType<{ src: string; alt: string; className?: string; eager?: boolean }>;
};

function Arrow() { return <span aria-hidden="true">↗</span>; }

export default function MySpace({ route, drafts, caseOrder, inquiries, savedIds, persistent, onUnsave, inquiryLink, Image }: Props) {
  const query = new URLSearchParams(route.split('?')[1] || '');
  const tab = query.get('tab') === 'experience' ? 'experience' : query.get('tab') === 'requests' ? 'requests' : 'saved';
  const activeDrafts = Object.entries(drafts).filter(([, draft]) => draft.started).sort(([a], [b]) => caseOrder.indexOf(a) - caseOrder.indexOf(b));
  const activeInquiries = Object.entries(inquiries).filter(([, draft]) => Boolean(draft.description || draft.organization || draft.name || draft.contact || draft.timing || draft.scope));
  const saved = savedIds.map(getCaseStudy).filter(study => Boolean(study));
  const tabs = [{ id: 'saved', label: '灵感收藏', count: saved.length }, { id: 'experience', label: '我的体验', count: activeDrafts.length }, { id: 'requests', label: '我的需求', count: activeInquiries.length }];
  return <div className="my-space">
    <header className="my-space-heading"><p>你的影像空间</p><h1>我的</h1><span>收藏灵感，继续创作。</span></header>
    <nav className="my-space-tabs" aria-label="我的内容">{tabs.map(item => <a key={item.id} href={'#/mine?tab=' + item.id} aria-current={tab === item.id ? 'page' : undefined}>{item.label}<span>{item.count}</span></a>)}</nav>

    {tab === 'saved' ? <section aria-label="灵感收藏" className="my-space-section">
      <div className="my-section-heading"><h2>留住喜欢的灵感</h2><p>从收藏的案例，继续体验或发起定制。</p></div>
      {saved.length ? <div className="my-content-list">{saved.map(study => study ? <article className="my-inspiration" key={study.id}>
        <a className="my-content-link" href={'#/category/' + study.id + '?from=mine&tab=saved'}>
          <div className="my-thumb"><CaseVisual Image={Image} src={study.image} alt=""/></div>
          <div><small>{businessName(study.business)} · {study.scene}</small><h3>{study.title}</h3><p>{study.business === 'hall' ? '查看案例，体验这个主题' : '查看案例，构思你的影片'}</p></div><Arrow/>
        </a><button className="my-remove" type="button" onClick={() => onUnsave(study.id)} aria-label={'取消收藏：' + study.title}>取消收藏</button>
      </article> : null)}</div> : <div className="my-empty"><span aria-hidden="true">♡</span><h3>遇到喜欢的案例，先收藏</h3><p>在案例页点“收藏灵感”，下次从这里继续。</p><div className="my-product-links"><a href="#/hall">了解AI影像馆<Arrow/></a><a href="#/bespoke">了解AI高定影像<Arrow/></a></div></div>}
      <p className="my-storage-note">{persistent ? '收藏保存在当前设备，无需登录。' : '当前浏览器无法保存收藏；本次浏览中仍可查看。'}</p>
    </section> : null}

    {tab === 'experience' ? <section aria-label="我的体验" className="my-space-section">
      <div className="my-section-heading"><h2>接着完成你的主角设定</h2><p>回到对应主题，继续选择内容或添加照片。</p></div>
      {activeDrafts.length ? <div className="my-content-list">{activeDrafts.map(([id, draft]) => { const study = getCaseStudy(id); if (!study) return null; const count = study.groups.filter(group => validChoice(group, draft.choices)).length; return <a className="my-content-link my-resume" key={id} href={'#/category/' + id + '?section=experience&from=mine&tab=experience'}><div className="my-thumb"><CaseVisual Image={Image} src={study.image} alt=""/></div><div><small>AI影像馆 · {study.scene}</small><h3>{study.title}</h3><p>{draft.step === 2 ? '设定已就绪 · 可查看或修改' : `已选 ${count}/${study.groups.length} 项${draft.photo ? ' · 已添加照片' : ''}`}</p><strong>{draft.step === 2 ? '查看我的设定' : '继续体验'}<Arrow/></strong></div></a>; })}</div> : <div className="my-empty"><span aria-hidden="true">▷</span><h3>从一个喜欢的主题开始</h3><p>了解产品，选一个案例，试试以你为主角的影像设定。</p><a className="my-primary" href="#/hall">了解AI影像馆<Arrow/></a></div>}
      <div className="my-work-status"><h3>我的作品</h3><p>暂无作品。当前可以体验内容设定，视频生成暂未开放。</p></div>
      <p className="my-storage-note">体验与照片在本次浏览内保留，刷新页面后清空。照片不会上传。</p>
    </section> : null}

    {tab === 'requests' ? <section aria-label="我的需求" className="my-space-section">
      <div className="my-section-heading"><h2>把想法，慢慢整理成需求</h2><p>继续补充，或复制需求单与团队沟通。</p></div>
      {activeInquiries.length ? <div className="my-content-list">{activeInquiries.map(([key, draft]) => { const [business, id] = key.split(':'); const study = getCaseStudy(id); return <a className="my-request" key={key} href={'#' + inquiryLink(key)}><div><small>{business === 'hall' || business === 'bespoke' ? businessName(business as Business) : '影像需求'} · 尚未发送</small><h3>{draft.organization || study?.title || draft.direction || '我的影像需求'}</h3><p>{draft.description || '继续补充你的想法'}</p><strong>继续完善需求<Arrow/></strong></div></a>; })}</div> : <div className="my-empty"><span aria-hidden="true">✎</span><h3>有想法，随时记下来</h3><p>可以先写用途和期待，之后再补充细节。</p><div className="my-product-links"><a href="#/cooperate?product=hall&source=mine">填写活动需求<Arrow/></a><a href="#/cooperate?product=bespoke&source=mine">填写影片需求<Arrow/></a></div></div>}
      <p className="my-storage-note">需求在本次浏览内保留，刷新页面后清空。不会自动发送。</p>
    </section> : null}
  </div>;
}
