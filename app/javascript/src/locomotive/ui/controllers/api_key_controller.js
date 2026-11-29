import { Controller } from '@hotwired/stimulus';
import request from '../request';

// Regenerates the API key of the account (after a confirmation) and shows the new one.
export default class extends Controller {
  static targets = ['key'];
  static values = { url: String, confirm: String };

  async regenerate(event) {
    event.preventDefault();
    if (!confirm(this.confirmValue)) return;

    const response = await request(this.urlValue, { method: 'PUT' });
    if (response.ok) this.keyTarget.textContent = (await response.json()).api_key;
  }
}
