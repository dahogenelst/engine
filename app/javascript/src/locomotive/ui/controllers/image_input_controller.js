import { Controller } from '@hotwired/stimulus';

// The image inputs of a form: the avatar (SimpleImageInput: a file to upload, previewed) and the images of the assets
// (ImageInput: the url of the asset picked in the drawer). Removes the current image, undoes it.
let picking; // the image input waiting for the asset picked in the drawer

export default class extends Controller {
  static targets = ['image', 'name', 'file', 'remove', 'url', 'delete', 'undo'];

  connect() {
    this.original = { src: this.imageTarget.src, name: this.nameTarget.innerHTML, url: this.hasUrlTarget ? this.urlTarget.value : null };
  }

  preview() {
    const file = this.fileTarget.files[0];
    if (!file) return;

    this.removeTarget.value = '0';
    this.show(URL.createObjectURL(file), file.name);
  }

  browse(event) {
    event.preventDefault();
    picking?.abort();
    picking = new AbortController();
    window.addEventListener('asset:picked', ({ detail: { url, filename } }) => {
      this.urlTarget.value = url;
      this.show(url, filename);
    }, { once: true, signal: picking.signal });
    window.dispatchEvent(new CustomEvent('drawer:open', { detail: { url: event.currentTarget.href } }));
  }

  remove() {
    if (this.hasRemoveTarget) this.removeTarget.value = '1';
    if (this.hasUrlTarget) this.urlTarget.value = '';
    this.show(this.element.dataset.defaultUrl, this.element.dataset.noFileLabel);
  }

  undo() {
    if (this.hasFileTarget) this.fileTarget.value = '';
    if (this.hasRemoveTarget) this.removeTarget.value = '0';
    if (this.hasUrlTarget) this.urlTarget.value = this.original.url;
    this.imageTarget.src = this.original.src;
    this.nameTarget.innerHTML = this.original.name;
    this.undoTarget.style.display = 'none';
    this.deleteTarget.style.display = this.element.dataset.persisted === 'true' ? '' : 'none';
  }

  show(src, name) {
    this.imageTarget.src = src;
    this.nameTarget.textContent = name;
    this.deleteTarget.style.display = 'none';
    this.undoTarget.style.display = '';
  }
}
