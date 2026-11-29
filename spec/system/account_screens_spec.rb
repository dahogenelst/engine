describe 'The account screens', js: true do

  before do
    sign_in
    expect(page).to have_content('My sites') # signed in, before visiting another page
  end

  it 'logs out from the navigation' do
    find('#navigation-dropdown').click
    click_on 'Log out'
    expect(page).to have_button('Sign in')
  end

  it 'regenerates the API key' do
    visit locomotive.edit_my_account_path
    click_link 'API'
    old_key = find('.api_key code').text

    accept_confirm { click_button 'Regenerate' }

    expect(page).to have_no_css('.api_key code', text: old_key)
    expect(find('.api_key code').text).to eq @account.reload.api_key
  end

  it 'uploads the avatar, then removes it' do
    visit locomotive.edit_my_account_path
    default_avatar = find('.file-image img')[:src]

    attach_file 'account_avatar', File.expand_path('../fixtures/images/rails.png', __dir__), make_visible: true
    expect(page).to have_css('.file-image img') { |img| img[:src] != default_avatar } # the preview
    click_button 'Save'

    expect(page).to have_content('My account was successfully updated')
    expect(@account.reload.avatar).to be_present

    visit locomotive.edit_my_account_path # without the message of the first save
    find('.file-image').hover
    find('.file-image .fa-trash').click
    expect(page).to have_css('.file-image img') { |img| img[:src] == default_avatar }
    click_button 'Save'

    expect(page).to have_content('My account was successfully updated')
    expect(@account.reload.avatar).to be_blank
  end

end

describe 'Signing in with a wrong password', js: true do

  # with the protection of the other environments: Devise renders the form again (recall), which checks the token again
  around do |example|
    ActionController::Base.allow_forgery_protection = true
    example.run
  ensure
    ActionController::Base.allow_forgery_protection = false
  end

  it 'shows the sign in form again' do
    account = create(:account)
    visit locomotive.new_locomotive_account_session_path
    fill_in 'Email', with: account.email
    fill_in 'Password', with: 'wrong'
    click_button 'Sign in'
    expect(page).to have_content(/invalid email or password/i) # uppercased with CSS
  end

end
