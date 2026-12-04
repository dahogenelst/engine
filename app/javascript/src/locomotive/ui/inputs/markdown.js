import { EditorView, minimalSetup } from 'codemirror';
import { markdown as markdownLanguage } from '@codemirror/lang-markdown';
import { syntaxHighlighting } from '@codemirror/language';
import { classHighlighter } from '@lezer/highlight';

// The markdown fields (MarkdownInput): CodeMirror, and a toolbar: bold, italic, a file or an image of the assets (the
// picker in the drawer) as a link.
let picking; // the editor waiting for the asset picked in the drawer

export default function markdown(form) {
  return [...form.querySelectorAll('.input.markdown')].map(field => {
    const textarea = field.querySelector('textarea');
    textarea.removeAttribute('required'); // hidden by CodeMirror: the browser could not tell it is empty
    const editor = new EditorView({
      doc:        textarea.value,
      extensions: [
        minimalSetup,
        markdownLanguage(),
        syntaxHighlighting(classHighlighter), // tok-* classes: the look is in the stylesheet
        EditorView.lineWrapping,
        EditorView.updateListener.of(update => { if (update.docChanged) textarea.value = editor.state.doc.toString(); }) // what the form sends
      ]
    });
    textarea.after(editor.dom);
    textarea.hidden = true;

    const selection = () => editor.state.sliceDoc(editor.state.selection.main.from, editor.state.selection.main.to);
    const replaceSelection = text => editor.dispatch(editor.state.replaceSelection(text));
    const wrap = (before, after) => replaceSelection(`${before}${selection() || 'Some text'}${after}`);
    const insert = ({ url, title, image }) => {
      const text = selection() || title;
      replaceSelection(image ? ` ![${text}](${url}) ` : ` [${text}](${url}) `);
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
      textarea.dispatchEvent(new Event('input', { bubbles: true })); // for the warning of the changes not saved
    };
    field.addEventListener('click', onClick);

    return () => { field.removeEventListener('click', onClick); editor.destroy(); textarea.hidden = false; };
  });
}
