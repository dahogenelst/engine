describe 'The settings of a site', js: true do

  # the browser loads the files itself: store the uploads where the app serves them
  before do
    allow(Locomotive::ContentAssetUploader).to receive(:root).and_return(Rails.public_path.to_s)
    allow(Locomotive::PictureUploader).to receive(:root).and_return(Rails.public_path.to_s)
  end
  after  { %w(sites spec).each { |dir| FileUtils.rm_rf(Rails.public_path.join(dir)) } } # uploads and their cache

  before do
    create_full_site
    visit "/locomotive/#{@site.handle}/current_site/edit"
  end

  after { expect(page).to have_no_javascript_error }

  it 'asks for the password once the access is private' do
    click_link 'Access points'
    expect(page).to have_no_field('Password')

    toggle 'site_private_access'
    fill_in 'Password', with: 'secret'
    save

    expect(@site.reload.private_access).to be true
    expect(@site.password).to eq 'secret'
  end

  it 'adds and removes a domain' do
    click_link 'Access points'
    find('.locomotive_site_domains .new-field input').set('www.acme.com')
    within('.locomotive_site_domains') { click_link 'Add' }
    expect(page).to have_css('.locomotive_site_domains .item', text: 'www.acme.com')
    save
    expect(@site.reload.domains).to include('www.acme.com')

    click_link 'Access points'
    find('.locomotive_site_domains .item', text: 'www.acme.com').find('a.delete').click
    save
    expect(@site.reload.domains).not_to include('www.acme.com')
  end

  it 'adds a locale and sets the timezone' do
    click_link 'Advanced'
    choose_option 'French', from: '.locomotive_site_locales .new-field'
    within('.locomotive_site_locales') { click_link 'Add' }
    expect(page).to have_css('.locomotive_site_locales .item', text: 'French')
    choose_option '(GMT+01:00) Amsterdam', from: '.locomotive_site_timezone_name', search: 'Amsterdam'
    save

    expect(@site.reload.locales).to eq %w(en fr)
    expect(@site.timezone_name).to eq 'Amsterdam'
  end

  it 'uploads its picture' do
    attach_file 'site_picture', Rails.root.join('..', 'fixtures', 'images', 'logo1.jpg').to_s, make_visible: true
    expect(page).to have_css('.locomotive_site_picture .new-file', text: 'logo1.jpg')
    save

    expect(@site.reload.picture.url).to include('logo1.jpg')
    page.driver.browser.logs.get(:browser) # the tests do not serve its thumbnail (500): not this screen's
  end

  it 'removes a member' do
    john = create(:account, name: 'John')
    @site.memberships.create!(account: john, role: 'author')
    visit "/locomotive/#{@site.handle}/current_site/edit"

    accept_confirm { find('.memberships .item', text: 'John').find('a.delete').click }

    expect(page).to have_no_css('.memberships .item', text: 'John')
    expect(@site.reload.memberships.map(&:account_id)).not_to include(john._id)
  end

  it 'deletes the site once its name is typed' do
    click_link 'Advanced'
    accept_prompt(with: @site.name) { click_link 'Destroy this site' }

    expect(page).to have_content('My sites')
    expect(Locomotive::Site.where(_id: @site._id).exists?).to be false
  end

  def save
    within('.tab-pane.active') { click_button 'Save' }
    expect(page).to have_content('My site was successfully updated.')
  end

  # the switch of Bootstrap 3 (bootstrap-switch) or 5 (form-switch)
  def toggle(id)
    find("##{id}", visible: :all).ancestor('.toggle-wrapper').find('.bootstrap-switch, .form-check-input', match: :first).click
  end

  # an option of a select enhanced by select2 (Bootstrap 3) or Tom Select (Bootstrap 5)
  def choose_option(text, from:, search: nil)
    within(from) do
      control = find('.select2-container, .ts-control', match: :first)
      page.execute_script('arguments[0].scrollIntoView({ block: "center" })', control) # scrolling closes the dropdown
      control.click
    end
    if search # select2 opens its search in the body, Tom Select in the field
      field = has_css?('.select2-search__field', wait: 0) ? find('.select2-search__field') : find(from).find('.ts-control input')
      field.send_keys(search)
    end
    find('.select2-results__option, .ts-dropdown .option', text: text, match: :first).click
  end

end
