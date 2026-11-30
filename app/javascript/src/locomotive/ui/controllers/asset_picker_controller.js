import { Controller } from '@hotwired/stimulus';

// The assets in the drawer, to pick one (a file input, the rich text, ...): "Select" tells the asset:picked event of
// the window ({ detail: { url, title, filename, image } }) and closes the drawer. The filters, the search, the pages
// and the deletion reload the list in place (their links and forms are data-remote); "Edit" opens the image above it.
export default class extends Controller {
  static values = { url: String };

  connect() {
    this.onClick = event => this.click(event);
    this.onSubmit = event => this.submit(event);
    this.element.addEventListener('click', this.onClick);
    this.element.addEventListener('submit', this.onSubmit);
  }

  disconnect() {
    this.element.removeEventListener('click', this.onClick);
    this.element.removeEventListener('submit', this.onSubmit);
  }

  click(event) {
    const link = event.target.closest('a');
    if (!link || event.defaultPrevented) return; // data-confirm said no

    if (link.matches('a.select')) {
      event.preventDefault();
      const url = link.getAttribute('href'); // as written (relative): the property is absolute
      window.dispatchEvent(new CustomEvent('asset:picked', { detail: {
        url,
        title:    link.title,
        filename: url.split('/').pop(),
        image:    link.dataset.image === 'true'
      } }));
      window.dispatchEvent(new CustomEvent('drawer:close'));
    } else if (link.matches('a.edit')) {
      event.preventDefault();
      window.dispatchEvent(new CustomEvent('drawer:open', { detail: { url: link.href } }));
    } else if (link.matches('a.remove')) {
      event.preventDefault();
      this.remove(link.href);
    } else if (link.dataset.remote) {
      event.preventDefault();
      this.load(link.href);
    }
  }

  submit(event) {
    event.preventDefault();
    const url = new URL(event.target.action, location.href);
    new FormData(event.target).forEach((value, name) => url.searchParams.set(name, value));
    this.load(url);
  }

  async remove(url) {
    const token = document.querySelector('meta[name=csrf-token]');
    await fetch(url, { method: 'DELETE', headers: { 'X-Requested-With': 'XMLHttpRequest', ...(token && { 'X-CSRF-Token': token.content }) } });
    this.reload();
  }

  reload() {
    this.load(this.urlValue);
  }

  // the list of the url, in place of the current one
  async load(url) {
    this.urlValue = url;
    const response = await fetch(url, { headers: { 'X-Requested-With': 'XMLHttpRequest' } }); // without layout
    const page     = new DOMParser().parseFromString(await response.text(), 'text/html');
    this.element.querySelector('.updatable').replaceWith(page.querySelector('.updatable'));
  }
}
