(function() {
  Locomotive.Views.Shared ||= {};

  const Cls = (Locomotive.Views.Shared.HeaderView = class HeaderView extends Backbone.View {
    static initClass() {
    
      this.prototype.el = '.header';
    }

    initialize() {}

    render() {}

    height() {
      return $(this.el).outerHeight(true);
    }
  });
  Cls.initClass();
})();
