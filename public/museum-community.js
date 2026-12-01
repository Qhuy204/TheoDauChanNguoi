import {schoolCategories, shareCategories} from './museum-categories.js';
import {museumFormData,museumResponse} from './museum-form.js';

export function mountCommunity() {
  const form = document.getElementById('share-form');
  const status = document.getElementById('share-status');
  const select = form.elements.namedItem('category');
  const submit = form.querySelector('button[type=submit]');
  for (const [value,label] of Object.entries(shareCategories)) select.add(new Option(label,value));
  let submissionId;
  let entries = [];
  const sections = [
    {controls:document.getElementById('school-categories'), list:document.getElementById('school-items'), categories:schoolCategories, selected:'', empty:'Chưa có việc tốt nào được đăng trong mục này.'},
    {controls:document.getElementById('share-categories'), list:document.getElementById('share-items'), categories:shareCategories, selected:'', empty:'Chưa có bài chia sẻ nào trong mục này.'},
  ];
  const el = (tag,text) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    return node;
  };
  for (const section of sections) {
    for (const [id,label] of [['','Tất cả'],...Object.entries(section.categories)]) {
      const button = el('button',label);
      button.type = 'button';
      button.setAttribute('aria-pressed',String(!id));
      button.addEventListener('click',()=>{
        section.selected = id;
        section.controls.querySelectorAll('button').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
        renderSection(section);
      });
      section.controls.append(button);
    }
  }
  function renderSection(section) {
    const matches = entries.filter(item => Object.hasOwn(section.categories,item.category) && (!section.selected || item.category === section.selected));
    section.list.replaceChildren();
    if (!matches.length) section.list.append(el('p',section.empty));
    for (const entry of matches) {
      const article = el('article');
      article.className = 'community-entry';
      if (entry.image_type) {
        const image = el('img');
        image.src = '/api/museum/image/' + encodeURIComponent(entry.id);
        image.alt = 'Ảnh kèm theo bài ' + entry.title;
        image.loading = 'lazy';
        const full = el('a');
        full.href = image.src;
        full.target = '_blank';
        full.rel = 'noopener noreferrer';
        full.setAttribute('aria-label','Xem ảnh đầy đủ (mở trong thẻ mới)');
        full.append(image);
        article.append(full);
      }
      const meta = el('p',section.categories[entry.category] + ' · ' + entry.display_name);
      meta.className = 'museum-note';
      const body = el('p',entry.body);
      body.className = 'community-body';
      article.append(meta,el('h3',entry.title),body);
      if (entry.video_url?.startsWith('https://www.youtube.com/watch?v=')) {
        const link = el('a','Xem video trên YouTube ↗');
        link.href = entry.video_url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        article.append(link);
      }
      section.list.append(article);
    }
  }
  let loading;
  async function load() {
    if (loading) return loading;
    loading = loadEntries().finally(()=>{loading=undefined;});
    return loading;
  }
  async function loadEntries() {
    try {
      const response = await fetch('/api/museum/entries',{cache:'no-store',signal:AbortSignal.timeout(15000)});
      entries = (await museumResponse(response)).items;
      sections.forEach(renderSection);
    } catch {
      for (const section of sections) {
        const retry = el('button','Thử tải lại');
        retry.type='button';
        retry.className='button button-outline';
        retry.addEventListener('click',load,{once:true});
        section.list.replaceChildren(el('p','Chưa tải được bài.'),retry);
      }
    }
  }
  const updateCategory = () => {
    form.elements.namedItem('image').required = select.value === 'tranh-ve';
    form.elements.namedItem('videoUrl').required = select.value === 'video';
  };
  form.addEventListener('input',()=>{submissionId=undefined;updateCategory();});
  form.addEventListener('change',updateCategory);
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    const fields = [...form.querySelectorAll('input,select,textarea')];
    status.textContent = 'Đang gửi bài…';
    try {
      const preparing = museumFormData(form);
      fields.forEach(field=>{field.disabled=true;});
      const payload = await preparing;
      submissionId ||= crypto.randomUUID();
      payload.set('id',submissionId);
      const response = await fetch('/api/museum/entries',{method:'POST',body:payload,headers:{'X-Requested-With':'museum'},signal:AbortSignal.timeout(25000)});
      await museumResponse(response);
      status.textContent = 'Đã gửi bài. Thầy cô sẽ duyệt trước khi đăng.';
      form.reset();
      updateCategory();
      submissionId = undefined;
    } catch (error) {
      status.textContent = error instanceof Error && error.name === 'Error' ? error.message : 'Chưa gửi được bài. Em thử lại nhé.';
    } finally {
      fields.forEach(field=>{field.disabled=false;});
      submit.disabled = false;
    }
  });
  updateCategory();
  submit.disabled = false;
  load();
  addEventListener('storage',event=>{if(event.key==='cms:museum-changed')load();});
  addEventListener('pageshow',event=>{if(event.persisted)load();});
  try {
    if (!sessionStorage.getItem('museum-visit-counted')) {
      sessionStorage.setItem('museum-visit-counted','1');
      fetch('/api/museum/visit',{method:'POST',headers:{'X-Requested-With':'museum'},keepalive:true})
        .then(response=>{if(!response.ok)sessionStorage.removeItem('museum-visit-counted');})
        .catch(()=>sessionStorage.removeItem('museum-visit-counted'));
    }
  } catch {}
}
