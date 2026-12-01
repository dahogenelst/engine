require 'spec_helper'
require 'rails/generators'
require 'generators/locomotive/install/install_generator'

# The files of public/ a theme overrides: its page not found, its robots.txt.
describe Locomotive::InstallGenerator do

  let(:root) { Dir.mktmpdir }
  after { FileUtils.rm_rf(root) }

  # the files of public/ in a new Rails application (rails new)
  let(:rails_new) { %w(400.html 404.html 406-unsupported-browser.html 422.html 500.html icon.png icon.svg robots.txt) }

  before do
    FileUtils.mkdir_p(File.join(root, 'public'))
    rails_new.each { |file| FileUtils.touch(File.join(root, 'public', file)) }
    described_class.new([], {}, destination_root: root, shell: Thor::Shell::Basic.new.tap { |s| s.mute { } }).invoke(:remove_public_files_of_the_sites)
  end

  it 'removes the files a theme overrides, nothing else' do
    expect(Dir.children(File.join(root, 'public')).sort).to eq %w(400.html 406-unsupported-browser.html 422.html 500.html icon.png icon.svg)
  end

end
