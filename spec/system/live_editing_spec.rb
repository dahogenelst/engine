# Live editing: the page shown in the iframe and its editable elements next to it
describe 'Live editing', js: true do

  before do
    create_full_site
    root   = @site.pages.root.first
    @about = @site.pages.create!(parent: root, title: 'About', slug: 'about',
      raw_template: %{<html><head></head><body><h1>{% editable_text title %}About us{% endeditable_text %}</h1></body></html>})
    root.update!(raw_template: %{<html><head></head><body><a href="/about">About</a>} +
      %{{% block main %}<p>{% editable_text intro, format: 'raw' %}Hello{% endeditable_text %}</p>{% endblock %}} +
      %{{% block footer %}<p>{% editable_text note, format: 'raw' %}Bye{% endeditable_text %}</p>} +
      %{<img src="{% editable_file banner %}/images/ocean.jpg{% endeditable_file %}">{% endblock %}</body></html>})
    @root = root
  end

  after { expect(page).to have_no_javascript_error }

  it 'follows a link in the preview: the address and the form are those of the new page' do
    visit_live_editing
    within_preview { click_link 'About' }

    expect(page).to have_current_path("/locomotive/#{@site.handle}/pages/#{@about._id}/editable_elements", ignore_query: true)
    expect(page).to have_css("form textarea", text: 'About us', visible: :all)
  end

  it 'shows the text typed in the preview, saves it without leaving the page' do
    visit_live_editing
    field('intro').fill_in(with: 'Welcome')
    within_preview { expect(page).to have_css('.locomotive-editable-text', text: /\AWelcome\z/) }

    page.execute_script('window.notReloaded = true')
    click_button 'Save'
    expect(page).to have_content(/successfully updated/i)
    expect(@root.reload.editable_elements.detect { |el| el.slug == 'intro' }.content).to eq 'Welcome'
    expect(page.evaluate_script('window.notReloaded')).to be true
  end

  it 'edits the text picked in the preview' do
    visit_live_editing
    within_preview do
      find('.locomotive-editable-text', text: 'Bye').hover
      find('#locomotive-highlighter-actions a').click
    end

    expect(page).to have_css("##{field('note')[:id]}:focus")
  end

  it 'shows only the fields of a region' do
    visit_live_editing
    expect(page).to have_field(field('intro')[:id])

    choose_region 'footer'
    expect(page).to have_no_field(field('intro', visible: :all)[:id])
    expect(page).to have_field(field('note')[:id])
  end

  it 'shows the image picked in the preview' do
    visit_live_editing
    within('.editable-elements') { attach_file Rails.root.join('..', 'fixtures', 'images', 'logo1.jpg').to_s, make_visible: true }

    within_preview { expect(page).to have_css('img[src^="data:image"]') }
  end

  it 'shows the image picked, resized as the template asks' do
    gallery = @site.pages.create!(parent: @root, title: 'Gallery', slug: 'gallery',
      raw_template: %{<html><head></head><body><img id="banner" src="{% editable_file banner, resize: '40x30#' %}/images/ocean.jpg{% endeditable_file %}"></body></html>})
    visit_live_editing(gallery)
    within('.editable-elements') { attach_file Rails.root.join('..', 'fixtures', 'images', 'logo1.jpg').to_s, make_visible: true }

    # logo1.jpg is 259x194: the preview shows the thumbnail made by the server (Middlewares::ImageThumbnail)
    within_preview do
      expect(page).to have_css('#banner[src^="data:image"]')
      expect(page).to have_css('#banner') { |img| img.evaluate_script('[this.naturalWidth, this.naturalHeight]') == [40, 30] }
    end
  end

  it 'shows an error page in the preview of a page that can not be rendered' do
    broken = @site.pages.create!(parent: @root, title: 'Broken', slug: 'broken', raw_template: 'Hello')
    broken.set(raw_template: '{% unknown_tag %}') # past the validation of the template
    visit "/locomotive/#{@site.handle}/pages/#{broken._id}/editable_elements"

    expect(page).to have_css('.actionbar .alert', text: /couldn't parse/i) # the form says so too
    within_preview do
      expect(page).to have_css('.alert', text: "We're sorry, but something went wrong.")
      # its stylesheet is served and applied
      expect(page).to have_css('.alert') { |alert| alert.evaluate_script('getComputedStyle(this).backgroundColor') == 'rgb(242, 222, 222)' }
    end
  end

  it 'stays on the page when a link of the preview leads to another site' do
    @root.update!(raw_template: %{<html><head></head><body><a href="http://elsewhere.invalid/">Elsewhere</a>{% editable_text intro, format: 'raw' %}Hello{% endeditable_text %}</body></html>})
    visit_live_editing
    within_preview { click_link 'Elsewhere' }

    expect(page).to have_css('.toast', text: 'Editing a non Locomotive page is not allowed.')
    within_preview { expect(page).to have_link('Elsewhere') } # back to the page
    page.driver.browser.logs.get(:browser) # the other site can't be reached in the tests: not this screen's error
  end

  it 'folds the form away' do
    visit_live_editing
    find('.actionbar-trigger').click
    expect(page).to have_css('.content-main.actionbar-closed')
    # the trigger slides away with the form: a click while it moves misses it
    expect(page).to have_css('.actionbar') { |bar| bar.evaluate_script('getComputedStyle(this).left') == '-500px' }
    find('.actionbar-trigger').click
    expect(page).to have_no_css('.content-main.actionbar-closed')
  end

  it 'edits the texts of a page without preview' do
    feed = @site.pages.create!(parent: @root, title: 'Feed', slug: 'feed', response_type: 'application/json',
      raw_template: %{{ "title": "{% editable_text title, format: 'raw' %}News{% endeditable_text %}" }})
    visit "/locomotive/#{@site.handle}/pages/#{feed._id}/editable_elements"

    fill_in field('title')[:id], with: 'Latest'
    click_button 'Save'

    expect(page).to have_content(/successfully updated/i)
    expect(feed.reload.editable_elements.first.content).to eq 'Latest'
  end

  def visit_live_editing(page_to_edit = @root)
    visit "/locomotive/#{@site.handle}/pages/#{page_to_edit._id}/editable_elements"
    within_preview { expect(page).to have_css('#locomotive-highlighter-actions', visible: :all) } # the preview is ready
  end

  def within_preview(&block)
    within_frame(find('.preview iframe'), &block)
  end

  # the field of an editable text, by its slug
  def field(slug, **options)
    element = Locomotive::Page.find(page_id).editable_elements.detect { |el| el.slug == slug }
    find("#editable-text-#{element._id} textarea, #editable-text-#{element._id} input[type=text]", **options)
  end

  def page_id
    current_path[%r{pages/(\w+)/editable_elements}, 1]
  end

  # the select of the regions: select2 (Bootstrap 3) or a select (Bootstrap 5)
  def choose_region(name)
    within('.info-row') do
      if has_css?('.select2-container', wait: 0)
        find('.select2-container').click
        page.document.find('.select2-results__option', text: name.capitalize).click
      else
        find('select[name=block]').find("option[value='#{name}']").select_option
      end
    end
  end

end
