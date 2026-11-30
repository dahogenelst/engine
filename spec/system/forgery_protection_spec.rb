# The forms with the protection of the other environments (the tests run without it): every form sends the token
# of its own session and action, even with forms in it (the popovers of a rich text field have theirs).
describe 'The forms with the protection against forgery', js: true do

  around do |example|
    ActionController::Base.allow_forgery_protection = true
    example.run
  ensure
    ActionController::Base.allow_forgery_protection = false
  end

  before do
    Rails.cache.clear # the popovers are cached: rendered with the protection on, as in the other environments
    create_full_site
    @articles = @site.content_types.where(slug: 'articles').first
  end

  after { expect(page).to have_no_javascript_error }

  it 'creates an article (a rich text and a markdown field: their toolbars have forms)' do
    @articles.entries_custom_fields.build(label: 'Notes', name: 'notes', type: 'text', text_formatting: 'markdown')
    @articles.save!
    visit "/locomotive/#{@site.handle}/content_types/articles/entries/new"
    fill_in 'Title', with: 'Hello'
    within('#main') { click_button 'Create' }

    expect(page).to have_content('Entry was successfully created.')
    expect(@articles.entries.where(title: 'Hello').exists?).to be true
  end

  it 'updates an article' do
    hello = @articles.entries.create!(title: 'Hello')
    visit "/locomotive/#{@site.handle}/content_types/articles/entries/#{hello._id}/edit"
    fill_in 'Title', with: 'Hello you'
    within('#main') { click_button 'Save' }

    expect(page).to have_content('Entry was successfully updated.')
    expect(hello.reload.title).to eq 'Hello you'
  end

  it 'saves the texts of a page in the live editing (a rich text field)' do
    root = @site.pages.root.first
    root.update!(raw_template: %{<html><head></head><body>{% editable_text intro %}Hello{% endeditable_text %}</body></html>})
    visit "/locomotive/#{@site.handle}/pages/#{root._id}/editable_elements"
    within_frame(find('.preview iframe')) { expect(page).to have_css('#locomotive-highlighter-actions', visible: :all) }

    click_button 'Save'

    expect(page).to have_content(/successfully updated/i)
  end

end
