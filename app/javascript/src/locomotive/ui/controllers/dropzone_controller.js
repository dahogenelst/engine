import { Controller } from '@hotwired/stimulus';

// Uploads the files dropped on the zone, or picked by browsing, as assets, then tells it (dropzone:uploaded): the
// screen of the assets shows the page again, the picker of the drawer its list.
export default class extends Controller {
  static targets = ['input', 'progress'];

  browse(event) {
    event.preventDefault();
    this.inputTarget.click();
  }

  hover(event) {
    event.preventDefault(); // allows the drop
    this.element.classList.add('hovered');
  }

  unhover() {
    this.element.classList.remove('hovered');
  }

  drop(event) {
    event.preventDefault();
    this.unhover();
    this.send(event.dataTransfer.files);
  }

  upload() {
    this.send(this.inputTarget.files);
  }

  send(files) {
    if (files.length === 0) return;

    const data = new FormData();
    [...files].forEach(file => data.append('content_assets[][source]', file));
    const token = document.querySelector('meta[name=csrf-token]');

    // XMLHttpRequest, not fetch: it tells the progress of the upload
    const xhr = new XMLHttpRequest();
    xhr.open('POST', this.element.dataset.url);
    xhr.setRequestHeader('Accept', 'application/json');
    if (token) xhr.setRequestHeader('X-CSRF-Token', token.content);
    xhr.upload.addEventListener('progress', event => this.showProgress(Math.round(event.loaded / event.total * 100)));
    xhr.addEventListener('loadend', () => {
      this.progressTarget.classList.add('hide');
      if (xhr.status >= 200 && xhr.status < 300) {
        this.dispatch('uploaded');
      } else {
        this.element.querySelector('.instructions').animate(
          [{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], 300); // a shake
      }
    });
    xhr.send(data);
  }

  showProgress(value) {
    this.progressTarget.classList.remove('hide');
    this.progressTarget.querySelector('.progress-bar').style.width = `${value}%`;
  }
}
