Feature: Full CRUD Frontend UI
  As a user
  I want to manage my todos through the web interface
  So that I can track my tasks

  Background:
    Given the app is running at http://localhost:3000

  Scenario: Page loads and shows empty state
    When I open the app
    Then I should see the heading "Todo List"
    And I should see the add input field
    And I should see the empty state message

  Scenario: Add a new todo
    When I type "Walk the dog" in the input field
    And I click the Add button
    Then I should see "Walk the dog" in the todo list

  Scenario: Add todo with empty input shows error
    When I click the Add button without entering text
    Then I should see an error message

  Scenario: Toggle todo completion
    Given a todo "Walk the dog" exists in the list
    When I click the complete button for "Walk the dog"
    Then "Walk the dog" should appear with strikethrough style

  Scenario: Delete a todo
    Given a todo "Walk the dog" exists in the list
    When I click the delete button for "Walk the dog"
    Then "Walk the dog" should no longer appear in the list

  Scenario: Inline edit a todo by double-clicking
    Given a todo "Walk the dog" exists in the list
    When I double-click on "Walk the dog"
    Then an edit input should appear
    When I clear the input and type "Run in the park"
    And I press Enter
    Then "Run in the park" should appear in the todo list

  Scenario: Todos persist after page reload
    Given a todo "Walk the dog" exists in the list
    When I reload the page
    Then "Walk the dog" should still appear in the todo list
