import { useRef, type ComponentType, type ReactNode } from 'react';
import { getCaseStudy } from './case-studies';
import CaseVisual from './CaseVisual';

type PictureComponent = ComponentType<{ src: string; alt: string; className?: string; eager?: boolean }>;
type Props = { caseId: string; Image: PictureComponent; inquiryTo: string; experienceInquiryTo?: string; experience?: ReactNode; onStartExperience?: () => void; saved?: boolean; onSave?: () => void };

export default function CaseStory({ caseId, Image, inquiryTo, experienceInquiryTo, experience, onStartExperience, saved = false, onSave }: Props) {
  const experienceSection = useRef<HTMLElement>(null);
  const story = getCaseStudy(caseId);
  if (!story) return <section className="case-story case-story-missing"><h1>暂未找到这个案例</h1><a href="#/">返回首页</a></section>;

  const hall = story.business === 'hall';
  const inquiryHref = inquiryTo.startsWith('#') ? inquiryTo : '#' + inquiryTo;
  const projectHref = '#' + (experienceInquiryTo || inquiryTo).replace(/^#/, '');
  const goToExperience = () => {
    onStartExperience?.();
    experienceSection.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    experienceSection.current?.focus({ preventScroll: true });
  };

  return <article className="case-story" data-case={story.id} data-business={story.business}>
    <header className="case-story-hero">
      <div className="case-story-hero-image"><CaseVisual Image={Image} src={story.image} alt={`${story.title}的主题视觉参考`} eager/></div>
      <span className="case-story-badge">创意案例 · 画面参考</span>
      <div className="case-story-hero-copy">
        <p className="case-story-kicker">{hall ? 'AI 影像馆' : 'AI高定影像'} / {story.scene}</p>
        <h1>{story.title}</h1>
        <p>{story.subtitle}</p>
        <div className="case-story-entry-actions">
          {hall && experience && <button className="case-story-action case-story-action-light" type="button" onClick={goToExperience}>体验这个主题<span aria-hidden="true">↓</span></button>}
          <a className="case-story-action case-story-action-light" href={inquiryHref}>{hall ? '整理同类活动需求' : '整理定制需求'}<span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </header>

    {onSave ? <div className="case-story-save-bar"><button type="button" aria-pressed={saved} onClick={onSave}><span aria-hidden="true">{saved?'♥':'♡'}</span>{saved?'已收藏灵感':'收藏灵感'}</button><a href="#/mine?tab=saved">我的收藏<span aria-hidden="true">↗</span></a></div> : null}
    <div className="case-story-content">
      <section className="case-story-intro" aria-labelledby={`${caseId}-intro`}>
        <p className="case-story-kicker">{hall ? '活动需求' : '案例用途'}</p>
        <h2 id={`${caseId}-intro`}>{hall ? story.usage : story.scene + '，从真实资料开始。'}</h2>
        <p className="case-story-lead">{story.intro}</p>
        {!hall && <p className="case-story-context">{story.usage}</p>}
      </section>

      {hall ? <section className="case-story-method" aria-labelledby={`${caseId}-method`}>
        <div className="case-story-section-heading"><p className="case-story-kicker">互动玩法</p><h2 id={`${caseId}-method`}>一张照片，选出你的版本。</h2></div>
        <div className="case-story-options" aria-label="这个主题可选择的内容">{story.groups.map(group => <div key={group.id}><strong>{group.label}</strong><span>{group.year ? '填写年份' : group.dependsOn ? '按上一项匹配' : group.customText ? '可选或自己写' : group.options.length + ' 种选择'}</span></div>)}</div>
        <p className="case-story-note">看完画面参考，在下方体验区选择内容并添加照片。</p>
        {story.groups.filter(group => group.note).map(group => <p className="case-story-note" key={group.id}>{group.note}</p>)}
      </section> : <section className="case-story-material" aria-labelledby={`${caseId}-material`}>
        <div className="case-story-section-heading"><p className="case-story-kicker">创作资料</p><h2 id={`${caseId}-material`}>从这些资料，一起整理故事。</h2></div>
        <p>{story.material}</p>
      </section>}

      <section className="case-story-sequence" aria-labelledby={`${caseId}-sequence`}>
        <div className="case-story-section-heading"><p className="case-story-kicker">{hall ? '连续分镜' : '画面段落'}</p><h2 id={`${caseId}-sequence`}>{hall ? '你的短片，这样展开。' : '让故事，一段段被看见。'}</h2><p className="case-story-note">{hall ? '以下为画面方向示意，实际效果按项目确认。' : '画面为叙事参考，不作为人物经历或历史档案的证明。'}</p></div>
        <ol className="case-story-frames">{story.frames.map((frame, index) => <li key={`${story.id}-${index}`}>
          <figure><div className="case-story-frame-image"> {story.id === 'brand' ? <RedCarpetFrame index={index}/> : <CaseVisual Image={Image} src={frame.image} frame={story.id==='campus'&&index===2?3:index} alt={`${frame.title}：画面方向参考`}/>}<span className="case-story-frame-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span></div><figcaption><h3>{frame.title}</h3><p>{frame.text}</p></figcaption></figure>
        </li>)}</ol>
      </section>

      <section className="case-story-result" aria-labelledby={`${caseId}-result`}>
        <div className="case-story-section-heading"><p className="case-story-kicker">{hall ? '成片构图参考' : '成果参考'}</p><h2 id={`${caseId}-result`}>{story.resultTitle}</h2></div>
        <figure className="case-story-result-figure">
          <div className="case-story-result-image">{story.id === 'brand' ? <RedCarpetFrame index={2}/> : <CaseVisual Image={Image} src={story.frames[story.frames.length - 1]?.image || story.image} frame={3} alt={`${story.title}的成果构图示意`}/>}<span className="case-story-result-label">静态构图示意</span><div className="case-story-result-copy"><small>{story.scene}</small><p>{story.title}</p></div></div>
          <figcaption>{story.brandLine}</figcaption>
        </figure>
        <p className="case-story-note">{hall ? '画面用于说明创意，实际影片效果以项目确认为准。' : '由团队沟通需求、确认方案与报价，再完成制作、审片和交付。'}</p>
      </section>

      {hall ? <section className="case-story-experience" ref={experienceSection} tabIndex={-1} aria-labelledby={`${caseId}-experience`} data-testid="case-experience-section">
        <div className="case-story-section-heading"><p className="case-story-kicker">主题体验</p><h2 id={`${caseId}-experience`}>现在，换你成为主角。</h2></div>
        {experience || <p className="case-story-note">这个主题的体验正在准备中，可先与我们沟通活动需求。</p>}
        <div className="case-story-project-cta"><p>想把这个主题带到你的活动？</p><a href={projectHref}>整理同类活动需求<span aria-hidden="true">↗</span></a></div>
      </section> : <section className="case-story-consult" aria-labelledby={`${caseId}-consult`}>
        <p className="case-story-kicker">专属创作</p><h2 id={`${caseId}-consult`}>把你的故事，交给创作团队。</h2><p>先说说用途与现有资料，制作范围、周期和报价按需求确认。</p><a className="case-story-action" href={inquiryHref}>整理定制需求<span aria-hidden="true">↗</span></a>
      </section>}
    </div>
  </article>;
}

function RedCarpetFrame({index}: {index: number}) {
  const labels = ['红毯上的人物走向定点', '机位环绕中央人物一周', '人物与展开的产品并列入画'];
  return <div className={'red-carpet-shot shot-' + index} role="img" aria-label={labels[index] + '，镜头设计图'}>
    <div className="carpet-floor"/><div className="carpet-light"/><div className="carpet-person"/>
    {index === 1 && <div className="camera-orbit"><span>360°</span></div>}
    {index === 2 && <div className="folding-product"><i/><i/></div>}
  </div>;
}
