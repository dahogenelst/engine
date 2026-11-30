import { Controller } from '@hotwired/stimulus';
import { Popover } from 'bootstrap';
import Cropper from 'cropperjs';

// Edits an image of the assets in the drawer: resizes it (a popover), crops it, and saves the result as a new asset.
export default class extends Controller {
  static targets = ['image', 'resizeForm', 'resizeButton'];

  connect() {
    const container = this.imageTarget.closest('.image-container');
    this.filename = container.dataset.filename;
    this.width    = parseInt(container.dataset.width);
    this.height   = parseInt(container.dataset.height);
    this.edited   = false; // nothing to save until resized or cropped

    this.limitHeight();
    this.cropper = new Cropper(this.imageTarget, { autoCrop: false, dragMode: 'none', crop: event => this.label(event.detail) });
    this.setUpResizing();
  }

  disconnect() {
    this.cropper.destroy();
    this.popover.dispose();
  }

  crop() {
    this.edited = true;
    this.cropper.clear();
    this.cropper.setDragMode('crop');
  }

  toggleResize() {
    this.popover.toggle();
  }

  async apply(event) {
    if (!this.edited) return;
    const url = event.currentTarget.dataset.url; // currentTarget is gone after an await

    const canvas = this.cropper.cropped ? this.cropper.getCroppedCanvas() : null;
    const blob   = canvas ? await new Promise(resolve => canvas.toBlob(resolve)) : await (await fetch(this.imageTarget.src)).blob();

    const data = new FormData();
    data.append('xhr', true);
    data.append('content_asset[source]', blob, this.filename);
    const token = document.querySelector('meta[name=csrf-token]');

    const response = await fetch(url, {
      method:   'POST',
      body:     data,
      headers:  { 'Accept': 'application/json', ...(token && { 'X-CSRF-Token': token.content }) }
    });

    if (response.ok) {
      window.dispatchEvent(new CustomEvent('drawer:close'));
      window.dispatchEvent(new CustomEvent('content-asset:saved', { detail: await response.json() }));
    }
  }

  // the form moves into the popover, outside this element: its listeners are set here
  setUpResizing() {
    const form    = this.resizeFormTarget;
    const width   = form.querySelector('input[name="image_resize_form[width]"]');
    const height  = form.querySelector('input[name="image_resize_form[height]"]');

    width.addEventListener('keyup', () => this.keepRatio(width, height, this.height / this.width));
    height.addEventListener('keyup', () => this.keepRatio(height, width, this.width / this.height));
    form.querySelector('.apply-resizing-btn').addEventListener('click', event => this.resize(event, width, height));
    form.querySelector('.cancel-resizing-btn').addEventListener('click', event => { event.preventDefault(); this.popover.hide(); });

    form.style.display = '';
    this.popover = new Popover(this.resizeButtonTarget, {
      container:  this.element.closest('.drawer') || document.body,
      placement:  'left',
      trigger:    'manual',
      html:       true,
      sanitize:   false, // a form
      content:    form,
      template:   '<div class="popover" role="tooltip"><div class="popover-arrow"></div><div class="popover-body"></div></div>' // no title
    });
  }

  keepRatio(input, other, ratio) {
    const value = parseInt(input.value.replace(/\D+/, ''));
    if (isNaN(value)) return;

    input.value = value;
    other.value = Math.round(value * ratio);
  }

  async resize(event, widthInput, heightInput) {
    event.preventDefault();
    const width = parseInt(widthInput.value), height = parseInt(heightInput.value);
    if (isNaN(width) || isNaN(height)) return;

    const source = await this.resizeImage(this.imageTarget.src, width, height);
    Object.assign(this, { width, height, edited: true });
    this.cropper.replace(source);
    this.limitHeight();
    this.popover.hide();
  }

  // in one step: the 'high' smoothing of the browser does what halving it step by step did
  resizeImage(source, width, height) {
    return new Promise(resolve => {
      const image = new Image();
      image.crossOrigin = 'anonymous'; // keeps the canvas readable
      image.onload = () => {
        const canvas = Object.assign(document.createElement('canvas'), { width, height });
        const context = canvas.getContext('2d');
        context.imageSmoothingQuality = 'high';
        context.drawImage(image, 0, 0, width, height);
        resolve(canvas.toDataURL('image/png'));
      };
      image.src = source;
    });
  }

  // a small image twice its size, a medium one at its size, a big one the height of the drawer
  limitHeight() {
    const container = this.imageTarget.closest('.image-container');
    const available = this.element.offsetHeight;

    if (this.height < 150)            container.style.maxHeight = `${this.height * 2}px`;
    else if (this.height < available) container.style.maxHeight = `${this.height}px`;
    else                              container.style.maxHeight = 'inherit';
  }

  label({ width, height }) {
    const box = this.element.querySelector('.cropper-crop-box');
    if (!box) return;

    let label = box.querySelector('.cropper-label');
    if (!label) label = box.appendChild(Object.assign(document.createElement('span'), { className: 'cropper-label' }));
    label.textContent = `${Math.round(width)} x ${Math.round(height)}`;
  }
}
