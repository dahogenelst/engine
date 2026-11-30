describe 'The list of the entries of a model', js: true do

  before do
    create_full_site
    @articles = @site.content_types.where(slug: 'articles').first
    @articles.update_attributes!(order_by: '_position') # sorted by hand
    @first  = @articles.entries.create!(title: 'First')
    @second = @articles.entries.create!(title: 'Second')
    visit "/locomotive/#{@site.handle}/content_types/articles/entries"
  end

  after { expect(page).to have_no_javascript_error }

  it 'sorts the entries by dragging them' do
    expect(@second._position).to be > @first._position

    drag find("#entries-list .item[data-id='#{@second._id}'] .draggable", match: :first), to: find("#entries-list .item[data-id='#{@first._id}']")

    expect(page).to have_content('Entries were successfully sorted.')
    expect(@second.reload._position).to be < @first.reload._position
  end

  it 'deletes the entries ticked' do
    check "item_#{@second._id}", allow_label_click: true
    accept_confirm { find('.bulk-destroy-action button').click }

    expect(page).to have_no_css("#entries-list .item[data-id='#{@second._id}']")
    expect(@articles.entries.where(_id: @second._id).exists?).to be false
  end

  it 'downloads the entries from the menu of the new button' do
    click_button 'Toggle Dropdown'
    expect(page).to have_link('Download', href: /entries\/export\.csv/)
  end

  # in small steps, as a hand does: the drag libraries (jQuery UI, SortableJS) follow the moves of the pointer
  def drag(handle, to:)
    distance = to.native.rect.y - handle.native.rect.y
    action   = page.driver.browser.action.click_and_hold(handle.native)
    10.times { action.move_by(0, (distance / 10.0).round).pause(duration: 0.03) }
    action.move_by(0, -5).pause(duration: 0.2).release.perform
  end

end
