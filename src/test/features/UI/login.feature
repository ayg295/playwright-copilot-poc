@login
Feature: Login Functionality - Chrome Browser

  Scenario: User enters valid credentials
    Given I am on the Painters Hub login page
    When  I enter the username "CodyUser" and password "CodyPass"
    Then  user should be signed in successfully
    And   I should see 'Painter Hub' application name on page header
    When  I click on logout button
    Then  I should see the login screen

  Scenario: User enters invalid credentials
    Given I am on the Painters Hub login page
    When  I enter the username "CodyUser" and password "invalidPass"
    Then  I should see an error message for invalid login

  Scenario: User submit without entering email id in login screen
    Given I am on the Painters Hub login page
    When  I click on submit button
    Then  I should see a warning message for required field

  Scenario: Employee Login screen seen through Sherwin Employee Login button
    Given I am on the Painters Hub login page
    When  I click on Employee login button
    Then  I should see a new window with 'Sign in to your account' title  

  Scenario: User login to Painters Hub and Distributor with same credentials
    Given I am on the Painters Hub login page
    When  I enter the username "CodyUser" and password "CodyPass"
    Then  user should be signed in successfully
    When  I click on logout button
    Then  I should see the login screen  
    When  I navigate to Distributor login page
    And   I enter the username "CodyUser" and password "CodyPass"
    Then  user should be signed in to distributor successfully

  Scenario: User forgot password
    Given I am on the Painters Hub login page
    When  I enter the username 'CodyUser' and click on forgot password
    Then  I should see a toast message for email sent

  Scenario: User change login method from Password to Email Code and back to Password
    Given I am on the Painters Hub login page
    When  I enter the username 'CodyUser' and click on change login method
    And   I select 'email code' method
    Then  I should see textbox for 'email code'
    When  I click on change login method
    And   I select 'password' method
    Then  I should see textbox for 'password'
    When  I click on change login method
    And   I click on Back to login screen link
    Then  I should see user name text box

 

 