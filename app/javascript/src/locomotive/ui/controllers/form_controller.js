import { Controller } from '@hotwired/stimulus';
import { Tab } from 'bootstrap';

// Opens the tab named in the URL (#credentials, after saving it). On submit: remembers the open tab (the page
// re-renders on it when the form has errors) and shows the loading text of the button, which can't be clicked twice.
// In the back-office (its page has the warning): warns before leaving the page with changes not saved.
export default class extends Controller {
  connect() {
    const name = location.hash.slice(1);
    const link = name && this.element.querySelector(`.nav-tabs a[href="#${CSS.escape(name)}"]`);
    if (link) Tab.getOrCreateInstance(link).show();

    const warning = document.querySelector('meta[name=unsaved-content-warning]');
    if (warning) {
      this.changed = false;
      this.markChanged = () => { this.changed = true; };
      this.warn = event => { if (this.changed) { event.preventDefault(); event.returnValue = warning.content; } };
      this.element.addEventListener('input', this.markChanged);
      window.addEventListener('beforeunload', this.warn);
    }
  }

  disconnect() {
    if (this.warn) window.removeEventListener('beforeunload', this.warn);
  }

  submit(event) {
    this.changed = false;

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
