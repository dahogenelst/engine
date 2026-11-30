import store from '../store';
import { decodeLinkResource, findParentElement, cancelEvent } from '../utils/misc';
import { startsWith } from 'lodash';

const findSection = (_window, sectionId) => {
  const sectionSelector = `[data-locomotive-section-id='${sectionId}'], #locomotive-section-${sectionId}`;
  return _window.document.querySelector(sectionSelector);
}

// the HTML of a section, its scripts run once inserted in the preview (like jQuery did)
const parseHTML = (_window, html) => _window.document.createRange().createContextualFragment(html);

const sendEvent = (elem, type, data) => {
  if (elem === null || elem === undefined) return false;

  // console.log('firing', `locomotive::${type}`, data);

  var event = new CustomEvent(
    `locomotive::${type}`,
    { bubbles: true, detail: data || {} }
  );

  elem.dispatchEvent(event);
}

const scrollTo = (_window, elem) => {
  if (!elem) return false;

  _window.scrollTo({ top: elem.getBoundingClientRect().top + _window.scrollY, behavior: 'smooth' });
}

const pokeSection = (_window, action, sectionId, blockId) => {  
  return new Promise((resolve, reject) => {
    var elem, eventName, eventData;

    if (!_window) {
      return reject('Window is not ready yet');
    }

    if (blockId) {
      const value = `section-${sectionId}-block-${blockId}`;

      elem      = _window.document.querySelector(`[data-locomotive-block='${value}']`);
      eventName = `block::${action}`;
      eventData = { sectionId, blockId };
    } else {
      elem      = findSection(_window, sectionId);
      eventName = `section::${action}`;
      eventData = { sectionId };
    }

    if (action === 'select' && !elem?.classList.contains('no-scroll')){
      scrollTo(_window, elem);
    }

    sendEvent(elem, eventName, eventData);

    resolve(true);
  });
}

// General

// After this time out, we warn the editor with an error messages
export const PREVIEW_LOADING_TIME_OUT = 20000; // 20 seconds

export function reload(_window, location) {
  // console.log(reload, _window, location);
  _window.document.location.href = location;
}

export function prepareLinks(_window) {
  _window.document.body.addEventListener('click', event => {
    var link = findParentElement('a', event.target);

    var setting = event.target.closest('[data-locomotive-editor-setting]');

    if (link && !setting) {
      const url       = link.getAttribute('href');
      const resource  = decodeLinkResource(url);

      // first case: link built by the RTE
      if (resource !== null && resource.type !== '_external')
        return;

      // second case: don't handle urls to an external site
      if (url && url[0] !== '/' && url[0] !== '#') {
        alert("This link cannot be opened inside the editor.");
        return cancelEvent(event);
      }

      return true;
    }
  })
}

export function prepareHighlighText(_window, selectTextInput) {
  _window.document.head.insertAdjacentHTML('beforeend',
    '<style type="text/css">:root { --locomotive-editor-outline-color: #1D77C3; } ' +
    '[data-locomotive-editor-setting]:hover { outline: 2px solid var(--locomotive-editor-outline-color) !important; }</style>'
  );

  _window.document.addEventListener('click', function(event) {
    const element = event.target.closest('[data-locomotive-editor-setting]');
    if (!element) return;

    const textId = element.dataset.locomotiveEditorSetting;

    // don't touch A nodes within the text
    if (event.target.nodeName === 'A' && !textId)
      return true;

    event.stopPropagation() & event.preventDefault();

    // tell the editor to display the input
    selectTextInput(textId);
  });
}

export function prepareIframe(_window, { selectTextInput }) {
  prepareLinks(_window);
  prepareHighlighText(_window, selectTextInput);
}

// Actions

export function updateSection(_window, section, html) {
  return new Promise(resolve => {
    var elem = findSection(_window, section.id);

    sendEvent(elem, 'section::unload', { sectionId: section.id });
    elem?.replaceWith(parseHTML(_window, html));

    // find the new element
    elem = findSection(_window, section.id);
    sendEvent(elem, 'section::load', { sectionId: section.id });

    resolve(true);
  });
}

// Refresh the HTML of any text input elements, no matter if it belongs to a section
export function updateSectionText(_window, section, blockId, settingId, value) {
  return new Promise((resolve, reject) => {
    var dataValue = `section-${section.id}`;

    if (blockId)
      dataValue = `${dataValue}-block.${blockId}.${settingId}`;
    else
      dataValue = `${dataValue}.${settingId}`;

    var elems = _window.document.querySelectorAll(`[data-locomotive-editor-setting='${dataValue}']`);
    elems.forEach(elem => { elem.innerHTML = value; });

    if (elems.length > 0)
      resolve(true);
    else
      reject();
  });
}

// Append a new section to the dropzone container. If another previewed section
// exists, it will be removed first.
export function previewSection(_window, html, section, previousSection) {
  return new Promise(resolve => {
    // remove the previous previewed section (if existing)
    if (previousSection) {
      const previous = findSection(_window, previousSection.id);
      sendEvent(previous, 'section::unload', { sectionId: previousSection.id });
      previous?.remove();
    }

    // append the new one
    const fragment = parseHTML(_window, html);
    const elem = fragment.firstElementChild;
    _window.document.querySelector('.locomotive-sections')?.append(fragment);
    sendEvent(elem, 'section::load', { sectionId: section.id });

    resolve(true);
  });
}

export function moveSection(_window, section, targetSection, direction) {
  return new Promise(resolve => {
    const elem   = findSection(_window, section.id);
    const pivot  = findSection(_window, targetSection.id);

    if (elem && pivot) direction === 'before' ? pivot.before(elem) : pivot.after(elem);

    sendEvent(elem, 'section::reorder', { sectionId: section.id });

    resolve(true);
  });
}

export function removeSection(_window, section) {
  return new Promise(resolve => {
    const elem = findSection(_window, section.id);
    sendEvent(elem, 'section::unload', { sectionId: section.id });
    elem?.remove();

    resolve(true);
  });
}

export function selectSection(_window, section, blockId) {
  return pokeSection(_window, 'select', section.id, blockId);
}

export function deselectSection(_window, section, blockId) {
  return pokeSection(_window, 'deselect', section.id, blockId);
}
