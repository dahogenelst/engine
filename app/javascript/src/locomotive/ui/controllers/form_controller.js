import { Controller } from '@hotwired/stimulus';
import { Tab } from 'bootstrap';
import TomSelect from 'tom-select';
import colors from '../inputs/colors';
import dates from '../inputs/dates';
import markdown from '../inputs/markdown';
import remoteSelects from '../inputs/remote_selects';
import richTexts from '../inputs/rich_text';
import tags from '../inputs/tags';

// Opens the tab named in the URL (#credentials, after saving it). On submit: remembers the open tab (the page
// re-renders on it when the form has errors) and shows the loading text of the button, which can't be clicked twice.
// In the back-office (its page has the warning): warns before leaving the page with changes not saved.
// A long select gets a search (Tom Select); a toggle with data-reveal="<selector>" shows / hides those fields. The
// fields of the custom fields get their widgets (ui/inputs: dates, tags, colors, selects searching the server, markdown, rich text).
export default class extends Controller {
  connect() {
    this.inputs = [...dates(this.element), ...tags(this.element), ...colors(this.element), ...remoteSelects(this.element), ...markdown(this.element), ...richTexts(this.element)];
    this.selects = [...this.element.querySelectorAll('select:not(.disable-select2):not([data-list-url])')]
      .filter(select => select.options.length > 10) // a few options read better without a search
      .map(select => new TomSelect(select, {
        maxOptions: null,
        ...(select.closest('.new-field') && { items: [] }) // the item to add to a list: none picked at first
      }));

    this.reveal = event => {
      const selector = event.target.dataset.reveal;
      if (selector) this.element.querySelectorAll(selector).forEach(field => field.classList.toggle('hide'));
    };
    this.element.addEventListener('change', this.reveal);

    const name = location.hash.slice(1);
    const link = name && this.element.querySelector(`.nav-tabs a[href="#${CSS.escape(name)}"]`);
    if (link) Tab.getOrCreateInstance(link).show();

    const warning = document.querySelector('meta[name=unsaved-content-warning]');
    if (warning) {
      this.changed = false;
      this.markChanged = () => { this.changed = true; this.element.dataset.unsaved = 'true'; }; // read by the live editing
      this.warn = event => { if (this.changed) { event.preventDefault(); event.returnValue = warning.content; } };
      this.element.addEventListener('input', this.markChanged);
      window.addEventListener('beforeunload', this.warn);
    }
  }

  disconnect() {
    if (this.warn) window.removeEventListener('beforeunload', this.warn);
    this.element.removeEventListener('change', this.reveal);
    this.selects.forEach(select => select.destroy());
    this.inputs.forEach(destroy => destroy());
  }

  submit(event) {
    this.changed = false;
    delete this.element.dataset.unsaved;

    const tab = this.element.querySelector('.nav-tabs .nav-link.active');
    const field = this.element.querySelector('input[name=active_tab]');
    if (tab && field) field.value = tab.hash.slice(1);

    const button = event.submitter;
    if (button && button.dataset.loadingText) {
      button.textContent = button.dataset.loadingText;
      setTimeout(() => { button.disabled = true; }); // after the browser took the button into the submission
    }
  }
}
