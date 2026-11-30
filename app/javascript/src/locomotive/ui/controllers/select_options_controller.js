import { Controller } from '@hotwired/stimulus';

// The options of a select field: an option is renamed in its row (Edit shows the field, Apply keeps the name, Cancel
// the previous one); the array input adds, removes and sorts them.
export default class extends Controller {
  connect() {
    this.onClick = event => {
      const button = event.target.closest('.buttons .edit, .editable .apply, .editable .cancel');
      if (!button) return;
      event.preventDefault();

      const row   = button.closest('.inner-row');
      const label = row.querySelector('.editable > span');
      const input = row.querySelector('.editable input');
      const editing = [input, ...row.querySelectorAll('.editable .btn')];

      if (button.matches('.edit')) {
        input.dataset.previous = input.value;
      } else {
        if (button.matches('.cancel')) input.value = input.dataset.previous;
        label.textContent = input.value;
      }
      label.classList.toggle('hide', button.matches('.edit'));
      editing.forEach(element => element.classList.toggle('hide', !button.matches('.edit')));
    };
    this.element.addEventListener('click', this.onClick);
  }

  disconnect() {
    this.element.removeEventListener('click', this.onClick);
  }
}
