---
description: Create a commit message by analyzing git diffs
allowed-tools: Bash(git status:*), Bash(git diff --staged), Bash(git commit:*)
---
## Context:

- Current git status: ! `git status`
- Current git diff: ! `git diff --staged`

## Your task

Analyze the above staged git changes and create a commit message. Use present tense and explain why something changed.

<!-- ## Run these commands

```bash
git status

git diff --staged

``` -->

# Output

1. Show summary of the changes currently staged
2. Propose commit message
3. Wait for confirmation before committing