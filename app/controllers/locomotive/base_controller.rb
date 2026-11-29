module Locomotive
  class BaseController < ApplicationController

    include Locomotive::Concerns::SslController
    include Locomotive::Concerns::RedirectToMainHostController
    include Locomotive::Concerns::AccountController
    include Locomotive::Concerns::ExceptionController
    include Locomotive::Concerns::AuthorizationController
    include Locomotive::Concerns::StoreLocationController
    include Locomotive::Concerns::WithinSiteController

    layout 'locomotive/layouts/application'

    helper Locomotive::BaseHelper, Locomotive::ErrorsHelper

    self.responder = Locomotive::ActionController::Responder # custom responder

    respond_to :html

    # The screens moved to Bootstrap 5 and Stimulus (the ui bundle) so far; the others still run on Bootstrap 3,
    # jQuery and Backbone (the application bundle). shortcut: goes once the last screen moved.
    class_attribute :bootstrap5, default: false
    helper_method :bootstrap5?

    def self.bootstrap5!
      self.bootstrap5 = true
    end

  end
end
