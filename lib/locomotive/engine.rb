module Locomotive
  class Engine < ::Rails::Engine
    isolate_namespace Locomotive

    paths['mongodb/migrate'] = 'mongodb/migrate'

    # Allow the root app to change the behavior of Locomotive controllers and
    # models in a clean way.
    config.to_prepare do
      Dir.glob(Rails.root + 'app/decorators/**/*_decorator*.rb').each do |c|
        require_dependency(c)
      end
    end

    initializer 'locomotive.params.filter' do |app|
      # Do not log remote_<field>_url params because they can contain huge base64 string
      app.config.filter_parameters += [/\Aremote_.+_url\Z/]
    end

    initializer 'locomotive.action_controller' do |app|
      ::ActionController::Base.wrap_parameters format: [:json]
    end

    # initializer 'locomotive.devise' do |app|
    #   ::DeviseController.respond_to :html, :json
    # end

    initializer 'locomotive.inflectors' do |app|
      ActiveSupport::Inflector.inflections(:en) do |inflect|
        inflect.acronym 'API'
      end
    end

    # The assets are prebuilt (yarn build): the host app only serves them, with Propshaft or Sprockets.
    initializer 'locomotive.assets', group: :all do |app|
      raise 'LocomotiveCMS needs an asset pipeline: add propshaft (or sprockets-rails) to your Gemfile' unless app.config.respond_to?(:assets)

      if defined?(::Propshaft::Railtie)
        app.config.assets.excluded_paths << root.join('app', 'assets', 'config') # the manifest of Sprockets
      else
        app.config.assets.precompile << 'locomotive_manifest.js'
      end
    end

    initializer 'locomotive.middlewares' do |app|
      require 'locomotive/middlewares'

      # Note: "insert 4" means inserting after Rack::Lock
      # specifying Rack::Lock caused an error in production.
      app.middleware.insert 4, ::Locomotive::Middlewares::ImageThumbnail
      app.middleware.use ::Locomotive::Middlewares::Site

      # the 404 and 500 pages of the engine: no public/404.html (it would win over the page not found of a site)
      app.config.exceptions_app ||= ::Locomotive::Middlewares::CustomPublicExceptions.new(Rails.public_path)
    end

    initializer 'locomotive.i18n' do |app|
      app.config.i18n.available_locales = Locomotive.config.locales
    end

    initializer 'locomotive.notifications' do
      ActiveSupport::Notifications.subscribe('steam.serve.url_redirection') do |name, start, finish, id, payload|
        Locomotive::Site.inc_url_redirection_counter(payload[:site_id], payload[:url])
      end
    end

    initializer 'steam' do |app|
      require 'locomotive/steam_adaptor'
    end

  end
end
