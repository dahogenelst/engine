import { Controller } from '@hotwired/stimulus';

// The file input of a form (FileInput): picks a local file (and previews an image), removes the current file, cancels.
// shortcut: no "select among the assets" (the drawer picker) yet, no screen on Bootstrap 5 asks for it so far.
export default class extends Controller {
  connect() {
    this.persisted = this.element.dataset.persistedFile === 'true';
    this.onClick = event => {
      const link = event.target.closest('a.local-file, a.choose, a.change, a.cancel, a.delete');
      if (!link) return;
      event.preventDefault();

      if (link.matches('a.cancel')) this.cancel();
      else if (link.matches('a.delete')) this.remove();
      else this.find('input[type=file]').click();
    };
    this.onChange = event => { if (event.target.matches('input[type=file]')) this.pick(event.target.files[0]); };
    this.element.addEventListener('click', this.onClick);
    this.element.addEventListener('change', this.onChange);
  }

  disconnect() {
    this.element.removeEventListener('click', this.onClick);
    this.element.removeEventListener('change', this.onChange);
  }

  pick(file) {
    if (!file) return;

    const newFile = this.find('.new-file');
    newFile.textContent = file.name;
    if (file.type.startsWith('image/')) {
      newFile.prepend(Object.assign(document.createElement('img'), { src: URL.createObjectURL(file) }), ' ');
    }
    this.show('.new-file', '.cancel');
    this.hide('.current-file', '.no-file', '.choose', '.change', '.delete');
  }

  remove() {
    this.find('input.remove').value = '1';
    this.element.classList.add('mark-as-removed');
    this.hide('.change', '.delete');
    this.show('.cancel');
  }

  cancel() {
    this.find('input[type=file]').value = '';
    this.find('input.remove').value = '0';
    this.find('input.remote-url').value = '';
    this.element.classList.remove('mark-as-removed');
    this.hide('.new-file', '.cancel');

    if (this.persisted) {
      this.show('.current-file', '.change', '.delete');
    } else {
      this.show('.no-file', '.choose');
    }
  }

  find(selector) {
    return this.element.querySelector(selector);
  }

  show(...selectors) {
    selectors.forEach(selector => this.element.querySelector(selector)?.classList.remove('hide'));
  }

  hide(...selectors) {
    selectors.forEach(selector => this.element.querySelector(selector)?.classList.add('hide'));
  }
}
