# Interactions of the back-office forms.
describe 'Back-office interactions', js: true do

  before { create_full_site }

  it 'marks the hovered form field' do
    visit "/locomotive/#{@site.handle}/current_site/edit"
    field = find('.form-group.input', match: :first)
    field.hover
    expect(field.evaluate_script('getComputedStyle(this).backgroundColor')).to eq 'rgb(247, 248, 209)' # $form_input_hovered_background_color
    expect(page).to have_no_javascript_error
  end

end
