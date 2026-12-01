require 'spec_helper'

# The 404 and 500 pages of the back-office are the ones of the engine: no public/404.html (it would win over the page
# not found of a site). The other errors, and the ones of a site, keep the files of public/.
describe Locomotive::Middlewares::CustomPublicExceptions do

  let(:app) { Rails.application.config.exceptions_app }

  def call(status, path = '/locomotive/oops')
    env = Rack::MockRequest.env_for("/#{status}", 'HTTP_ACCEPT' => 'text/html')
    env['action_dispatch.original_path'] = path
    env['action_dispatch.exception'] = StandardError.new('oops')
    status, _, body = app.call(env)
    [status, body.each.to_a.join]
  end

  it('is the exceptions app of the application') { expect(app).to be_a described_class }

  it 'renders the page not found of the engine' do
    status, body = call(404)
    expect(status).to eq 404
    expect(body).to include('Page not found')
  end

  it 'renders the application error of the engine' do
    status, body = call(500)
    expect(status).to eq 500
    expect(body).to include('Application Error')
  end

  it 'renders an error of a site from public/, not in the layout of the back-office' do
    status, body = call(500, '/about')
    expect(status).to eq 500
    expect(body).to include(File.read(Rails.public_path.join('500.html'))[0, 40])
    expect(body).not_to include('Application Error')
  end

  it 'renders the other errors from public/' do
    status, body = call(422)
    expect(status).to eq 422
    expect(body).to include(File.read(Rails.public_path.join('422.html'))[0, 40])
  end

end
