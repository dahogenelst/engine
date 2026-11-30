module Locomotive
  class ToggleInput < ::SimpleForm::Inputs::Base

    include Locomotive::SimpleForm::Inputs::FasterTranslate

    def input(wrapper_options)
      if bootstrap5?
        template.content_tag(:div, class: 'toggle-wrapper form-check form-switch') do
          @builder.check_box attribute_name, input_html_options.merge(class: 'form-check-input', role: 'switch')
        end
      else
        template.content_tag(:div, class: 'toggle-wrapper') do
          @builder.check_box attribute_name, data: {
            'on-text'   => text(:on_text),
            'off-text'  => text(:off_text),
            'on-color'  => 'success',
            'off-color' => 'danger',
            'size'      => 'small'
          }
        end
      end
    end

    def text(name)
      I18n.t(name, scope: 'locomotive.inputs.toggle')
    end

    # the screen on Bootstrap 5 (see BaseController.bootstrap5!) or 3 (bootstrap-switch)
    def bootstrap5?
      template.respond_to?(:bootstrap5?) && template.bootstrap5?
    end

  end
end
