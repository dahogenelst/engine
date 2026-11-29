import { Controller } from '@hotwired/stimulus';

// Regenerates the API key of the account (after a confirmation) and shows the new one.
export default class extends Controller {
  static targets = ['key'];
  static values = { url: String, confirm: String };

  async regenerate(event) {
    event.preventDefault();
    if (!confirm(this.confirmValue)) return;

    const token = document.querySelector('meta[name=csrf-token]'); // absent when forgery protection is off (tests)
    const response = await fetch(this.urlValue, {
      method:   'PUT',
      headers:  { 'Accept': 'application/json', ...(token && { 'X-CSRF-Token': token.content }) }
    });

    if (response.ok) this.keyTarget.textContent = (await response.json()).api_key;
  }
}
