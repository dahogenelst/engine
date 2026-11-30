import { Controller } from '@hotwired/stimulus';

// The drawer of the back-office, sliding over the screen: a stack of pages (the edition of an image above the list of
// the assets, ...). A page opens with the drawer:open event of the window ({ detail: { url } }), and its controllers
// close it with drawer:close. Closing shows the page below again, or hides the drawer.
export default class extends Controller {
  connect() {
    this.stack = [];
    this.closeFromPage = () => this.close();
    window.addEventListener('drawer:close', this.closeFromPage);
  }

  disconnect() {
    window.removeEventListener('drawer:close', this.closeFromPage);
  }

  open(event) {
    this.stack.push(event.detail.url);
    this.show();
  }

  close() {
    this.stack.pop();
    if (this.stack.length > 0) return this.show();

    this.element.classList.remove('drawer-open');
    setTimeout(() => { if (this.stack.length === 0) this.content.innerHTML = ''; }, 200); // after it slid out
  }

  async show() {
    const url      = this.stack[this.stack.length - 1];
    const response = await fetch(url, { headers: { 'X-Requested-With': 'XMLHttpRequest' } }); // without layout

    this.content.innerHTML = `<div>${await response.text()}</div>`; // its controllers connect themselves
    this.element.classList.add('drawer-open');
  }

  get content() {
    return this.element.querySelector('.content-inner');
  }
}
