describe 'The form of an entry', js: true do

  # the browser loads the files itself: store the uploads where the app serves them
  before { allow(Locomotive::ContentAssetUploader).to receive(:root).and_return(Rails.public_path.to_s) }
  after  { %w(sites spec).each { |dir| FileUtils.rm_rf(Rails.public_path.join(dir)) } } # uploads and their cache

  before do
    create_full_site
    @articles = @site.content_types.where(slug: 'articles').first
    @photos   = @site.content_types.where(slug: 'photos').first
    @hello    = @articles.entries.create!(title: 'Hello')
  end

  after { expect(page).to have_no_javascript_error }

  it 'picks the entry a photo belongs to' do
    visit "/locomotive/#{@site.handle}/content_types/photos/entries/new"
    fill_in 'Title', with: 'Sunset'
    search_and_pick 'Hello', search: 'Hel', from: '.locomotive_content_entry_article'
    within('#main') { click_button 'Create' }

    expect(page).to have_content('Entry was successfully created.')
    expect(@photos.entries.where(title: 'Sunset').first.article_id).to eq @hello._id
  end

  it 'removes a photo of an article' do
    sunset = @photos.entries.create!(title: 'Sunset', article: @hello)
    visit "/locomotive/#{@site.handle}/content_types/articles/entries/#{@hello._id}/edit"

    find('.has_many .item', text: 'Sunset').find('a.delete').click
    expect(page).to have_no_css('.has_many .item', text: 'Sunset')
    within('#main') { click_button 'Save' }

    expect(page).to have_content('Entry was successfully updated.')
    expect(@photos.entries.where(_id: sunset._id).exists?).to be false
  end

  it 'takes the picture of an article among the assets' do
    create(:asset, site: @site, source: Rack::Test::UploadedFile.new(Rails.root.join('..', 'fixtures', 'images', 'logo1.jpg')))
    visit "/locomotive/#{@site.handle}/content_types/articles/entries/#{@hello._id}/edit"

    within('.locomotive_content_entry_picture') do
      click_button 'Choose'
      click_link 'Select among assets'
    end
    wait_for_drawer
    within('.drawer') { click_link 'Select' }
    expect(page).to have_css('.locomotive_content_entry_picture .new-file', text: 'logo1.jpg')
    within('#main') { click_button 'Save' }

    expect(page).to have_content('Entry was successfully updated.')
    expect(@hello.reload.picture.url).to include('logo1.jpg')
    page.driver.browser.logs.get(:browser) # the tests do not serve its thumbnail (500): not this screen's
  end

  # a select that searches the server: select2 (Bootstrap 3) or Tom Select (Bootstrap 5)
  def search_and_pick(text, search:, from:)
    within(from) do
      control = find('.select2-container, .ts-control', match: :first)
      page.execute_script('arguments[0].scrollIntoView({ block: "center" })', control) # scrolling closes the dropdown
      control.click
    end
    field = has_css?('.select2-search__field', wait: 0) ? find('.select2-search__field') : find(from).find('.ts-control input')
    field.send_keys(search)
    find('.select2-results__option, .ts-dropdown .option', text: text, match: :first).click
  end

end
