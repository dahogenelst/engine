describe 'A site with sections' do

  before { create_full_site }

  describe 'editing a section of a page' do

    it 'modifies the content of a section', js: true do
      click_link 'Pages'
      click_link 'Hello world'
      expect(page).to have_content('/hello-world')
      click_link 'This is the header'
      expect(page).to have_no_javascript_error
      expect(page).to have_content('TITLE')
      fill_in 'Title', with: 'My new header'
      click_button 'Save'
      expect(page).to have_content('Saving...')
    end

  end

  describe 'following a link in the preview' do

    it 'shows the loader and then edits the linked page', js: true do
      # a <head> is needed: steam puts the page id meta tags the editor reads in there
      @site.pages.create!(
        parent: @site.pages.root.first, title: 'Target', slug: 'target',
        raw_template: %{<html><head></head><body>{% section 'header' %}</body></html>}
      )
      linker = @site.pages.create!(
        parent: @site.pages.root.first, title: 'Linker', slug: 'linker',
        raw_template: %{<html><head></head><body>{% section 'header' %}<a href="/target">Go to target</a></body></html>},
        sections_content: { header: { settings: { title: 'Linker header' } } }
      )
      visit "/locomotive/#{@site.handle}/pages/#{linker._id}/content/edit"
      expect(page).to have_content('/linker')

      within_frame(find('.preview-iframe iframe')) { click_link 'Go to target' }

      # the editor hears the iframe leaving its page (pagehide) and shows the loader
      expect(page).to have_css('.preview-iframe-loader')
      expect(page).to have_content('/target')
      expect(page).to have_no_css('.preview-iframe-loader')
      expect(page).to have_no_javascript_error
    end

  end

  describe "a page whose template can't be parsed" do

    it 'opens the editor without its sections and says why at once', js: true do
      broken = @site.pages.create!(parent: @site.pages.root.first, title: 'Broken', slug: 'broken', raw_template: 'Hello')
      broken.set(raw_template: '{% unknown_tag %}') # past the validation of the template
      visit "/locomotive/#{@site.handle}/pages/#{broken._id}/content/edit"

      expect(page).to have_content('/broken')
      expect(page).to have_css('.toast', text: /couldn't parse the template/i)
      # at once, not after the time out of the preview (20s)
      expect(page).to have_css('.preview-iframe-loader', text: "The page couldn't be loaded.", wait: 5)
      expect(page).to have_no_content('Waiting for the preview pane to be ready')
      within_frame(find('.preview iframe', visible: :all)) { expect(page).to have_content("We're sorry, but something went wrong.") }
      expect(page).to have_no_javascript_error
    end

  end

  describe 'a page whose template is only text (the home page of a new site)' do

    it 'opens the editor once its preview is ready', js: true do
      plain = @site.pages.create!(parent: @site.pages.root.first, title: 'Plain', slug: 'plain', raw_template: 'Just some text')
      visit "/locomotive/#{@site.handle}/pages/#{plain._id}/content/edit"

      expect(page).to have_content('/plain')
      expect(page).to have_no_content('Waiting for the preview pane to be ready', wait: 10) # not the 20s of its time out
      expect(page).to have_no_css('.preview-iframe-loader')
      within_frame(find('.preview iframe')) { expect(page).to have_content('Just some text') }
    end

  end

  describe 'adding a block to a section' do

    it 'keeps the block once the preview shows it', js: true do
      hello = @site.pages.where(slug: 'hello-world').first
      visit "/locomotive/#{@site.handle}/pages/#{hello._id}/content/edit"
      find(:link, text: /\Agallery\z/i).click
      expect(page).to have_css('.editor-list-item', count: 3) # the images of the gallery (create_full_site)
      find('.editor-list-add--button').click # one type of block: no popover
      expect(page).to have_css('.editor-list-item', count: 4)

      sleep 3 # the section rendered again in the preview: the editor must not load its content again
      expect(page).to have_css('.editor-list-item', count: 4)
      expect(page).to have_button('Save', disabled: false)
    end

  end

end
