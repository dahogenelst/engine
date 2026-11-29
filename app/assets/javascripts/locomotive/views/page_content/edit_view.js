(function() {
  Locomotive.Views.PageContent ||= {};

  const Cls = (Locomotive.Views.PageContent.EditView = class EditView extends Backbone.View {
    static initClass() {
    
      this.prototype.el = '.content-main';
    
      this.prototype.events =
        {'click .content-overlay': 'close_sidebar'};
    }

    initialize() {
      _.bindAll(this, 'shrink_preview', 'close_sidebar');
      return $('#collapsePages').addClass('in');
    }

    render() {
      return super.render();
    }

      // FIXME: the real magic happens in the app/javascript/src/locomotive/editor.es6 file

    shrink_preview(event) {
      return $(this.el).removeClass('actionbar-closed');
    }

    close_sidebar(event) {
      return PubSub.publish('sidebar.close');
    }
  });
  Cls.initClass();
})();
