describe 'The frame of the back-office', js: true do

  before { create_full_site } # ends on the dashboard

  it 'opens the section of the screen in the sidebar' do
    expect(page).to have_css('.sidebar-link.dashboard.is-active')
    expect(page).to have_no_css('#collapseContentTypes', visible: true)

    visit "/locomotive/#{@site.handle}/content_types/articles/entries"
    expect(page).to have_css('#collapseContentTypes', visible: true)
  end

  it 'closes and opens the sidebar' do
    find('.navigation-trigger').click
    expect(page).to have_css('body.sidebar-closed')
    # the navigation slides to the left with the sidebar: a click while it moves lands next to the trigger
    expect(page).to have_css('.navigation-app') { |navigation| navigation.evaluate_script('getComputedStyle(this).left') == '0px' }
    find('.navigation-trigger').click
    expect(page).to have_css('body.sidebar-open')
  end

  it 'opens the sidebar over the editor, closed by a click next to it' do
    visit "/locomotive/#{@site.handle}/pages/#{@site.pages.where(slug: 'hello-world').first._id}/content/edit"
    expect(page).to have_css('body.sidebar-closed')
    expect(page).to have_css('#collapsePages', visible: :all) { |pages| pages[:class].match?(/\b(in|show)\b/) } # opened: Bootstrap 3 or 5

    find('.navigation-trigger').click
    expect(page).to have_css('body.sidebar-open')
    # the editor slides to the right: a click while it moves misses the overlay
    expect(page).to have_css('.content-main') { |main| main.evaluate_script('getComputedStyle(this).left') == '300px' }
    rect = find('.content-overlay').rect # it overflows the window: its center is out of sight, under the preview
    page.driver.browser.action.move_to_location(rect.x + 20, rect.y + 100).click.perform
    expect(page).to have_css('body.sidebar-closed')
  end

  it 'sorts the pages in the sidebar' do
    contact, hello = %w(contact hello-world).map { |slug| @site.pages.where(slug: slug).first }
    expect(hello.position).to be > contact.position

    open_pages
    drag find("#node-#{hello._id} .draggable"), to: find("#node-#{contact._id}")

    expect(page).to have_content('Pages were successfully sorted.')
    expect(hello.reload.position).to be < contact.reload.position
  end

  it 'keeps the home page first' do
    home, contact = @site.pages.root.first, @site.pages.where(slug: 'contact').first

    open_pages
    drag find("#node-#{contact._id} .draggable"), to: find("#node-#{home._id}")

    expect(page).to have_css('#collapsePages > li:first-child', id: "node-#{home._id}")
    expect(page).to have_no_content('Pages were successfully sorted.')
  end

  it 'loads more activities on the dashboard' do
    12.times { |i| Locomotive::Activity.create!(site: @site, actor: @account, key: 'content_asset.destroyed', parameters: { name: "file-#{i}.png" }) }
    total = @site.activities.count
    visit "/locomotive/#{@site.handle}/dashboard"
    expect(page).to have_css('.activity-feed > li', count: Locomotive.config.ui[:per_page])

    click_link 'Loading more'

    expect(page).to have_css('.activity-feed > li', count: [total, 2 * Locomotive.config.ui[:per_page]].min)
  end

  # the list slides open: a drag during the animation lands elsewhere
  def open_pages
    click_link 'Pages'
    expect(page).to have_css('#collapsePages.collapse.show') # .collapsing while it slides
  end

  # step by step, as a hand does: a drag library starts dragging after the pointer moved
  def drag(handle, to:)
    page.driver.browser.action.click_and_hold(handle.native).move_by(0, 5).pause(duration: 0.2)
      .move_to(to.native, 0, -5).pause(duration: 0.2).release.perform
  end

end
