import { Controller } from '@hotwired/stimulus';
import Sortable from 'sortablejs';

// A list of items in a form (the domains, the locales of a site, ...): adds an item rendered by the server (the url of
// the add button), removes one, sorts them by dragging.
export default class extends Controller {
  connect() {
    this.list  = this.element.querySelector('.list');
    this.input = this.element.querySelector('.new-field .input');

    this.sortable = Sortable.create(this.list, {
      draggable: '.item', handle: '.draggable', forceFallback: true, onEnd: () => this.number()
    });

    // the items come from several templates: they only have a.delete (href="#"; a real url deletes on the server)
    this.removeOnClick = event => {
      const link = event.target.closest('a.delete');
      if (!link || link.getAttribute('href') !== '#') return;
      event.preventDefault();
      this.remove(link.closest('.item'));
    };
    this.addOnEnter = event => { if (event.key === 'Enter' && event.target === this.input) this.add(event); };
    this.element.addEventListener('click', this.removeOnClick);
    this.element.addEventListener('keypress', this.addOnEnter);
    // the entry picked in a select searching the server (many to many) joins the list at once
    if (this.input?.dataset.listUrl) this.input.addEventListener('change', event => this.add(event));

    this.hideIfEmpty();
  }

  disconnect() {
    this.sortable.destroy();
    this.element.removeEventListener('click', this.removeOnClick);
    this.element.removeEventListener('keypress', this.addOnEnter);
  }

  async add(event) {
    event.preventDefault();
    const value = this.input.value;
    if (!value || this.ids().includes(value)) return;

    const url = new URL(this.element.querySelector('.new-field a.add').href);
    url.searchParams.set('id', value);
    url.searchParams.set(this.input.name, value);
    const response = await fetch(url, { headers: { 'X-Requested-With': 'XMLHttpRequest' } });

    this.list.insertAdjacentHTML('beforeend', await response.text());
    this.list.classList.remove('hide');
    this.input.tomselect ? this.input.tomselect.clear() : (this.input.value = '');
  }

  remove(item) {
    const destroy = item.querySelector('.mark-as-destroyed');

    if (destroy) {
      destroy.value = '1'; // the server destroys it on save
      item.classList.add('hide');
    } else {
      item.remove();
    }
    this.hideIfEmpty();
  }

  hideIfEmpty() {
    if (this.list.querySelector(':scope > .item:not(.hide)')) return;
    this.list.classList.add('hide');
    // without a field to add an item either (has many: a link to a new entry), nothing is left to show
    if (this.list.classList.contains('new-input-disabled')) this.element.closest('.form-wrapper')?.classList.add('hide');
  }

  ids() {
    return [...this.list.querySelectorAll(':scope > .item')].map(item => item.dataset.id);
  }

  number() {
    [...this.list.querySelectorAll(':scope > .item:not(.hide)')].forEach((item, index) => {
      const position = item.querySelector('.position-in-list');
      if (position) position.value = index;
    });
  }
}
