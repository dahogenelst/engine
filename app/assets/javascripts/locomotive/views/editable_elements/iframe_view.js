(function() {
  Locomotive.Views.EditableElements ||= {};

  const Cls = (Locomotive.Views.EditableElements.IframeView = class IframeView extends Backbone.View {
    static initClass() {
    
      this.prototype.el = '.preview iframe';
    
      this.prototype.startup = true;
    }

    initialize() {
      if ($(this.el).length > 0) {
        // shortcut
        this.window = $(this.el)[0].contentWindow;

        // when the url of the iframe changes, process
        return $(this.el).on('load', event => this.on_load(event));
      }
    }

    reload() {
      return $(this.el).attr('src', this.preview_url);
    }

    on_load(event) {
      // Able to get the path to the edit form?
      let path;
      if ((path = this.edit_view_path(event)) != null) {
        this.register_beforeunload();

        this.preview_url = this.window.document.location.href;

        if (!this.startup) {
          window.history.replaceState({ live_editing: true, url: this.preview_url }, '', path);
          this.options.parent_view.replace_edit_view(path);
        } else {
          this.startup = false;
        }

        this.build_and_render_page_view();
      }

      return false;
    }

    edit_view_path(event) {
      // the browser might be unable to load the iframe because of
      // the 'X-Frame-Options' option which is set to 'SAMEORIGIN'.
      try {
        const $document = $(this.window.document);
        return $document.find('meta[name=locomotive-editable-elements-path]').attr('content');
      } catch (e) {
        // reload the iframe with the previous url and display an error message
        this.reload();
        Locomotive.notify($(this.el).data('redirection-error'), 'warning');

        return null;
      }
    }

    build_and_render_page_view() {
      if (this.page_view != null) { this.page_view.remove(); }
      this.page_view = new Locomotive.Views.EditableElements.PageView({
        el:           $(this.window.document),
        parent_view:  this,
        button_labels: {
          edit: $(this.el).data('edit-label')
        }
      });
      this.page_view.render();

      // insert the highlighter CSS (path to the CSS in the iframe data)
      return window.addStylesheet(this.window.document, $(this.el).data('style-path'));
    }

    register_beforeunload() {
      $(this.window).off('beforeunload', this.warn_if_unsaved_content);
      return $(this.window).on('beforeunload', this.warn_if_unsaved_content);
    }

    warn_if_unsaved_content() {
      if (window.unsaved_content) {
        return $('meta[name=unsaved-content-warning]').attr('content');
      }
    }

    remove() {
      super.remove();
      if (this.page_view != null) { this.page_view.remove(); }
      return _.each(this.tokens, token => PubSub.unsubscribe(token));
    }
  });
  Cls.initClass();
})();
