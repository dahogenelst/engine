//= require ../shared/form_view

(function() {
  Locomotive.Views.Pages ||= {};

  const Cls = (Locomotive.Views.Pages.FormView = class FormView extends Locomotive.Views.Shared.FormView {
    static initClass() {
    
      this.prototype.el = '#content';
    }

    initialize() {
      this.attach_events_on_redirect_attribute();
      return this.attach_events_on_cache_enabled_attribute();
    }

    attach_events_on_redirect_attribute() {
      return this.$('#page_redirect').on('switchChange.bootstrapSwitch', function(event, state) {
        const $inputs = $('.locomotive_page_redirect_url, .locomotive_page_redirect_type');
        return $inputs.toggleClass('hide');
      });
    }

    attach_events_on_cache_enabled_attribute() {
      return this.$('#page_cache_enabled').on('switchChange.bootstrapSwitch', function(event, state) {
        const $inputs = $('.locomotive_page_cache_control, .locomotive_page_cache_vary');
        return $inputs.toggleClass('hide');
      });
    }
  });
  Cls.initClass();
})();
