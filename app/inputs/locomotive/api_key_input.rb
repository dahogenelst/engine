module Locomotive
  class APIKeyInput < ::SimpleForm::Inputs::Base

    include Locomotive::SimpleForm::Inputs::FasterTranslate

    def input(wrapper_options)
      template.content_tag :span, api_key_html + regenerate_button, data: {
        controller:             'api-key', # Stimulus (the account screens)
        api_key_url_value:      options[:url],
        api_key_confirm_value:  I18n.t('locomotive.messages.confirm')
      }
    end

    def api_key_html
      api_key = object.api_key || I18n.t('simple_form.labels.locomotive.account.no_api_key')
      template.content_tag :code, api_key, data: { api_key_target: 'key' }
    end

    def regenerate_button
      template.content_tag :button, I18n.t('simple_form.buttons.locomotive.account.new_api_key'),
        type:   'button',
        class:  'btn btn-outline-secondary btn-sm form-control-button',
        data:   { action: 'api-key#regenerate' }
    end

  end
end
