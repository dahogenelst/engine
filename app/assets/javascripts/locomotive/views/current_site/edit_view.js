//= require ../shared/form_view

(function() {
  Locomotive.Views.CurrentSite ||= {};

  const Cls = (Locomotive.Views.CurrentSite.EditView = class EditView extends Locomotive.Views.Shared.FormView {
    static initClass() {
    
      this.prototype.el = '.main';
    }

    initialize() {
      this.attach_events_on_private_access_attribute();
      this.attach_events_on_cache_enabled_attribute();
      this.display_locale_picker_only_for_seo();
      return this.allow_url_redirections_expert_mode();
    }

    attach_events_on_private_access_attribute() {
      return this.$('#site_private_access').on('switchChange.bootstrapSwitch', function(event, state) {
        const $inputs = $('.locomotive_site_password');
        return $inputs.toggleClass('hide');
      });
    }

    attach_events_on_cache_enabled_attribute() {
      return this.$('#site_cache_enabled').on('switchChange.bootstrapSwitch', function(event, state) {
        const $inputs = $('.locomotive_site_cache_control, .locomotive_site_cache_vary');
        return $inputs.toggleClass('hide');
      });
    }

    display_locale_picker_only_for_seo() {
      const $picker = this.$('.locale-picker-btn-group').css({visibility: 'hidden'});

      return this.$('a[data-toggle="tab"]').on('shown.bs.tab', function(event) {
        if ($(event.target).attr('href') === '#seo') { return $picker.css({visibility: ''}); } else { return $picker.css({visibility: 'hidden'}); }
      });
    }

    allow_url_redirections_expert_mode() {
      return this.$('#site_url_redirections_expert_mode').on('switchChange.bootstrapSwitch', function(event, state) {
        const $inputs = $('.locomotive_site_url_redirections_plain_text, .locomotive_site_url_redirections');
        return $inputs.toggleClass('hide');
      });
    }
  });
  Cls.initClass();
})();
