//= require ./text_view

(function() {
  const Cls = (Locomotive.Views.Inputs.MarkdownView = class MarkdownView extends Locomotive.Views.Inputs.TextView {
    static initClass() {
    
      this.prototype.events = _.extend({}, Locomotive.Views.Inputs.TextView.prototype.events,
        {'click a[data-markdown-command]': 'run_command'});
    
      this.prototype.opened_picker = false;
    }

    initialize() {
      super.initialize(...arguments);

      _.bindAll(this, 'insert_file');

      this.$textarea = this.$('textarea.markdown');

      // if the input is required then Chrome won't be able to submit the form
      this.$textarea.removeAttr('required');

      this.editor = CodeMirror.fromTextArea(this.$textarea[0], {
        mode:         'markdown',
        tabMode:      'indent',
        lineWrapping: true
      }
      );

      return this.pubsub_token = PubSub.subscribe('file_picker.select', this.insert_file);
    }

    run_command(event) {
      const $link   = $(event.target).closest('a');
      const command = $link.data('markdown-command');

      switch (command) {
        case 'bold':       this.apply_bold(); break;
        case 'italic':     this.apply_italic(); break;
        case 'insertFile': this.open_file_picker($link.data('url')); break;
        default:
          console.log(`[Markdown input] command not implemented: ${command}`);
          return;
      }

      return this.content_change_with_markdown();
    }

    apply_bold() {
      let text = this.editor.getSelection();
      if ((text == null) || !(text.length > 0)) { text = 'Some text'; }
      return this.editor.replaceSelection(`**${text}**`);
    }

    apply_italic() {
      let text = this.editor.getSelection();
      if ((text == null) || !(text.length > 0)) { text = 'Some text'; }
      return this.editor.replaceSelection(`*${text}*`);
    }

    insert_file(msg, data) {
      if (data.parent_view.cid !== this.cid) { return; }

      let text = this.editor.getSelection();
      if ((text == null) || (text.length === 0)) { text = data.title; }

      if (data.image) {
        this.editor.replaceSelection(` ![${text}](${data.url}) `);
      } else {
        this.editor.replaceSelection(` [${text}](${data.url}) `);
      }

      this.content_change_with_markdown();
      return this.hide_file_picker();
    }

    content_change_with_markdown() {
      const event = $.Event('change', {target: this.$textarea});
      return this.content_change(event);
    }

    text_value(textarea) {
      return kramed(this.editor.getValue());
    }

    open_file_picker(url) {
      if (this.opened_picker === false) {
        window.application_view.drawer_view.open(
          url,
          Locomotive.Views.ContentAssets.PickerView,
          { parent_view: this });
        return this.opened_picker = true;
      }
    }

    hide_file_picker() {
      window.application_view.drawer_view.close();
      return this.opened_picker = false;
    }

    remove() {
      PubSub.unsubscribe(this.pubsub_token);
      return super.remove(...arguments);
    }
  });
  Cls.initClass();
})();
