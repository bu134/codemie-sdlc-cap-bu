Feature: Backend Database Persistence
  As a user
  I want my todos persisted in a backend database
  So that my tasks are available across devices and sessions

  Background:
    Given the Todo App server is running at http://localhost:3000
    And a registered user exists with username "testuser" and password "Test@1234"
    And the user is authenticated with a valid JWT token

  Scenario: Application loads successfully
    When I open the Todo App in a browser
    Then the page title should contain "Todo"
    And the main todo input field should be visible

  Scenario: Create a new todo and persist it
    Given I am on the Todo App main page
    When I enter "Buy groceries" in the todo input field
    And I submit the new todo
    Then a success confirmation should appear
    And "Buy groceries" should appear in the todo list

  Scenario: Retrieve todos from the database
    Given at least one todo exists in the database
    When I make a GET request to "/api/todos" with a valid JWT token
    Then the response status should be 200
    And the response body should contain a list of todos

  Scenario: Create a todo via API
    When I make a POST request to "/api/todos" with body:
      """
      { "text": "Walk the dog", "completed": false }
      """
    Then the response status should be 201
    And the response body should contain the created todo with an "id" field

  Scenario: Update an existing todo
    Given a todo exists with text "Walk the dog"
    When I make a PUT request to "/api/todos/{id}" with body:
      """
      { "text": "Walk the dog", "completed": true }
      """
    Then the response status should be 200
    And the todo's "completed" field should be true

  Scenario: Unauthenticated access is rejected
    When I make a GET request to "/api/todos" without an Authorization header
    Then the response status should be 401
    And the response body should contain an error message
