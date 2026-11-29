//= require ../shared/form_view

(function() {
  Locomotive.Views.MyAccount ||= {};

  const Cls = (Locomotive.Views.MyAccount.EditView = class EditView extends Locomotive.Views.Shared.FormView {
    static initClass() {
    
      this.prototype.el = '.public-box';
    
      this.prototype.events = {
        'click .api_key.input button':  'regenerate_api_key',
        'submit form':                  'save'
      };
    }

    regenerate_api_key(event) {
      event.stopPropagation() & event.preventDefault();

      const button = $(event.target);

      if (confirm(button.data('confirm'))) {
        return $.rails.ajax({
          url:        button.data('url'),
          type:       'put',
          dataType:   'json',
          success:    data => {
            return button.prev('code').html(data.api_key);
          }
        });
      }
    }
  });
  Cls.initClass();
})();
