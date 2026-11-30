import { Controller } from '@hotwired/stimulus';

// The settings of a site: the locale picker of the header only matters for the SEO tab.
export default class extends Controller {
  connect() {
    this.picker = document.querySelector('.locale-picker-btn-group');
    if (!this.picker) return;

    this.showPicker = () => {
      this.picker.style.visibility = this.element.querySelector('.nav-link.active[href="#seo"]') ? '' : 'hidden';
    };
    this.showPicker();
    this.element.addEventListener('shown.bs.tab', this.showPicker);
  }

  disconnect() {
    if (this.picker) this.element.removeEventListener('shown.bs.tab', this.showPicker);
  }
}
