import { Controller } from '@hotwired/stimulus';

// The screen of the assets: edits an image in the drawer, shows the new asset once saved, browses for files to upload
// from the button of the header (small screens, without the drop zone).
export default class extends Controller {
  edit(event) {
    event.preventDefault();
    window.dispatchEvent(new CustomEvent('drawer:open', { detail: { url: event.currentTarget.href } }));
  }

  refresh() {
    window.location.reload();
  }

  browse(event) {
    event.preventDefault();
    this.element.querySelector('.dropzone input[type=file]').click();
  }
}
