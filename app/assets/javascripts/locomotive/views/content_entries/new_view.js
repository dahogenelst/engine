(function() {
  Locomotive.Views.ContentEntries ||= {};

  const Cls = (Locomotive.Views.ContentEntries.NewView = class NewView extends Locomotive.Views.Shared.FormView {
    static initClass() {
    
      this.prototype.el = '.main';
    }

    initialize() {
      super.initialize();
      return $('#collapseContentTypes').addClass('in');
    }

    render() {
      super.render();

      return $('.tab-pane .has-error').each(function() {
        const $tab_pane_id = $(this).parents('.tab-pane').attr('id');
        const $tab = $(`[href='#${$tab_pane_id}']`);
        return $tab.addClass('has-errors');
      });
    }
  });
  Cls.initClass();
})();
