describe 'The members of a site', js: true do

  before { create_full_site }

  let(:memberships_path) { "/locomotive/#{@site.handle}/memberships" }

  it 'adds an existing account' do
    john = create(:account, name: 'John', email: 'john@example.com')
    visit "#{memberships_path}/new"
    fill_in 'Email', with: 'john@example.com'
    click_button 'Create'

    expect(page).to have_current_path(/current_site\/edit/)
    expect(@site.reload.memberships.map(&:account_id)).to include(john._id)
  end

  it 'creates the account of an unknown email' do
    visit "#{memberships_path}/new"
    fill_in 'Email', with: 'jane@example.com'
    click_button 'Create'

    fill_in 'Name', with: 'Jane'
    fill_in 'Password', with: 'easyone'
    fill_in 'Password confirmation', with: 'easyone'
    click_button 'Create'

    expect(page).to have_content('jane@example.com') # in the members of the site settings
    jane = Locomotive::Account.where(email: 'jane@example.com').first
    expect(@site.reload.memberships.map(&:account_id)).to include(jane._id)
  end

  it 'changes the role of a member' do
    membership = @site.memberships.create!(account: create(:account, name: 'John'), role: 'author')
    visit "#{memberships_path}/#{membership._id}/edit"
    select 'Designer', from: 'New role'
    click_button 'Save'

    expect(page).to have_current_path(/current_site\/edit/)
    expect(@site.reload.memberships.find(membership._id).role).to eq 'designer'
  end

end
