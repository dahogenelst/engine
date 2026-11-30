import { Popover } from 'bootstrap';
import { create } from '../../rich_text.es6';

// The rich text fields (RteInput): the editor (rich_text.es6, Tiptap) and its toolbar: the commands, the block types
// and the table commands (popovers of links), the link, the image and the table (popovers of forms), an image or a
// file of the assets (the picker in the drawer), the source, the expanded editor, the counter of characters.
let picking; // the editor waiting for the asset picked in the drawer

const TEMPLATE = '<div class="popover" role="tooltip"><div class="popover-arrow"></div><form class="simple_form"><div class="popover-body"></div></form></div>';

export default function richTexts(form) {
  return [...form.querySelectorAll('.input.rte')].map(field => richText(field));
}

function richText(field) {
  const textarea = field.querySelector('textarea');
  const counter  = Object.assign(document.createElement('div'), { className: 'rte-counter' });
  const find     = selector => field.querySelector(selector);
  const popovers = [];

  const rte = create(textarea, {
    inline:       textarea.dataset.inline === 'true',
    onChange:     () => { counter.textContent = rte.text().length; textarea.dispatchEvent(new Event('input', { bubbles: true })); },
    onSelection:  () => select()
  });

  // a popover in the field, so the clicks in it reach the field; its content: a copy of the html, or the form itself
  const popover = (button, content, placement = 'bottom') => {
    const instance = new Popover(button, { container: field, placement, trigger: 'manual', html: true, sanitize: false, template: TEMPLATE, content });
    popovers.push(instance);
    return instance;
  };
  const hidePopovers = () => popovers.forEach(instance => instance.hide());

  const dialog = button => popover(button, () => button.nextElementSibling.innerHTML); // the block types, the table commands
  const style = find('.rte-toolbar a.style') && dialog(find('.rte-toolbar a.style'));
  const editTable = find('.rte-toolbar a.edit-table') && dialog(find('.rte-toolbar a.edit-table'));

  const formPopover = (button, selector, placement) => {
    if (!button) return null;
    const content = button.parentElement.querySelector(selector);
    content.remove(); // out of the page until its popover shows it
    content.style.display = '';
    return { instance: popover(button, content, placement), input: name => content.querySelector(`[name$="[${name}]"]`), content };
  };
  const link  = formPopover(find('.rte-toolbar a.link'), '.link-dialog-content');
  const image = formPopover(find('.rte-toolbar a.image'), '.image-dialog-content', 'left');
  const table = formPopover(find('.rte-toolbar a.table'), '.table-dialog-content');

  const openLink = () => {
    const attributes = rte.editor.getAttributes('link');
    link.input('url').value    = attributes.href || '';
    link.input('target').value = attributes.target || '';
    link.input('title').value  = attributes.title || '';
    link.instance.show();
    link.input('url').focus();
  };
  const openImage = () => {
    const attributes = rte.editor.getAttributes('image');
    image.input('src').value       = attributes.src || '';
    image.input('alignment').value = attributes.class || '';
    image.input('title').value     = attributes.title || '';
    image.input('alt').value       = attributes.alt || '';
    image.instance.show();
  };
  const openTable = () => {
    table.content.querySelectorAll('input:not([type=hidden])').forEach(input => {
      if (input.type === 'checkbox') input.checked = input.defaultChecked; else input.value = input.defaultValue;
    });
    table.instance.toggle();
  };
  const openPicker = (url, insert) => {
    picking?.abort();
    picking = new AbortController();
    window.addEventListener('asset:picked', event => insert(event.detail), { once: true, signal: picking.signal });
    window.dispatchEvent(new CustomEvent('drawer:open', { detail: { url } }));
  };

  const apply = popover => {
    if (popover === link) {
      const url = link.input('url').value;
      if (url) rte.link({ href: url, target: link.input('target').value, title: link.input('title').value });
    } else if (popover === image) {
      const value = name => image.input(name).value || null;
      rte.image({ src: image.input('src').value, class: value('alignment'), title: value('title'), alt: value('alt') });
    } else if (popover === table) {
      rte.table({
        cols:       parseInt(table.input('cols').value) || 1,
        rows:       parseInt(table.input('rows').value) || 1,
        className:  table.input('class_name').value,
        head:       table.content.querySelector('input[type=checkbox]').checked
      });
    }
    popover.instance.hide();
  };
  const popoverOf = element => [link, image, table].find(popover => popover?.content.contains(element));

  const onClick = event => {
    const target = event.target.closest('a, .apply, .cancel');
    if (!target) return;

    const popover = popoverOf(target);
    if (popover && target.matches('.apply')) { event.preventDefault(); return apply(popover); }
    if (popover && target.matches('.cancel')) { event.preventDefault(); return popover.instance.hide(); }

    if (target.matches('a[data-command]')) {
      event.preventDefault();
      rte.run(target.dataset.command, target.dataset.value);
      hidePopovers();
    } else if (target.matches('.rte-toolbar a.style')) {
      event.preventDefault(); style.toggle();
    } else if (target.matches('.rte-toolbar a.edit-table')) {
      event.preventDefault(); editTable.toggle();
    } else if (target.matches('.rte-toolbar a.link')) {
      event.preventDefault(); openLink();
    } else if (target.matches('.rte-toolbar a.image')) {
      event.preventDefault();
      rte.isActive('image') ? openImage() : openPicker(target.dataset.url, ({ url, title, alt }) => rte.image({ src: url, title, alt }));
    } else if (target.matches('.rte-toolbar a.file')) {
      event.preventDefault();
      openPicker(target.dataset.url, ({ url, title }) => rte.file({ url, title }));
    } else if (target.matches('.rte-toolbar a.table')) {
      event.preventDefault(); openTable();
    } else if (target.matches('.rte-toolbar a.source, .rte-source-notice a')) {
      event.preventDefault();
      rte.toggleSource();
      find('.rte-source-notice')?.remove();
      select();
    } else if (target.matches('.rte-toolbar a.expand')) {
      event.preventDefault();
      field.closest('.simple_form')?.classList.toggle('rte-expanded');
      field.closest('.inputs')?.classList.toggle('expanded');
      field.classList.toggle('expanded');
      hidePopovers();
    }
  };
  // Enter in a form of a popover applies it
  const onKeydown = event => {
    const popover = event.key === 'Enter' && event.target.matches('input') && popoverOf(event.target);
    if (popover) { event.preventDefault(); apply(popover); }
  };
  const onDoubleClick = event => { if (event.target.closest('.rte-content') && rte.isActive('link')) openLink(); };

  // the toolbar follows the selection
  const select = () => {
    field.querySelectorAll('.rte-toolbar a[data-command]').forEach(button => {
      button.classList.toggle('rte-command-active', rte.isActive(button.dataset.command, button.dataset.value));
    });
    find('.rte-toolbar').classList.toggle('rte-source', rte.source);
    find('.rte-toolbar a.edit-table')?.style.setProperty('display', rte.isActive('table') ? '' : 'none');
    find('.rte-toolbar a.table')?.style.setProperty('display', rte.isActive('table') ? 'none' : '');
  };

  counter.textContent = rte.text().length;
  find('.form-wrapper').after(counter);
  find('.rte-source-notice')?.style.setProperty('display', rte.source ? '' : 'none'); // the HTML it would change
  select();

  field.addEventListener('click', onClick);
  field.addEventListener('keydown', onKeydown);
  field.addEventListener('dblclick', onDoubleClick);

  return () => {
    popovers.forEach(instance => instance.dispose());
    rte.destroy();
    counter.remove();
  };
}
