import { Controller } from '@hotwired/stimulus';

// The image input of a form (the avatar): previews the chosen image, removes the current one, undoes both.
export default class extends Controller {
  static targets = ['image', 'name', 'file', 'remove', 'delete', 'undo'];

  connect() {
    this.original = { src: this.imageTarget.src, name: this.nameTarget.innerHTML };
  }

  preview() {
    const file = this.fileTarget.files[0];
    if (!file) return;

    this.removeTarget.value = '0';
    this.show(URL.createObjectURL(file), file.name);
  }

  remove() {
    this.removeTarget.value = '1';
    this.show(this.element.dataset.defaultUrl, this.element.dataset.noFileLabel);
  }

  undo() {
    this.fileTarget.value = '';
    this.removeTarget.value = '0';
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
