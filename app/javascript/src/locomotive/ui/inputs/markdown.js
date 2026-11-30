import CodeMirror from 'codemirror';
import 'codemirror/mode/markdown/markdown';

// The markdown fields (MarkdownInput): CodeMirror, and a toolbar: bold, italic, a file or an image of the assets (the
// picker in the drawer) as a link.
let picking; // the editor waiting for the asset picked in the drawer

export default function markdown(form) {
  return [...form.querySelectorAll('.input.markdown')].map(field => {
    const textarea = field.querySelector('textarea');
    textarea.removeAttribute('required'); // hidden by CodeMirror: the browser could not tell it is empty
    const editor = CodeMirror.fromTextArea(textarea, { mode: 'markdown', lineWrapping: true });

    const wrap = (before, after) => editor.replaceSelection(`${before}${editor.getSelection() || 'Some text'}${after}`);
    const insert = ({ url, title, image }) => {
      const text = editor.getSelection() || title;
      editor.replaceSelection(image ? ` ![${text}](${url}) ` : ` [${text}](${url}) `);
    };

    const onClick = event => {
      const link = event.target.closest('a[data-markdown-command]');
      if (!link) return;
      event.preventDefault();

      switch (link.dataset.markdownCommand) {
        case 'bold':        wrap('**', '**'); break;
        case 'italic':      wrap('*', '*'); break;
        case 'insertFile':
          picking?.abort();
          picking = new AbortController();
          window.addEventListener('asset:picked', event => insert(event.detail), { once: true, signal: picking.signal });
          window.dispatchEvent(new CustomEvent('drawer:open', { detail: { url: link.dataset.url } }));
      }
      editor.save(); // the textarea follows, for the warning of the changes not saved
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    };
    field.addEventListener('click', onClick);

    return () => { field.removeEventListener('click', onClick); editor.toTextArea(); };
  });
}
