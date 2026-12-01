module Locomotive
  module Middlewares

    # The exceptions app: the 404 and 500 pages of the engine for the back-office (no public/404.html: it would win
    # over the page not found of a site), the files of public/ for the rest (an error of a site: not our layout).
    class CustomPublicExceptions < ActionDispatch::PublicExceptions

      def call(env)
        status = env['PATH_INFO'][1..-1]

        if (status == '404' || status == '500') && back_office?(env)
          Locomotive::ErrorsController.action(:"error_#{status}").call(env)
        else
          super
        end
      end

      private

      def back_office?(env)
        env['action_dispatch.original_path'].to_s.start_with?(Locomotive.mounted_on)
      end

    end

  end
end
