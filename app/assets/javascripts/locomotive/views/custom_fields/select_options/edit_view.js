(function() {
  Locomotive.Views.CustomFields.SelectOptions ||= {};

  const Cls = (Locomotive.Views.CustomFields.SelectOptions.EditView = class EditView extends Locomotive.Views.Shared.FormView {
    static initClass() {
    
      this.prototype.el = '.main';
    
      this.prototype.events = {
        'click .buttons .edit':     'start_inline_editing',
        'click .editable .apply':   'apply_inline_editing',
        'click .editable .cancel':  'cancel_inline_editing'
      };
    }

    start_inline_editing(event) {
      this._stop_event(event);
      const $row            = $(event.target).parents('.inner-row');
      const $label          = $row.find('.editable > span').addClass('hide');
      const $input          = $label.next('input').removeClass('hide');
      const $button         = $input.next('.btn').removeClass('hide');
      const $cancel_button  = $button.next('.btn').removeClass('hide');
      return $input.data('previous', $input.val());
    }

    apply_inline_editing(event) {
      let $label;
      this._stop_event(event);
      const $button         = $(event.target).closest('.btn').addClass('hide');
      const $cancel_button  = $button.next('.btn').addClass('hide');
      const $input          = $button.prev('input').addClass('hide');
      return $label          = $input.prev('span').html($input.val()).removeClass('hide');
    }

    cancel_inline_editing(event) {
      let $label;
      this._stop_event(event);
      const $cancel_button  = $(event.target).closest('.btn').addClass('hide');
      const $button         = $cancel_button.prev('.btn').addClass('hide');
      const $input          = $button.prev('input').addClass('hide');
      $input.val($input.data('previous'));
      return $label          = $input.prev('span').html($input.val()).removeClass('hide');
    }

    mark_as_destroyed(event) {
      const $destroy_input = $(event.target).parents('.item').find('.mark-as-destroyed');

      if ($destroy_input.length > 0) {
        return $destroy_input.val('1');
      }
    }
  });
  Cls.initClass();
})();
