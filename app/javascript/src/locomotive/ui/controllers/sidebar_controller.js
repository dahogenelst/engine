import { Controller } from '@hotwired/stimulus';

// The sidebar of the back-office (on the body): highlights and opens the section of the screen, closes on small
// screens, and the trigger in the navigation opens or closes it.
export default class extends Controller {
  connect() {
    const sidebar = this.element.querySelector('.sidebar');
    const section = sidebar.dataset.currentSection; // the sidebar is cached for all the screens
    const link    = section && sidebar.querySelector(`.sidebar-link.${CSS.escape(section)}`);

    if (link) {
      link.classList.add('is-active');
      if (link.dataset.bsToggle === 'collapse') document.querySelector(link.getAttribute('href')).classList.add('show');
    }

    this.closeOnSmallScreen = () => { if (window.innerWidth < 992) this.close(); };
    this.closeOnSmallScreen();
    window.addEventListener('resize', this.closeOnSmallScreen);
  }

  disconnect() {
    window.removeEventListener('resize', this.closeOnSmallScreen);
  }

  toggle() {
    this.element.classList.contains('sidebar-open') ? this.close() : this.open();
  }

  open() {
    this.element.classList.remove('sidebar-closed');
    this.element.classList.add('sidebar-open');
  }

  close() {
    this.element.classList.remove('sidebar-open');
    this.element.classList.add('sidebar-closed');
  }
}
