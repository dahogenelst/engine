import { Controller } from '@hotwired/stimulus';

// The activity feed of the dashboard: loads the next page of activities, and shows the name of an asset whose
// image is gone instead of a broken image.
export default class extends Controller {
  connect() {
    this.showNameOfMissingImage = event => {
      const image = event.target;
      if (image.tagName === 'IMG' && image.closest('.assets')) image.parentElement.textContent = image.alt;
    };
    this.element.addEventListener('error', this.showNameOfMissingImage, true); // error does not bubble
  }

  disconnect() {
    this.element.removeEventListener('error', this.showNameOfMissingImage, true);
  }

  async more(event) {
    event.preventDefault();
    const button = event.currentTarget;
    button.textContent = button.dataset.loadingText;
    button.classList.add('disabled');

    const response = await fetch(button.href, { headers: { 'X-Requested-With': 'XMLHttpRequest' } }); // without layout
    const page     = new DOMParser().parseFromString(await response.text(), 'text/html');
    const items    = [...page.querySelectorAll('.activity-feed > li')];
    const next     = page.querySelector('[data-action~="activity-feed#more"]');

    this.element.querySelector('.activity-feed').append(...items);
    next ? button.replaceWith(next) : button.remove();
    if (items[0]) items[0].scrollIntoView({ behavior: 'smooth' });
  }
}
