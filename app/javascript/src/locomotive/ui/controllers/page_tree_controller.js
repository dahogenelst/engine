import { Controller } from '@hotwired/stimulus';
import Sortable from 'sortablejs';
import notify from '../notify';
import request from '../request';

// The pages in the sidebar: the children of a page are sorted by dragging them, and saved at once.
export default class extends Controller {
  connect() {
    this.sortables = [...this.element.querySelectorAll('ul[data-url]')].map(list => Sortable.create(list, {
      // only these pages move, and the others stay in place: the index page first, 404 last, the children of a
      // templatized page
      draggable:      'li.page:has(> a > .draggable)',
      handle:         '.draggable',
      forceFallback:  true,           // mouse events instead of the drag and drop of HTML5
      onEnd:          event => { if (event.oldIndex !== event.newIndex) this.save(list); }
    }));
  }

  disconnect() {
    this.sortables.forEach(sortable => sortable.destroy());
  }

  async save(list) {
    const children = [...list.children].filter(li => li.matches('li.page')).map(li => li.id.replace('node-', ''));
    const response = await request(list.dataset.url, { method: 'PUT', body: { children } });
    const message  = response.headers.get('X-Message');

    if (message) notify(decodeURIComponent(JSON.parse(message)), response.ok ? 'success' : 'danger');
    if (response.ok) window.dispatchEvent(new CustomEvent('pages:sorted')); // the live editing reloads its preview
  }
}
