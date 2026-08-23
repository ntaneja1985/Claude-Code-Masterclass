---
description: Create a UI component using TDD
allowed-tools: Read, Write, Edit, Glob, Bash(npm test:*), Bash(npx vitest: *)
argument-hint: "[Brief component description]"
---

## User Input

User has provided information about the component to make: **$ARGUMENTS**


# Do this first

From the component information above, determine a pascalcase component name(e.g a card showing user stats -> `UserStatsCard`).

# Write the tests first
- Test the component renders
- Test key elements are present

# Run the tests(expect failure)

# Create the component
- Use Tailwind css and theme colors from globals.css when needed

# Run the tests again(expect them to pass)
Iterate on component development till all tests pass

# Rules
- Keep tests minimal
- Only proceed when current step passes