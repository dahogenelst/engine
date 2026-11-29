describe 'Translations', js: true do

  before do
    create_full_site
    @site.update_attributes(locales: %w(en fr))
    @hello  = create(:translation, site: @site, key: 'hello', values: { 'en' => 'Hello', 'fr' => 'Bonjour' })
    @bye    = create(:translation, site: @site, key: 'bye', values: { 'en' => 'Bye' })
    visit "/locomotive/#{@site.handle}/translations"
  end

  it 'filters and searches the translations' do
    click_link 'Partially translated'
    expect(page).to have_link('bye')
    expect(page).to have_no_link('hello')

    click_link 'All'
    fill_in 'q', with: 'hel'
    find_field('q').send_keys(:enter)
    expect(page).to have_link('hello')
    expect(page).to have_no_link('bye')
  end

  it 'edits a translation' do
    click_link 'bye'
    fill_in 'translation_values_fr', with: 'Au revoir'
    click_button 'Save'

    expect(page).to have_content('Translation was successfully updated.')
    expect(@bye.reload.values['fr']).to eq 'Au revoir'
  end

  it 'deletes the translations ticked' do
    expect(page).to have_no_css('.bulk-destroy-action button')
    check "item_#{@bye._id}", allow_label_click: true

    accept_confirm { find('.bulk-destroy-action button').click }

    expect(page).to have_no_link('bye')
    expect(page).to have_link('hello')
    expect(Locomotive::Translation.where(_id: @bye._id).exists?).to be false
  end

  it 'goes to the next page of translations' do
    Locomotive.config.ui[:per_page].times { |i| create(:translation, site: @site, key: "key-#{i.to_s.rjust(2, '0')}") }
    visit "/locomotive/#{@site.handle}/translations"

    within('.pagination') { click_link '2' }

    expect(page).to have_css('#translations-list .item', count: 2)
  end

end
