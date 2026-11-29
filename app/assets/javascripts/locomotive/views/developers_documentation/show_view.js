(function() {
  Locomotive.Views.DevelopersDocumentation ||= {};

  const Cls = (Locomotive.Views.DevelopersDocumentation.ShowView = class ShowView extends Backbone.View {
    static initClass() {
    
      this.prototype.el = '.main';
    }
  });
  Cls.initClass();
})();
