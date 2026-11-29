(function() {
  Locomotive.Views.Shared ||= {};

  const Cls = (Locomotive.Views.Shared.FormView = class FormView extends Backbone.View {
    static initClass() {
    
      this.prototype.el = '.main';
    
      this.prototype.namespace = null;
    
      this.prototype.events = {
        'submit form':              'save',
        'ajax:aborted:required':    'show_empty_form_message',
        'keyup input, textarea':    'modifying'
      };
    }

    render() {
      this.inputs = [];

      this.display_active_nav();

      this.register_unsaved_content();

      this.enable_hover();

      this.enable_simple_image_inputs();
      this.enable_image_inputs();
      this.enable_file_inputs();
      this.enable_array_inputs();
      this.enable_toggle_inputs();
      this.enable_datetime_inputs();
      this.enable_text_inputs();
      this.enable_rte_inputs();
      this.enable_markdown_inputs();
      this.enable_tags_inputs();
      this.enable_document_picker_inputs();
      this.enable_select_inputs();
      this.enable_color_inputs();

      return this;
    }

    register_unsaved_content() {
      // reset the unsaved content since this is a new form
      window.unsaved_content = false;

      return this.tokens = [
        PubSub.subscribe('inputs.text_changed', () => this.modifying())
      ];
    }

    display_active_nav() {
      const url = document.location.toString();
      if (url.match('#')) {
        const name = url.split('#')[1];
        return this.$(`.nav-tabs a[href='#${name}']`).tab('show');
      }
    }

    record_active_tab() {
      if ($('form .nav-tabs li.active a').length > 0) {
        const tab_name = $('form .nav-tabs li.active a').attr('href').replace('#', '');
        return this.$('#active_tab').val(tab_name);
      }
    }

    change_state() {
      return this.$('form button[type=submit], form input[type=submit]').button('loading');
    }

    reset_state() {
      return this.$('form button[type=submit], form input[type=submit]').button('reset');
    }

    save(event) {
      window.unsaved_content = false;
      this.change_state();
      return this.record_active_tab();
    }

    show_empty_form_message(event) {
      const message = this.$('form').data('blank-required-fields-message');

      if (message != null) { Locomotive.notify(message, 'error'); }

      return this.reset_state();
    }

    enable_hover() {
      return $('.form-group.input')
        .on('mouseenter', function() { return $(this).addClass('hovered'); })
        .on('mouseleave', function() { return $(this).removeClass('hovered'); });
    }

    enable_simple_image_inputs() {
      const self = this;
      return this.$('.input.simple_image').each(function() {
        const view = new Locomotive.Views.Inputs.SimpleImageView({el: $(this)});
        view.render();
        return self.inputs.push(view);
      });
    }

    enable_image_inputs() {
      const self = this;
      return this.$('.input.image').each(function() {
        const view = new Locomotive.Views.Inputs.ImageView({el: $(this)});
        view.render();
        return self.inputs.push(view);
      });
    }

    enable_file_inputs() {
      const self = this;
      return this.$('.input.file').each(function() {
        const view = new Locomotive.Views.Inputs.FileView({el: $(this)});
        view.render();
        return self.inputs.push(view);
      });
    }

    enable_array_inputs() {
      const self = this;
      return this.$('.input.array').each(function() {
        const view = new Locomotive.Views.Inputs.ArrayView({el: $(this)});
        view.render();
        return self.inputs.push(view);
      });
    }

    enable_toggle_inputs() {
      return this.$('.input.toggle input[type=checkbox]').each(function() {
        const $toggle = $(this);
        $toggle.data('label-text', ($toggle.is(':checked') ? $toggle.data('off-text') : $toggle.data('on-text')));
        return $toggle.bootstrapSwitch({
          onSwitchChange(event, state) {
            return $toggle.data('bootstrap-switch').labelText((state ? $toggle.data('off-text') : $toggle.data('on-text')));
          }
        });
      });
    }

    enable_datetime_inputs() {
      return this.$('.input.date input[type=text], .input.date-time input[type=text]').each(function() {
        const format    = $(this).data('format');
        let datetime  = moment($(this).attr('value'), format);
        if (!datetime.isValid()) { datetime  = null; }

        // https://github.com/Eonasdan/bootstrap-datetimepicker/issues/1290
        return $(this).removeAttr('value').datetimepicker({
          locale:       window.locale,
          widgetParent: $(this).parents('.form-wrapper'),
          format,
          defaultDate:  datetime
        });
      });
    }

    enable_text_inputs() {
      const self = this;
      return this.$('.input.text').each(function() {
        const view = new Locomotive.Views.Inputs.TextView({el: $(this)});
        view.render();
        return self.inputs.push(view);
      });
    }

    enable_rte_inputs() {
      const self = this;
      return this.$('.input.rte').each(function() {
        const view = new Locomotive.Views.Inputs.RteView({el: $(this)});
        view.render();
        return self.inputs.push(view);
      });
    }

    enable_markdown_inputs() {
      const self = this;
      return this.$('.input.markdown').each(function() {
        const view = new Locomotive.Views.Inputs.MarkdownView({el: $(this)});
        view.render();
        return self.inputs.push(view);
      });
    }

    enable_color_inputs() {
      return this.$('.input.color .input-group').colorpicker({container: false, align: 'right'});
    }

    enable_tags_inputs() {
      return this.$('.input.tags input[type=text]').tagsinput();
    }

    enable_select_inputs() {
      return this.$('.input.select select:not(.disable-select2)').select2();
    }

    enable_document_picker_inputs() {
      const self = this;
      return this.$('.input.document_picker').each(function() {
        const view = new Locomotive.Views.Inputs.DocumentPickerView({el: $(this)});
        view.render();
        return self.inputs.push(view);
      });
    }

    modifying(event) {
      return window.unsaved_content = true;
    }

    remove() {
      _.each(this.inputs, view => view.remove());
      _.each(this.tokens, token => PubSub.unsubscribe(token));

      this.$('.input.select select:not(.disable-select2)').select2('destroy');
      this.$('.input.tags input[type=text]').tagsinput('destroy');
      return this.$('.input.color .input-group').colorpicker('destroy');
    }

    _stop_event(event) {
      return event.stopPropagation() & event.preventDefault();
    }
  });
  Cls.initClass();
})();
