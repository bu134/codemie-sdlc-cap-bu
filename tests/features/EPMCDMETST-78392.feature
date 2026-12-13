Feature: User Registration and Login
  As a user
  I want to register and log in
  So that my todos are private and tied to my personal account

  Background:
    Given the Todo App server is running at http://localhost:3000

  Scenario: Successful user registration
    When I make a POST request to "/api/auth/register" with body:
      """
      { "username": "newuser", "email": "newuser@example.com", "password": "Secure@123" }
      """
    Then the response status should be 201
    And the response body should contain a "token" field
    And the token should be a valid JWT

  Scenario: Duplicate username registration is rejected
    Given a user with username "existinguser" already exists
    When I make a POST request to "/api/auth/register" with body:
      """
      { "username": "existinguser", "email": "other@example.com", "password": "Secure@123" }
      """
    Then the response status should be 409
    And the response body should contain a conflict error message

  Scenario: Successful user login
    Given a registered user with username "loginuser" and password "Login@456"
    When I make a POST request to "/api/auth/login" with body:
      """
      { "username": "loginuser", "password": "Login@456" }
      """
    Then the response status should be 200
    And the response body should contain a "token" field

  Scenario: Login with wrong password is rejected
    Given a registered user with username "loginuser"
    When I make a POST request to "/api/auth/login" with body:
      """
      { "username": "loginuser", "password": "WrongPassword" }
      """
    Then the response status should be 401
    And the response body should contain an authentication error

  Scenario: JWT token grants access to protected routes
    Given I have a valid JWT token from login
    When I make a GET request to "/api/todos" with header "Authorization: Bearer {token}"
    Then the response status should be 200

  Scenario: Expired or invalid JWT token is rejected
    When I make a GET request to "/api/todos" with header "Authorization: Bearer invalidtoken123"
    Then the response status should be 401
