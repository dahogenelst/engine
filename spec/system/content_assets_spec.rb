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

  def edit_image(asset)
    find("a.edit[href*='#{asset._id}']").click
    wait_for_drawer
  end

  # a selection from (x, y) to (x + width, y + height), in pixels from the center of the image on screen
  def select_area(x, y, width, height)
    image = find('.drawer cropper-canvas')
    page.driver.browser.action.move_to(image.native, x, y).click_and_hold.move_by(width / 2, height / 2).pause(duration: 0.1)
      .move_by(width - width / 2, height - height / 2).release.perform
  end

  def save_as_new_asset
    count = @site.content_assets.count
    find('.drawer .apply-btn').click
    expect(page).to have_no_css('.drawer.drawer-open')
    Timeout.timeout(5) { sleep 0.1 until @site.content_assets.count > count }
    @site.content_assets.order_by(created_at: :desc).first
  end

  it 'crops an image and saves it as a new asset' do
    edit_image(@image)
    expect(page).to have_no_css('.drawer .cropper-label') # nothing selected yet
    find('.drawer .crop-btn').click
    select_area(-60, -40, 80, 60)
    expect(page).to have_css('.drawer .cropper-label', text: /\A\d+ x \d+\z/) # the size of the selection

    cropped = save_as_new_asset
    expect(cropped.width).to be < @image.width
    expect(cropped.height).to be < @image.height
  end

  it 'crops a small image (shown twice its size) at its own resolution' do
    small = create(:asset, site: @site, source: Rack::Test::UploadedFile.new(fixtures.join('images', 'rails.png'))) # 50 x 64
    visit current_path
    edit_image(small)
    find('.drawer .crop-btn').click
    select_area(-20, -20, 40, 40) # on screen: 20 x 20 of the image itself

    cropped = save_as_new_asset
    expect(cropped.width).to be_within(4).of(20)
    expect(cropped.height).to be_within(4).of(20)
  end

  it 'resizes an image (keeping its ratio) and saves it as a new asset' do
    edit_image(@image) # 259 x 194
    expect(page).to have_no_field('image_resize_form[width]') # only in its popover
    find('.drawer .resize-btn').click
    expect(page).to have_css('.popover.show') # typing while it fades in, keys can land in the other field
    find('input[name="image_resize_form[width]"]').set('100')
    expect(find('input[name="image_resize_form[height]"]').value).to eq '75'
    find('.apply-resizing-btn').click

    resized = save_as_new_asset
    expect([resized.width, resized.height]).to eq [100, 75]
  end

end
