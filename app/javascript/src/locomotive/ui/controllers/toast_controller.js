import { Controller } from '@hotwired/stimulus';
import { Toast } from 'bootstrap';

// A flash message: shown when it enters the page, hidden after a few seconds.
export default class extends Controller {
  connect() {
    Toast.getOrCreateInstance(this.element).show();
  }
}
