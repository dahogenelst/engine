import { Controller } from '@hotwired/stimulus';

// The form of the editable elements of a page: the region picked shows only its fields (and the preview, if any,
// scrolls to it).
export default class extends Controller {
  filter(event) {
    const block = event.target.value;

    this.element.querySelectorAll('.editable-elements .form-group.input').forEach(group => {
      const shown = block === '' || group.dataset.block === block || (block === '_unknown' && group.dataset.block === '');
      group.parentElement.style.display = shown ? '' : 'none';
    });

    this.dispatch('region', { detail: { name: block } });
  }
}
