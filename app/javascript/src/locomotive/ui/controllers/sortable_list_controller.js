import { Controller } from '@hotwired/stimulus';
import Sortable from 'sortablejs';
import notify from '../notify';
import request from '../request';

// A list of entries sorted by hand: dragging an item saves the new order at once (data-sort-url).
export default class extends Controller {
  connect() {
    this.sortable = Sortable.create(this.element, {
      draggable:      '.item',
      handle:         '.draggable',
      forceFallback:  true, // mouse events instead of the drag and drop of HTML5
      onEnd:          event => { if (event.oldIndex !== event.newIndex) this.save(); }
    });
  }

  disconnect() {
    this.sortable.destroy();
  }

  async save() {
    const entries  = [...this.element.querySelectorAll(':scope > .item')].map(item => item.dataset.id);
    const response = await request(this.element.dataset.sortUrl, { method: 'PUT', body: { entries } });
    const message  = response.headers.get('X-Message');

    if (message) notify(decodeURIComponent(JSON.parse(message)), response.ok ? 'success' : 'danger');
  }
}
