require 'rails_helper'

# The files of the root of a site (its 404 page, its robots.txt) come from the site, not from public/ of the Rails
# application: the files `rails new` puts there would win over the ones of the site (ActionDispatch::Static first).
RSpec.describe 'The files of the root of a site', type: :request do

  let!(:site) { create('existing site', domains: ['www.example.com'], robots_txt: "User-agent: *\nDisallow: /secret") }

  it 'renders its own 404 page' do
    site.pages.not_found.first.update!(raw_template: 'Our own page not found', published: true)
    get '/404'
    expect(response.body).to include('Our own page not found')
  end

  it 'renders its own robots.txt' do
    get '/robots.txt'
    expect(response.body).to eq "User-agent: *\nDisallow: /secret"
  end

end
