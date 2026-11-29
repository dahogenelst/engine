(function() {
  Locomotive.Views.ContentEntryImports ||= {};

  const Cls = (Locomotive.Views.ContentEntryImports.ShowView = class ShowView extends Backbone.View {
    static initClass() {
    
      this.prototype.el = '.main';
    }

    initialize() {
      return $('#collapseContentTypes').addClass('in');
    }
  });
  Cls.initClass();
})();
