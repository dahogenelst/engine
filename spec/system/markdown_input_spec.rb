# The markdown fields of the content entries: the editor (CodeMirror), its toolbar and what gets saved.
describe 'A markdown field', js: true do

  before do
    create_full_site
    @widgets = @site.content_types.build(name: 'Widgets', slug: 'widgets').tap do |ct|
      ct.entries_custom_fields.build label: 'Title', name: 'title', type: 'string'
      ct.entries_custom_fields.build label: 'Notes', name: 'notes', type: 'text', text_formatting: 'markdown'
      ct.save!
    end
  end

  after { expect(page).to have_no_javascript_error }

  def open_entry(notes)
    @entry = @widgets.entries.create!(title: 'Widget', notes: notes)
    visit "/locomotive/#{@site.handle}/content_types/widgets/entries/#{@entry._id}/edit"
  end

  def editor
    find('.input.markdown .CodeMirror, .input.markdown .cm-content')
  end

  # to where the editor has the focus
  def type(*keys)
    editor.click
    page.driver.browser.action.send_keys(*keys).perform
  end

  def select_first_word(length)
    type(*[:up] * 5, :home) # the first line
    page.driver.browser.action.key_down(:shift).send_keys(*[:right] * length).key_up(:shift).perform
  end

  def save_entry
    within('#main') { click_button 'Save' }
    expect(page).to have_content(/successfully updated/i)
    @entry.reload.notes.gsub("\r\n", "\n") # a textarea is sent with CRLF line breaks (HTML)
  end

  it 'shows the text, wraps the selected word with the toolbar and saves it' do
    open_entry "Hello world\n\nSecond line"
    expect(editor).to have_text('Hello world')
    expect(editor).to have_text('Second line')

    select_first_word 5
    find('.input.markdown a[data-markdown-command=bold]').click
    expect(editor).to have_text('**Hello** world')

    expect(save_entry).to eq "**Hello** world\n\nSecond line"
  end

  it 'inserts an asset picked in the drawer as a link' do
    pdf = create(:asset, site: @site, source: Rack::Test::UploadedFile.new(Rails.root.join('..', 'fixtures', 'assets', 'specs.pdf')))
    open_entry 'See'
    type :end

    find('.input.markdown a[data-markdown-command=insertFile]').click
    expect(page).to have_css('.drawer.drawer-open')
    button = find(".asset a.select[href='#{pdf.source.url}']")
    position = -> { button.evaluate_script('JSON.stringify(this.getBoundingClientRect())') }
    Timeout.timeout(5) { loop { before = position.(); sleep 0.1; break if position.() == before } } # the drawer slides in
    button.click

    expect(editor).to have_text("[specs.pdf](#{pdf.source.url})")
    expect(save_entry).to include("[specs.pdf](#{pdf.source.url})")
  end

  it 'tells the form something changed while typing' do
    open_entry 'Hello'
    expect(page).to have_no_css('form[data-unsaved]')

    type :end, ' there'
    expect(page).to have_css('form[data-unsaved=true]')
    expect(save_entry).to eq 'Hello there'
  end

end
