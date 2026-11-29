import { Controller } from '@hotwired/stimulus';

// The items of a list ticked to be deleted together: the bulk destroy action of the header (.bulk-destroy-action,
// outside the list) shows when items are ticked, and gets their ids.
export default class extends Controller {
  static targets = ['all', 'item'];

  toggleAll() {
    this.itemTargets.forEach(item => { item.checked = this.allTarget.checked; });
    this.refresh();
  }

  toggle() {
    if (this.hasAllTarget) this.allTarget.checked = false;
    this.refresh();
  }

  refresh() {
    const ids    = this.itemTargets.filter(item => item.checked).map(item => item.value);
    const action = document.querySelector('.bulk-destroy-action');

    action.querySelector('input[name=ids]').value = ids.join(',');
    action.classList.toggle('d-none', ids.length === 0);
  }
}
