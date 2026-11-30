describe 'The metafields of a site', js: true do

  # the browser loads the files itself: store the uploads where the app serves them
  before { allow(Locomotive::ContentAssetUploader).to receive(:root).and_return(Rails.public_path.to_s) }
  after  { %w(sites spec).each { |dir| FileUtils.rm_rf(Rails.public_path.join(dir)) } } # uploads and their cache

  before do
    create_full_site
    @site.update_attributes!(metafields_schema: [{
      'name' => 'theme',
      'fields' => [
        { 'name' => 'tagline' },
        { 'name' => 'dark', 'type' => 'boolean' },
        { 'name' => 'size', 'type' => 'select', 'select_options' => { 'small' => 'Small', 'large' => 'Large' } },
        { 'name' => 'logo', 'type' => 'image' },
        { 'name' => 'intro', 'type' => 'text' }
      ]
    }])
    @logo = create(:asset, site: @site, source: Rack::Test::UploadedFile.new(Rails.root.join('..', 'fixtures', 'images', 'logo1.jpg')))
    visit "/locomotive/#{@site.handle}/current_site_metafields"
  end

  after { expect(page).to have_no_javascript_error }

  it 'saves what its fields produce' do
    fill_in 'Tagline', with: 'Hello'
    find('.input.toggle .form-check-input').click
    select 'Large', from: 'Size'

    within('.input.image') { click_link 'Browse' }
    wait_for_drawer
    within('.drawer') { click_link 'Select' }
    expect(page).to have_css('.input.image .file-name', text: 'logo1.jpg')

    find('.rte-content .ProseMirror').click
    find('.rte-content .ProseMirror').send_keys('Welcome')

    click_button 'Save'
    expect(page).to have_content(/successfully updated/i)

    theme = @site.reload.metafields['theme']
    expect(theme['tagline']).to eq 'Hello'
    expect(theme['dark']).to eq '1' # the value of the form, as the metafields store it
    expect(theme['size']).to eq 'large'
    expect(theme['logo']).to eq @logo.source.url
    expect(theme['intro']).to eq '<p>Welcome</p>'
    page.driver.browser.logs.get(:browser) # the tests do not serve the thumbnail of the logo (500): not this screen's
  end

end
