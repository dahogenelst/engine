import { Controller } from '@hotwired/stimulus';
import notify from '../notify';

const HIGHLIGHTER = '<div id="locomotive-highlighter-actions" class="locomotive-highlighter-text" style="display: none"><a href="#">' +
  '<i class="locomotive-fa locomotive-fa-pencil"></i></a></div>' +
  '<div id="locomotive-highlighter-bar" class="locomotive-highlighter-text" style="display: none"></div>';

// Live editing: the page in the iframe next to the form of its editable elements.
// - a link followed in the preview loads the form of that page (and its address)
// - the texts typed and the images picked show in the preview; the text picked in the preview ("Edit") gets the focus
// - the form is saved without leaving the page (its file inputs come back up to date), or the page reloads once the
//   value of a select changed (it may change the template)
export default class extends Controller {
  static targets = ['iframe'];

  connect() {
    this.listeners = {
      input:                  event => this.text(event),
      change:                 event => { if (event.target.matches('.editable-elements select')) this.needReload = true; },
      click:                  event => this.selectText(event),
      submit:                 event => this.save(event),
      'file-input:changed':   event => this.image(event),
      'file-input:removed':   event => this.image(event, 'removed'),
      'editable-elements:region': event => this.scrollTo(`span.locomotive-block-anchor[data-element-id="${CSS.escape(event.detail.name)}"]`)
    };
    Object.entries(this.listeners).forEach(([type, listener]) => this.element.addEventListener(type, listener));

    const doc = this.iframeTarget.contentDocument; // loaded before this controller?
    if (doc?.readyState === 'complete' && doc.location.href !== 'about:blank') this.load();
  }

  disconnect() {
    Object.entries(this.listeners).forEach(([type, listener]) => this.element.removeEventListener(type, listener));
    clearTimeout(this.hiding);
  }

  toggle() {
    this.element.classList.toggle('actionbar-closed');
  }

  reload() {
    this.iframeTarget.src = this.previewUrl;
  }

  load() {
    let doc, path;
    try { // another site (cross-origin, X-Frame-Options) can't be edited: back to the page shown before
      doc  = this.iframeTarget.contentDocument;
      path = doc.querySelector('meta[name=locomotive-editable-elements-path]')?.content;
    } catch (e) {
      this.reload();
      notify(this.iframeTarget.dataset.redirectionError, 'warning');
      return;
    }
    if (!path || doc.getElementById('locomotive-highlighter-actions')) return;

    if (this.previewUrl) { // a link followed in the preview: the form of that page
      history.replaceState({ live_editing: true }, '', path);
      this.replaceForm(fetch(path, { headers: { 'X-Requested-With': 'XMLHttpRequest' } }));
    }
    this.previewUrl = doc.location.href;
    this.prepare(doc);
  }

  // the highlighter of the texts, its stylesheet, the warning before leaving the page with changes not saved
  prepare(doc) {
    const win = doc.defaultView;

    doc.head.insertAdjacentHTML('beforeend', `<link rel="stylesheet" media="screen" href="${this.iframeTarget.dataset.stylePath}">`);
    doc.body.insertAdjacentHTML('beforeend', HIGHLIGHTER);
    doc.querySelector('#locomotive-highlighter-actions a').append(this.iframeTarget.dataset.editLabel);

    doc.querySelectorAll('.locomotive-editable-text').forEach(text => { if (text.offsetHeight === 0) text.style.display = 'block'; });

    doc.addEventListener('mouseover', event => {
      const text = event.target.closest?.('.locomotive-editable-text');
      if (text) this.highlight(doc, text);
      else if (event.target.closest?.('.locomotive-highlighter-text')) clearTimeout(this.hiding);
    });
    doc.addEventListener('mouseout', event => {
      if (event.target.closest?.('.locomotive-editable-text, .locomotive-highlighter-text')) {
        this.hiding = setTimeout(() => doc.querySelectorAll('.locomotive-highlighter-text').forEach(el => { el.style.display = 'none'; }), 600);
      }
    });
    doc.querySelector('#locomotive-highlighter-actions a').addEventListener('click', event => {
      event.preventDefault();
      doc.querySelectorAll('.locomotive-highlighter-text').forEach(el => { el.style.display = 'none'; });
      this.edit(this.highlighted);
    });

    win.addEventListener('beforeunload', event => {
      if (this.element.querySelector('form[data-unsaved]')) event.preventDefault();
    });
  }

  highlight(doc, text) {
    const win  = doc.defaultView;
    const rect = text.getBoundingClientRect();
    const top  = rect.top + win.scrollY, left = rect.left + win.scrollX;

    clearTimeout(this.hiding);
    this.highlighted = text.dataset.elementId;
    Object.assign(doc.getElementById('locomotive-highlighter-actions').style, { display: 'block', top: `${top - 32}px`, left: `${left - 10}px`, width: `${rect.width}px` });
    Object.assign(doc.getElementById('locomotive-highlighter-bar').style, { display: 'block', top: `${top}px`, left: `${left - 10}px`, height: `${rect.height}px` });
  }

  // the field of the text picked in the preview: all the regions, the field in sight and focused
  edit(id) {
    const group = this.element.querySelector(`#editable-text-${CSS.escape(id)}`);
    this.element.classList.remove('actionbar-closed');
    if (!group) return;

    const region = this.element.querySelector('select[name=block]');
    if (region?.value) {
      region.value = '';
      region.dispatchEvent(new Event('change', { bubbles: true }));
    }

    group.classList.add('highlighted');
    setTimeout(() => group.classList.remove('highlighted'), 200);

    const field = ['.ProseMirror', '.CodeMirror textarea', 'textarea', 'input[type=text]'].map(selector => group.querySelector(selector)).find(Boolean);
    field?.focus();
    group.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  text(event) {
    const group = event.target.closest('.editable-elements .form-group');
    if (!group || !event.target.matches('textarea, input[type=text]')) return;

    this.elements(group).forEach(element => { element.innerHTML = event.target.value; });
  }

  // a label of a text: the preview scrolls to it
  selectText(event) {
    const group = event.target.closest('.form-group.rte, .form-group.text');
    if (group && event.target.closest('label')) this.scrollTo(`span.locomotive-editable-text[data-element-id="${CSS.escape(this.elementId(group))}"]`);
  }

  async image(event, removed) {
    const group = event.target.closest('.editable-elements .form-group');
    if (!group) return;

    let elements = this.elements(group);
    if (elements.length === 0 && group.dataset.path) { // the images showing the file: Steam tags their url with its path
      const marker = CSS.escape(`editable-path=${group.dataset.path}`);
      elements = [...this.document?.querySelectorAll(`[style*='${marker}'], img[src*='${marker}']`) || []];
      elements.forEach(element => { element.dataset.elementId = this.elementId(group); });
    }
    if (elements.length === 0) return;

    const url = removed ? group.querySelector('input[name*="[default_source_url]"]')?.value
      : event.detail.url || group.querySelector('input[name*="[content]"]')?.value;
    const src = await this.resize(url, event.target.dataset.resizeFormat);

    elements.forEach(element => {
      if (element.nodeName === 'IMG') element.src = src;
      else element.style.backgroundImage = `url('${src}')`;
    });
  }

  // the image cropped / resized as the template asks for (Locomotive::Middlewares::ImageThumbnail)
  async resize(url, format) {
    if (!format || !url) return url;

    const body = new FormData();
    body.append('image', url);
    body.append('format', format);

    try {
      const response = await fetch(this.iframeTarget.dataset.thumbnailUrl, { method: 'POST', body });
      return response.ok ? await response.text() : url;
    } catch (e) {
      return url;
    }
  }

  async save(event) {
    const form = event.target;
    if (!form.matches('form[data-remote]')) return;
    event.preventDefault();

    const token    = document.querySelector('meta[name=csrf-token]');
    const response = await fetch(form.action, {
      method:   'POST',
      body:     new FormData(form),
      headers:  { 'X-Requested-With': 'XMLHttpRequest', 'X-Flash': 'true', ...(token && { 'X-CSRF-Token': token.content }) }
    });
    const message = response.headers.get('X-Message');

    if (message) notify(decodeURIComponent(JSON.parse(message)), response.ok ? 'success' : 'danger');

    if (response.ok && this.needReload) location.reload();
    else this.replaceForm(response);
  }

  async replaceForm(response) {
    const html = await (await response).text();
    this.needReload = false;
    this.element.querySelector('.actionbar .content').innerHTML = html;
  }

  scrollTo(selector) {
    const element = this.document?.querySelector(selector);
    if (element) this.document.defaultView.scrollTo({ top: element.getBoundingClientRect().top + this.document.defaultView.scrollY, behavior: 'smooth' });
  }

  elements(group) {
    return [...(this.document?.querySelectorAll(`[data-element-id="${CSS.escape(this.elementId(group))}"]`) || [])];
  }

  elementId(group) {
    return group.id.replace(/^editable-[a-z]+-/, '');
  }

  get document() {
    try { return this.iframeTarget.contentDocument; } catch (e) { return null; }
  }
}
