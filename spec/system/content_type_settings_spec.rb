describe 'The settings of a model', js: true do

  before do
    create_full_site
    @articles = @site.content_types.where(slug: 'articles').first
  end

  after { expect(page).to have_no_javascript_error }

  it 'imports a CSV file' do
    @articles.update_attributes!(import_enabled: true)
    visit "/locomotive/#{@site.handle}/content_types/articles/imports/new"

    attach_file 'CSV File', Rails.root.join('..', 'fixtures', 'assets', 'articles.csv').to_s, make_visible: true
    find('input[name$="[col_sep]"]').set(';') # labelled "Col sep": no translation
    find('form .form-actions button[type=submit]').click

    expect(page).to have_content('Report of the CSV import')
  end

  it 'renames, adds and removes the options of a select' do
    category = @articles.entries_custom_fields.build(label: 'Category', name: 'category', type: 'select')
    category.select_options.build(name: 'News', position: 0)
    category.select_options.build(name: 'Blog', position: 1)
    @articles.save!
    visit "/locomotive/#{@site.handle}/content_types/articles/fields/category/select_options/edit"

    within(find('.item', text: 'News')) do
      click_link 'Edit'
      find('input[type=text]').set('Press')
      find('a.apply').click # a link without href
    end
    find('.item', text: 'Blog').find('a.delete').click
    find('.new-field input').set('Events')
    click_link 'Add'
    expect(page).to have_css('.item', text: 'Events')
    click_button 'Save'

    expect(page).to have_content(/successfully updated/i)
    expect(@articles.reload.entries_custom_fields.where(name: 'category').first.ordered_select_options.map(&:name)).to eq %w(Press Events)
  end

  it 'notifies an account of the public submissions' do
    messages = @site.content_types.where(slug: 'messages').first
    visit "/locomotive/#{@site.handle}/content_types/messages/public_submission_accounts/edit"

    choose_account @account.name
    click_link 'Add'
    expect(page).to have_css('.item', text: @account.name)
    click_button 'Save'

    expect(page).to have_content(/successfully updated/i)
    expect(messages.reload.public_submission_accounts.map(&:to_s)).to include(@account._id.to_s)
  end

  # select2 (Bootstrap 3) or a select (Bootstrap 5: a few accounts)
  def choose_account(name)
    within('.new-field') do
      if has_css?('.select2-container', wait: 0)
        find('.select2-container').click
        page.document.find('.select2-results__option', text: name).click
      else
        find('select').select(name)
      end
    end
  end

end
