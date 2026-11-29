require 'spec_helper'

# The stylesheets with url(locomotive/...) sit at the root of the asset paths: Propshaft resolves a url relative to
# the stylesheet, Sprockets from the root of the asset paths, and only at the root both agree.
describe 'The prebuilt stylesheets' do

  root = Locomotive::Engine.root.join('app', 'assets', 'stylesheets')

  Dir[root.join('**', '*.css')].each do |file|
    logical_path = Pathname.new(file).relative_path_from(root).to_s

    it "#{logical_path} only links to assets of the asset pipeline" do
      css   = Rails.application.assets.load_path.find(logical_path).compiled_content
      urls  = css.scan(/url\(\s*["']?([^"')]+)/).flatten.reject { |url| url.start_with?('data:', '#') }

      expect(urls).to all(start_with('/assets/'))
    end
  end

end
