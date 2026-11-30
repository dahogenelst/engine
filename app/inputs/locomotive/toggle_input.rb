module Locomotive
  class ToggleInput < ::SimpleForm::Inputs::Base

    def input(wrapper_options)
      template.content_tag(:div, class: 'toggle-wrapper form-check form-switch') do
        @builder.check_box attribute_name, input_html_options.merge(class: 'form-check-input', role: 'switch')
      end
    end

  end
end
