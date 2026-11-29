(function() {
  Locomotive.Views.EditableElements ||= {};

  const Cls = (Locomotive.Views.EditableElements.EditView = class EditView extends Locomotive.Views.Shared.FormView {
    static initClass() {
    
      this.prototype.el = '.content-main > .actionbar .content';
    
      this.prototype.events = _.extend({}, Locomotive.Views.Shared.FormView.prototype.events, {
        'click .form-group.rte label':  'select_editable_text',
        'click .form-group.text label': 'select_editable_text'
      }
      );
    }

    initialize() {
      _.bindAll(this, 'highlight_form_group');

      return this.tokens = [
        PubSub.subscribe('editable_elements.highlighted_text', this.highlight_form_group)
      ];
    }

    render() {
      super.render(...arguments);

      $('form.edit_page').on('ajax:success', (event, data, status, xhr) => {
        if (this.need_reload != null) {
          return window.location.reload();
        } else {
          return this.refresh_inputs($(data));
        }
      });

      $('.info-row select[name=block]').select2().on('change', event => {
        PubSub.publish('editable_elements.block_selected', {name: $(event.target).val()});
        return this.filter_elements_by($(event.target).val());
      });

      // editable control elements
      return $('.editable-elements .form-group.input.select select').select2().on('change', event => {
        return this.need_reload = true;
      });
    }

    select_editable_text(event) {
      const element_id = $(event.target).parents('.form-group').attr('id').replace('editable-text-', '');
      return PubSub.publish('editable_elements.form_group_selected', {element_id});
    }

    highlight_form_group(msg, data) {
      const $form_group = $(this.el).find(`#editable-text-${data.element_id}`);

      if ($form_group.length === 0) { return false; }

      this.filter_elements_by('');

      const highlight_effect = () => {
        return $form_group.clearQueue().queue(function(next) {
          $(this).addClass('highlighted');
          return next();}).delay(200).queue(function(next) {
          $(this).removeClass('highlighted').find('input[type=text],textarea').trigger('highlight');
          return next();
        });
      };

      // scroll to the form group and then highlight the textarea/input/editor
      const $parent = this.$('.scrollable');
      let offset  = $form_group.position().top;

      if (offset === 0) {
        return $parent.animate({ scrollTop: 0 }, 500, 'swing', highlight_effect);
      } else if ((offset < 0) || (offset > $parent.height())) {
        if (offset < 0) { offset = $parent.scrollTop() + offset; }
        return $parent.animate({ scrollTop: offset }, 500, 'swing', highlight_effect);
      } else {
        return highlight_effect();
      }
    }

    refresh_inputs($html) {
      return this.inputs = _.map(this.inputs, view => {
        if (view.need_refresh == null) { return view; }

        const dom_id    = $(view.el).attr('id');
        const $new_el   = $html.find(`#${dom_id}`);

        view.replace($new_el);

        return view;
      });
    }

    filter_elements_by(block) {
      return this.$('.editable-elements .form-group.input').each(function() {
        const $el = $(this);

        if ((block === '') || ((block === '_unknown') && ($el.data('block') === '')) || ($el.data('block') === block)) {
          return $el.parent().show();
        } else {
          return $el.parent().hide();
        }
      });
    }

    remove() {
      super.remove(...arguments);
      return _.each(this.tokens, token => PubSub.unsubscribe(token));
    }
  });
  Cls.initClass();
})();
