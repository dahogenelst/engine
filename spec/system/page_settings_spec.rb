describe 'The settings of a page', js: true do

  before do
    create_full_site
    @site.update_attributes!(cache_enabled: true)
    @contact = @site.pages.where(slug: 'contact').first
  end

  after { expect(page).to have_no_javascript_error }

  it 'creates a page under another one' do
    visit "/locomotive/#{@site.handle}/pages/new"
    fill_in 'page_title', with: 'Team'
    select 'Contact', from: 'page_parent_id'
    click_button 'Create'

    expect(page).to have_content('/contact/team') # the editor of its content
    expect(page).to have_content(/successfully created/i)
    expect(@site.pages.where(slug: 'team').first.parent).to eq @contact
  end

  it 'redirects the page once the redirection is on' do
    visit "/locomotive/#{@site.handle}/pages/#{@contact._id}/edit"
    expect(page).to have_no_field('page_redirect_url')

    toggle 'page_redirect'
    fill_in 'page_redirect_url', with: 'https://www.example.com'
    toggle 'page_published'
    save

    @contact.reload
    expect(@contact.redirect_url).to eq 'https://www.example.com'
    expect(@contact.published).to be true
  end

  it 'caches the page with its own cache control, or not' do
    visit "/locomotive/#{@site.handle}/pages/#{@contact._id}/edit"
    fill_in 'page_cache_control', with: 'max-age=60'
    save
    expect(@contact.reload.cache_control).to eq 'max-age=60'

    toggle 'page_cache_enabled'
    expect(page).to have_no_field('page_cache_control')
    save
    expect(@contact.reload.cache_enabled).to be false
  end

  it 'sets its SEO from its own tab' do
    visit "/locomotive/#{@site.handle}/pages/#{@contact._id}/edit"
    click_link 'SEO'
    fill_in 'page_seo_title', with: 'Get in touch'
    save

    expect(@contact.reload.seo_title).to eq 'Get in touch'
  end

  it 'deletes the page' do
    visit "/locomotive/#{@site.handle}/pages/#{@contact._id}/edit"
    accept_confirm { click_link 'Delete' }

    expect(page).to have_content(/successfully deleted/i)
    expect(@site.pages.where(slug: 'contact').exists?).to be false
  end

  def save
    within('.tab-pane.active') { click_button 'Save' }
    expect(page).to have_content(/successfully updated/i)
  end

  # the switch of Bootstrap 3 (bootstrap-switch) or 5 (form-switch)
  def toggle(id)
    find("##{id}", visible: :all).ancestor('.toggle-wrapper').find('.bootstrap-switch, .form-check-input', match: :first).click
  end

end
