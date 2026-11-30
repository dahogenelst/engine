describe 'The assets', js: true do

  # the browser loads the files itself: store the uploads where the app serves them
  before { allow(Locomotive::ContentAssetUploader).to receive(:root).and_return(Rails.public_path.to_s) }
  after  { %w(sites spec).each { |dir| FileUtils.rm_rf(Rails.public_path.join(dir)) } } # uploads and their cache

  let(:fixtures) { Rails.root.join('..', 'fixtures') }

  before do
    create_full_site
    @image  = create(:asset, site: @site, source: Rack::Test::UploadedFile.new(fixtures.join('images', 'logo1.jpg')))
    @pdf    = create(:asset, site: @site, source: Rack::Test::UploadedFile.new(fixtures.join('assets', 'specs.pdf')))
    visit "/locomotive/#{@site.handle}/content_assets"
  end

  after { expect(page).to have_no_javascript_error }

  it 'filters the assets by type and by name' do
    click_link 'PDFs'
    expect(page).to have_css('.asset h2', text: 'specs.pdf')
    expect(page).to have_no_css('.asset h2', text: 'logo1.jpg')

    click_link 'All'
    within('.search-bar-in-nav', match: :first) { find_field('query').set('logo').send_keys(:enter) }
    expect(page).to have_css('.asset h2', text: 'logo1.jpg')
    expect(page).to have_no_css('.asset h2', text: 'specs.pdf')
  end

  it 'uploads files' do
    page.execute_script("document.querySelector('.dropzone form').style.setProperty('display', 'block', 'important')") # the browse link opens it
    attach_file 'source', [fixtures.join('images', 'rails.png').to_s, fixtures.join('images', 'logo2.jpg').to_s], make_visible: true

    expect(page).to have_css('.asset h2', text: 'rails.png')
    expect(page).to have_css('.asset h2', text: 'logo2.jpg')
    expect(@site.content_assets.count).to eq 4
  end

  it 'deletes an asset' do
    accept_confirm { find('.asset', text: 'specs.pdf').find('.remove').click }

    expect(page).to have_no_css('.asset h2', text: 'specs.pdf')
    expect(@site.content_assets.where(_id: @pdf._id).exists?).to be false
  end

  it 'crops an image and saves it as a new asset' do
    find("a.edit[href*='#{@image._id}']").click
    wait_for_drawer
    find('.drawer .crop-btn').click

    image = find('.drawer .cropper-container')
    page.driver.browser.action.move_to(image.native, -60, -40).click_and_hold.move_by(30, 20).pause(duration: 0.1)
      .move_by(50, 40).release.perform

    count = @site.content_assets.count
    find('.drawer .apply-btn').click
    expect(page).to have_no_css('.drawer.drawer-open')
    Timeout.timeout(5) { sleep 0.1 until @site.content_assets.count > count }

    cropped = @site.content_assets.order_by(created_at: :desc).first
    expect(cropped.width).to be < @image.width
    expect(cropped.height).to be < @image.height
  end

end
