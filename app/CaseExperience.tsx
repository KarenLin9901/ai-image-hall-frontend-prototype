import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { optionsFor, validChoice, type CaseGroup, type CaseStudy } from './case-studies';

export type CaseDraft = {
  started: boolean;
  step: 0 | 1 | 2;
  choices: Record<string, string>;
  photo: string;
  authorized: boolean;
};

export function createCaseDraft(): CaseDraft {
  return { started: false, step: 0, choices: {}, photo: '', authorized: false };
}

export function releaseCaseDrafts(drafts: Record<string, CaseDraft>): void {
  const photos = new Set(Object.values(drafts).map(draft => draft.photo).filter(Boolean));
  for (const photo of photos) URL.revokeObjectURL(photo);
}

type CaseExperienceProps = {
  study: CaseStudy;
  draft: CaseDraft;
  onChange: (next: CaseDraft) => void;
  initialOpen?: boolean;
};

const steps = ['选设定', '选照片', '看设定'];
const photoTypes = ['image/jpeg', 'image/png', 'image/webp'];

function hasPhotoSignature(bytes: Uint8Array, type: string): boolean {
  if (type === 'image/jpeg') return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === 'image/png') return [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((byte, index) => bytes[index] === byte);
  return type === 'image/webp' && [0x52, 0x49, 0x46, 0x46].every((byte, index) => bytes[index] === byte)
    && [0x57, 0x45, 0x42, 0x50].every((byte, index) => bytes[index + 8] === byte);
}

function Arrow() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" /></svg>;
}

function describeStory(caseId: string, choices: Record<string, string>) {
  switch (caseId) {
    case 'campus':
      return `从${choices.place}开始，回到${choices.story}的时光。片尾寄语：“${choices.ending}”`;
    case 'team':
      return `${choices.year} 年入职领工牌，走上${choices.role}岗位，在“${choices.highlight}”的时刻迎来企业致敬。`;
    case 'event':
      return `你在${choices.scene}遇见${choices.partner}。你们的冒险：${choices.interaction}`;
    case 'brand':
      return `穿上${choices.look}走上红毯，以“${choices.pose}”定格，环绕一周后与新品同框。`;
    default:
      return '';
  }
}

// A new case gets a new validation lifecycle, even if the parent reuses this slot.
export default function CaseExperience(props: CaseExperienceProps) {
  return <CaseExperiencePanel key={props.study.id} {...props} />;
}

function CaseExperiencePanel({ study, draft, onChange, initialOpen = false }: CaseExperienceProps) {
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const panel = useRef<HTMLElement>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const fallbackText = useRef<HTMLTextAreaElement>(null);
  const alive = useRef(true);
  const latestDraft = useRef(draft);
  const latestChange = useRef(onChange);
  const photoCheck = useRef({ version: 0, pending: '' });
  const copyVersion = useRef(0);
  const [checkingPhoto, setCheckingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [copyState, setCopyState] = useState('');
  const [copyFallback, setCopyFallback] = useState('');
  latestDraft.current = draft;
  latestChange.current = onChange;

  const groups = study.groups || [];
  const open = draft.started || initialOpen;
  const incomplete = groups.filter(group => !validChoice(group, draft.choices));
  const contentReady = groups.length > 0 && incomplete.length === 0;
  const photoReady = !checkingPhoto && (!draft.photo || draft.authorized);
  const storyPreview = contentReady ? describeStory(study.id, draft.choices) : '';
  const summary = [
    '咣当 AI影像 · 我的主题设定',
    '主题：' + study.title,
    ...(study.brandLine ? ['品牌与素材：' + study.brandLine] : []),
    ...groups.map(group => group.label + '：' + (validChoice(group, draft.choices) ? draft.choices[group.id] : '未选择')),
    '短片设想：' + storyPreview,
    ...(study.resultTitle ? ['成果方向：' + study.resultTitle] : []),
    '照片：' + (draft.photo ? '已选，仅用于本页预览，不会上传；复制内容不含照片' : '未选择照片'),
    '以上为文字设定，当前不会生成视频。',
  ].join('\n');

  function update(patch: Partial<CaseDraft>) {
    copyVersion.current += 1;
    setCopyState('');
    setCopyFallback('');
    const next = { ...latestDraft.current, ...patch };
    latestDraft.current = next;
    latestChange.current(next);
  }

  function setChoice(group: CaseGroup, value: string) {
    const choices = { ...latestDraft.current.choices };
    if (choices[group.id] === value) return;
    choices[group.id] = value;
    for (const dependent of groups) {
      if (dependent.dependsOn === group.id) delete choices[dependent.id];
    }
    update({ choices });
  }

  function cancelPhotoCheck() {
    const check = photoCheck.current;
    check.version += 1;
    if (check.pending) URL.revokeObjectURL(check.pending);
    check.pending = '';
  }

  function changeStep(step: CaseDraft['step']) {
    if ((step === 1 && !contentReady) || (step === 2 && (!contentReady || !photoReady))) return;
    if (step !== 1) {
      cancelPhotoCheck();
      setCheckingPhoto(false);
    }
    setPhotoError('');
    update({ step });
  }

  function removePhoto() {
    cancelPhotoCheck();
    setCheckingPhoto(false);
    setPhotoError('');
    const previous = latestDraft.current.photo;
    update({ photo: '', authorized: false });
    if (previous) URL.revokeObjectURL(previous);
    if (photoInput.current) photoInput.current.value = '';
  }

  async function choosePhoto(file: File) {
    cancelPhotoCheck();
    const version = photoCheck.current.version;
    setPhotoError('');
    if (!photoTypes.includes(file.type) || file.size === 0 || file.size > 10 * 1024 * 1024) {
      setCheckingPhoto(false);
      setPhotoError('请选择 10MB 以内的 JPG、PNG 或 WebP 照片。');
      return;
    }
    setCheckingPhoto(true);
    let url = '';
    try {
      const signature = new Uint8Array(await file.slice(0, 12).arrayBuffer());
      if (!alive.current || photoCheck.current.version !== version) return;
      if (!hasPhotoSignature(signature, file.type)) throw new Error('Invalid image format');
      url = URL.createObjectURL(file);
      photoCheck.current.pending = url;
      const image = new window.Image();
      image.src = url;
      await image.decode();
      if (!image.naturalWidth || !image.naturalHeight) throw new Error('Invalid image');
      if (!alive.current || photoCheck.current.version !== version) return;
      const previous = latestDraft.current.photo;
      // Ownership moves to the root draft; component cleanup only owns pending URLs.
      photoCheck.current.pending = '';
      update({ photo: url, authorized: false });
      if (previous && previous !== url) URL.revokeObjectURL(previous);
    } catch {
      if (alive.current && photoCheck.current.version === version) {
        setPhotoError('这张照片无法读取，请选择一张有效的 JPG、PNG 或 WebP 图片。');
      }
    } finally {
      if (url && photoCheck.current.pending === url) {
        URL.revokeObjectURL(url);
        photoCheck.current.pending = '';
      }
      if (alive.current && photoCheck.current.version === version) setCheckingPhoto(false);
    }
  }

  async function copy() {
    if (!contentReady || !photoReady) return;
    const version = ++copyVersion.current;
    const snapshot = summary;
    setCopyState('');
    setCopyFallback('');
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(snapshot);
      if (alive.current && copyVersion.current === version) setCopyState('设定已复制');
    } catch {
      if (alive.current && copyVersion.current === version) {
        setCopyFallback(snapshot);
        setCopyState('可选中下方文字手动复制。');
      }
    }
  }

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      copyVersion.current += 1;
      cancelPhotoCheck();
    };
  }, []);

  useEffect(() => {
    if (initialOpen && !latestDraft.current.started) update({ started: true });
  }, [initialOpen]);

  const previousStage = useRef({ open, step: draft.step });
  useLayoutEffect(() => {
    const changed = previousStage.current.open !== open || previousStage.current.step !== draft.step;
    previousStage.current = { open, step: draft.step };
    if (!open || (!changed && !initialOpen)) return;
    (panel.current?.closest<HTMLElement>('.case-story-experience') || panel.current)?.scrollIntoView({ block: 'start', behavior: 'instant' });
    heading.current?.focus({ preventScroll: true });
  }, [open, draft.step]);

  useEffect(() => {
    if (!copyFallback) return;
    fallbackText.current?.focus();
    fallbackText.current?.select();
  }, [copyFallback]);

  return <section ref={panel} id="case-experience" className="case-experience" data-testid="case-experience" data-case-id={study.id} aria-label={study.title + '主题体验'}>
    {!open ? <div className="ce-invitation">
      <div><p>选出你的版本，看看专属设定。</p></div>
      <button type="button" className="ce-button ce-primary" onClick={() => update({ started: true })}>体验此主题<Arrow /></button>
    </div> : <>
      {draft.step !== 2 ? <header className="ce-header"><p>可在我的中继续；刷新页面后清空。</p></header> : null}
      <nav className="ce-steps" aria-label="主题体验步骤">{steps.map((label, index) => <button type="button" key={label} aria-current={draft.step === index ? 'step' : undefined} disabled={index === 1 ? !contentReady : index === 2 ? !contentReady || !photoReady : false} onClick={() => changeStep(index as CaseDraft['step'])}><span aria-hidden="true">{index + 1}</span><strong>{label}</strong></button>)}</nav>
      <div className="ce-stage" aria-labelledby={id + '-stage'}>
        <div className="ce-stage-heading"><h3 id={id + '-stage'} ref={heading} tabIndex={-1}>{draft.step === 0 ? '选择你的设定' : draft.step === 1 ? '添加一张主角照片' : '我的主角设定'}</h3><p>{draft.step === 0 ? '按提示完成设定，可以先查看文字效果。' : draft.step === 1 ? '照片选填，也可以直接查看设定。' : '可以修改设定，也可以复制文字留存。'}</p></div>
        {draft.step === 0 ? <>
          <div className="ce-groups">{groups.map((group, index) => <fieldset className="ce-group" key={group.id} id={id + '-group-' + group.id} aria-describedby={group.note ? id + '-note-' + index : undefined}>
            <legend>{group.label}</legend>
            {group.note ? <p className="ce-group-note" id={id + '-note-' + index}>{group.note}</p> : null}
            <div className="ce-options">{optionsFor(group, draft.choices).map(option => <button type="button" key={option} aria-pressed={draft.choices[group.id] === option} onClick={() => setChoice(group, option)}>{option}<span aria-hidden="true">{draft.choices[group.id] === option ? '✓' : '+'}</span></button>)}</div>
            {group.dependsOn && !draft.choices[group.dependsOn] && <p className="ce-group-note">请先选择{groups.find(parent => parent.id === group.dependsOn)?.label.replace(/^我的/, '')}。</p>}
            {group.year && <div className="ce-field"><label htmlFor={id + '-year'}>入职年份</label>
              <input id={id + '-year'} aria-invalid={Boolean(draft.choices[group.id]) && !validChoice(group, draft.choices)} aria-describedby={draft.choices[group.id] && !validChoice(group, draft.choices) ? id + '-year-error' : undefined} inputMode="numeric" maxLength={4} placeholder="例如 2018" value={draft.choices[group.id] || ''} onChange={event => setChoice(group, event.target.value)} />
              {draft.choices[group.id] && !validChoice(group, draft.choices) && <small id={id + '-year-error'}>请输入不晚于今年的四位年份。</small>}
            </div>}
            {group.customText && <label className="ce-field">{group.customText}
              <textarea rows={2} value={draft.choices[group.id] || ''} onChange={event => setChoice(group, event.target.value)} />
            </label>}
          </fieldset>)}</div>
          <div className="ce-actions"><div className="ce-progress"><p className="ce-hint" role="status">{contentReady ? '设定已选好' : `已完成 ${groups.length - incomplete.length} / ${groups.length} 项`}</p>
            {incomplete[0] && <button type="button" className="ce-text-button" onClick={() => {
              const field = document.getElementById(id + '-group-' + incomplete[0].id);
              field?.scrollIntoView({block:'center', behavior:'instant'});
              field?.querySelector<HTMLElement>('input,button,textarea')?.focus({preventScroll:true});
            }}>去填写{incomplete[0].label.replace(/^我的/, '')}</button>}</div><button type="button" className="ce-button ce-primary" disabled={!contentReady} onClick={() => changeStep(1)}>下一步<Arrow /></button></div>
        </> : null}
        {draft.step === 1 ? <>
          <div className={'ce-photo-area' + (draft.photo ? ' has-photo' : '')} aria-busy={checkingPhoto}>
            {draft.photo ? <img className="ce-photo" src={draft.photo} alt="已选择的主角照片预览" /> : <div className="ce-photo-placeholder" aria-hidden="true"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="9" cy="8" r="1.5" /><path d="m3 16 5-5 5 5 3-3 5 5" /></svg></div>}
            <div className="ce-photo-controls"><input ref={photoInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={event => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ''; if (file) void choosePhoto(file); }} /><button type="button" className="ce-button ce-secondary" onClick={() => photoInput.current?.click()}>{draft.photo ? '更换照片' : '选择主角照片'}</button>{draft.photo ? <button type="button" className="ce-text-button" onClick={removePhoto}>移除照片</button> : null}<p>JPG、PNG、WebP · 不超过 10MB</p><p className="ce-local-note">仅用于本页预览，不会上传。</p></div>
          </div>
          {checkingPhoto ? <p className="ce-hint" role="status">正在检查照片…</p> : null}
          {photoError ? <p className="ce-error" role="alert">{photoError}</p> : null}
          {draft.photo ? <label className="ce-authorization"><input type="checkbox" checked={draft.authorized} disabled={checkingPhoto} onChange={event => update({ authorized: event.currentTarget.checked })} /><span>我确认有权使用这张照片进行本页预览。</span></label> : null}
          <div className="ce-actions"><button type="button" className="ce-text-button" onClick={() => changeStep(0)}>返回选设定</button><button type="button" className="ce-button ce-primary" disabled={!contentReady || !photoReady} onClick={() => changeStep(2)}>查看我的设定<Arrow /></button></div>
          {draft.photo && !draft.authorized ? <p className="ce-hint">确认照片授权，或移除照片后继续。</p> : null}
        </> : null}
        {draft.step === 2 ? <>
          <div className="ce-result"><div className="ce-result-heading"><span className="ce-complete-mark" aria-hidden="true">✓</span><div><p>我的主题</p><h4>{study.title}</h4></div></div><dl className="ce-summary">{groups.map(group => <div key={group.id}><dt>{group.label}</dt><dd>{validChoice(group, draft.choices) ? draft.choices[group.id] : '未选择'}</dd></div>)}</dl><p className="ce-story-preview"><strong>短片设想</strong>{storyPreview}</p>{study.brandLine ? <p className="ce-brand-line">{study.brandLine}</p> : null}{study.resultTitle ? <p className="ce-result-direction">成果方向 · {study.resultTitle}</p> : null}<div className="ce-result-photo">{draft.photo ? <img src={draft.photo} alt="我的主角照片预览" /> : null}<p>{draft.photo ? '主角照片仅用于本页预览，不会上传' : '未添加主角照片'}</p></div></div>
          <div className="ce-edit-actions"><button type="button" className="ce-text-button" onClick={() => changeStep(0)}>编辑设定</button><button type="button" className="ce-text-button" onClick={() => changeStep(1)}>{draft.photo ? '编辑照片' : '添加照片'}</button></div>
          <div className="ce-actions ce-final-actions"><button type="button" className="ce-button ce-primary" disabled={!contentReady || !photoReady} onClick={() => void copy()}>复制我的设定</button><button type="button" className="ce-button ce-secondary" disabled aria-describedby={id + '-service'}>视频生成暂未开放</button></div>
          <p className="ce-hint" id={id + '-service'}>复制内容仅含文字，不含照片；当前不会生成视频。</p>
          <p className="ce-copy-state" role="status">{copyState}</p>
          {copyFallback ? <div className="ce-copy-fallback"><label htmlFor={id + '-copy'}>手动复制设定</label><textarea id={id + '-copy'} ref={fallbackText} readOnly value={copyFallback} rows={10} onFocus={event => event.currentTarget.select()} /><button type="button" className="ce-text-button" onClick={() => { fallbackText.current?.focus(); fallbackText.current?.select(); }}>选中全部文字</button></div> : null}
          <div className="ce-continue"><a className="ce-mine-link" href="#/mine?tab=experience">去我的，稍后继续<Arrow /></a><p>可在我的中继续；刷新页面后清空。</p></div>
        </> : null}
      </div>
    </>}
  </section>;
}
