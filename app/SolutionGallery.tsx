import { useLayoutEffect, useEffect, useState, type ComponentType } from 'react';
import { publishedWorks, getShowcaseSlides, type Media } from './guangdang-data';
import { caseStudies, hallCaseIds } from './case-studies';
import { experiencePathFor } from './experience-navigation';
import { isPublishedAndAuthorized } from './guangdang-guards';

type Props = {
  route: string;
  view: { scroll: number };
  Image: ComponentType<{ src: string; alt: string; eager?: boolean }>;
  MediaDisplay: ComponentType<{ media: Media }>;
};

export default function SolutionGallery({ route, view, Image, MediaDisplay }: Props) {
  useLayoutEffect(() => {
    const frame = requestAnimationFrame(() => {
      window.scrollTo({top:view.scroll,behavior:'instant'});
      window.addEventListener('scroll', save, {passive:true});
    });
    function save() { view.scroll = window.scrollY; }
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', save); };
  }, [view]);
  const params = new URLSearchParams(route.split('?')[1]);
  const samples = params.get('view') === 'published' || (!params.has('view') && params.get('product') === 'bespoke');
  const product = params.get('product');
  const works = publishedWorks.filter(work => isPublishedAndAuthorized(work) && work.media.type === 'video' && (!product || work.business === product));
  return <section className="experience-library">
    <h1>立即体验</h1>
    <nav className="library-tabs" aria-label="体验内容">
      <a href="#/works" aria-current={!samples ? 'page' : undefined}>互动 Demo</a>
      <a href="#/works?view=published" aria-current={samples ? 'page' : undefined}>样片</a>
    </nav>
    {samples ? <>
      <h2>样片</h2>
      {works.length ? works.map(work => <article key={work.id}><MediaDisplay media={work.media}/><h3>{work.title}</h3></article>) :
        <p>正式样片待上架。</p>}
      <LocalSamples/>
    </> : <>
      <div className="library-grid">{hallCaseIds.map(id => {
        const study = caseStudies[id];
        return <a className="library-card" key={id} href={'#/category/'+id+'?from=solutions&section=experience'}>
          <Image src={study.image} alt=""/><div><small>{study.scene}</small><h2>{study.title}</h2><p>{study.groups.map(group => group.label.replace(/^我的/, '')).join(' · ')}</p><strong>开始体验 →</strong></div>
        </a>;
      })}</div>
      <details className="theme-demo-list"><summary>更多主题 Demo</summary><ul>{getShowcaseSlides('hall').map(theme =>
        <li key={theme.id}><a href={'#'+theme.to}>{theme.title}<span aria-hidden="true"> →</span></a></li>)}</ul></details>
      <h2>自由试用</h2><div className="library-tabs">
        <a href={'#'+experiencePathFor('template','/works')}>模板设定体验 →</a>
        <a href={'#'+experiencePathFor('custom','/works')}>自定义故事体验 →</a>
      </div>
    </>}
  </section>;
}

// Review copies stay on the development machine and are excluded from the published build.
function LocalSamples() {
  const [files,setFiles] = useState<{file:string; title:string}[]>([]);
  useEffect(() => {
    if (!import.meta.env.DEV || !['localhost','127.0.0.1','[::1]'].includes(location.hostname)) return;
    const controller = new AbortController();
    fetch(import.meta.env.BASE_URL+'.local-samples/index.json',{signal:controller.signal})
      .then(response => response.ok ? response.json() : [])
      .then(list => { if (Array.isArray(list)) setFiles(list.filter(item => item && typeof item.title === 'string' && /^sample-\d+\.mp4$/.test(item.file))); })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  if (!files.length) return null;
  return <section><h2>本机历史样片</h2><p>供项目内部审阅。</p>
    <div className="library-grid">{files.map(({file:name, title}) => {
      return <article key={name}><video controls playsInline preload="metadata" poster={import.meta.env.BASE_URL+'.local-samples/'+encodeURIComponent(name+'.jpg')} src={import.meta.env.BASE_URL+'.local-samples/'+encodeURIComponent(name)} aria-label={title}/><h3>{title}</h3></article>;
    })}</div></section>;
}
