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
    class_attribute :bootstrap5_actions, default: []
    helper_method :bootstrap5?

    # only: the actions moved so far, when the controller has several screens
    def self.bootstrap5!(only: :all)
      self.bootstrap5_actions = Array(only).map(&:to_s)
    end

    def bootstrap5?
      bootstrap5_actions.include?('all') || bootstrap5_actions.include?(action_name)
    end

  end
end
