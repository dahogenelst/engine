import { Controller } from '@hotwired/stimulus';

// The file input of a form (FileInput): picks a local file or an asset (the picker in the drawer), previews an image,
// removes the current file, cancels.
let picking; // the file input waiting for the asset picked in the drawer

export default class extends Controller {
  connect() {
    this.persisted = this.element.dataset.persistedFile === 'true';
    this.onClick = event => {
      const link = event.target.closest('a.local-file, a.choose, a.change, a.cancel, a.delete, a.content-assets');
      if (!link) return;
      event.preventDefault();

      if (link.matches('a.content-assets')) this.openPicker(link.href);
      else if (link.matches('a.cancel')) this.cancel();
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
    this.showNewFile(file.name, file.type.startsWith('image/') && URL.createObjectURL(file));
  }

  openPicker(url) {
    picking?.abort();
    picking = new AbortController();
    window.addEventListener('asset:picked', event => this.pickAsset(event.detail), { once: true, signal: picking.signal });
    window.dispatchEvent(new CustomEvent('drawer:open', { detail: { url } }));
  }

  // the server takes the asset as a data URI, with its filename after the type
  async pickAsset({ url, title, filename, image }) {
    const blob   = await (await fetch(url)).blob();
    const base64 = await new Promise(resolve => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });

    this.find('input.remote-url').value = base64.replace(';base64,', `;${filename};base64,`);
    this.showNewFile(title, image && url);
  }

  showNewFile(name, imageUrl) {
    const newFile = this.find('.new-file');
    newFile.textContent = name;
    if (imageUrl) newFile.prepend(Object.assign(document.createElement('img'), { src: imageUrl }), ' ');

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
