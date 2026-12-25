Feature: Backend REST API for Todo Persistence
  As a user of the Todo app
  I want a REST API backed by SQLite
  So that my todos are persisted across sessions

  Background:
    Given the server is running on port 3000
    And the database is initialised

  Scenario: Get all todos returns empty array initially
    When I send GET /api/todos
    Then the response status should be 200
    And the response body should be an array

  Scenario: Create a new todo
    When I send POST /api/todos with body {"title": "Buy milk"}
    Then the response status should be 201
    And the response body should contain "title" equal to "Buy milk"
    And the response body should contain "completed" equal to 0

  Scenario: Create todo with empty title returns 400
    When I send POST /api/todos with body {"title": ""}
    Then the response status should be 400
    And the response body should contain "error"

  Scenario: Update a todo title
    Given a todo exists with title "Buy milk"
    When I send PUT /api/todos/:id with body {"title": "Buy oat milk"}
    Then the response status should be 200
    And the response body should contain "title" equal to "Buy oat milk"

  Scenario: Toggle todo completion
    Given a todo exists with title "Buy milk"
    When I send PUT /api/todos/:id with body {"completed": true}
    Then the response status should be 200
    And the response body should contain "completed" equal to 1

  Scenario: Delete a todo
    Given a todo exists with title "Buy milk"
    When I send DELETE /api/todos/:id
    Then the response status should be 204

  Scenario: Get todo that does not exist returns 404
    When I send PUT /api/todos/99999 with body {"title": "Ghost"}
    Then the response status should be 404

  Scenario: Delete todo that does not exist returns 404
    When I send DELETE /api/todos/99999
    Then the response status should be 404
