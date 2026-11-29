(function() {
  Locomotive.Views.EditableElements ||= {};

  const Cls = (Locomotive.Views.EditableElements.IndexView = class IndexView extends Backbone.View {
    static initClass() {
    
      this.prototype.el = '.content-main';
    
      this.prototype.events = {
        'click .actionbar .actionbar-trigger': 'toggle_preview',
        'click .content-overlay': 'close_sidebar'
      };
    }

    initialize() {
      _.bindAll(this, 'shrink_preview', 'close_sidebar');

      const view_options = $('body').hasClass('live-editing') ? {} : { el: '.main' };

      this.tokens = [
        PubSub.subscribe('editable_elements.highlighted_text', this.shrink_preview)
      ];

      // order is important here
      return this.views = [
        new Locomotive.Views.EditableElements.EditView(view_options),
        new Locomotive.Views.EditableElements.IframeView({parent_view: this})
      ];
    }

    render() {
      super.render();
      return _.invoke(this.views, 'render');
    }

    toggle_preview(event) {
      return $(this.el).toggleClass('actionbar-closed');
    }

    shrink_preview(event) {
      return $(this.el).removeClass('actionbar-closed');
    }

    close_sidebar(event) {
      return PubSub.publish('sidebar.close');
    }

    replace_edit_view(url) {
      this.views[0].remove();
      return $(this.views[0].el).load(url, () => {
        return (this.views[0] = new Locomotive.Views.EditableElements.EditView()).render();
      });
    }

    remove() {
      super.remove();
      _.each(this.tokens, token => PubSub.unsubscribe(token));
      return _.invoke(this.views, 'remove');
    }
  });
  Cls.initClass();
})();
