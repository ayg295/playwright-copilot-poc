@noSSlogin @a11y
Feature: Login Functionality - Chrome Browser

  @user:Cody
  Scenario: [T11216] Shared User Menu Options and Logout
    Given I am on the PaintIQ home page
    When I select the "Search" from the left navigation menu
    When I click on Cody Painter user icon on right corner side
    Then I should see user menu options are My Profile, Support, Language, Logout
    #When I click on logout button
    #Then I am on 'Painter Hub' page

  Scenario: [T11242] User enters valid credentials
    Given I am on the PaintIQ login page
    When I enter the username "CodyUser" and password "CodyPass"
    Then user should be signed in successfully
    When I click on logout button
    Then I should see the login screen

  Scenario: [T11243] User enters invalid credentials
    Given I am on the PaintIQ login page
    When I enter the username "CodyUser" and password "invalidPass"
    Then I should see an error message for invalid login

  Scenario: [T11244] User submit without entering email id in login screen
    Given I am on the PaintIQ login page
    When I click on submit button
    Then I should see a warning stating "This field is required"

  Scenario: [T11245] Employee Login screen seen through Sherwin Employee Login button
    Given I am on the PaintIQ login page
    When I click on Employee login button
    Then I should see a new window with 'Sign in to your account' title

  Scenario: [T11246] User login to PaintIQ using different users Cody and Distributor
    Given I am on the PaintIQ login page
    When I enter the username "CodyUser" and password "CodyPass"
    Then user should be signed in successfully
    When I click on logout button
    Then I should see the login screen
    When I am on the PaintIQ login page
    And I enter the username "DistributorUser" and password "DistributorPass"
    And I select "Clooney Collision Repair" as my organization
    Then user should be signed in to distributor successfully

  Scenario: [T11247] User forgot password
    Given I am on the PaintIQ login page
    When I enter the username 'CodyUser' and click on forgot password
    Then I should see a toast message for email sent

  Scenario: [T11248] User change login method from Password to Email Code and back to Password
    Given I am on the PaintIQ login page
    When I enter the username 'CodyUser' and click on change login method
    And I select 'email code' method
    Then I should see textbox for 'email code'
    When I click on change login method
    And I select 'password' method
    Then I should see textbox for 'password'
    When I click on change login method
    And I click on Back to login screen link
    Then I should see user name text box
