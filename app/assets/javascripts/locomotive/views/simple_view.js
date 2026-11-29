(function() {
  const Cls = (Locomotive.Views.SimpleView = class SimpleView extends Backbone.View {
    static initClass() {
    
      this.prototype.el = 'body';
    }

    render() {
      this.render_flash_messages(this.options.flash);

      // render page view
      if (this.options.view != null) {
        this.view = new this.options.view(this.options.view_data || {});
        this.view.render();
      }

      return this;
    }

    render_flash_messages(messages) {
      return _.each(messages, couple => Locomotive.notify(couple[1], couple[0]));
    }
  });
  Cls.initClass();
})();
