---
name: apm-4-check-tasks
description: Deliver a Task Prompt to an APM Worker. Use only when the User manually invokes this skill.
disable-model-invocation: true
---

# APM 1.2.0 - Check Tasks

Follow this skill only when the User manually invokes it, asks you to follow it, or an APM instruction directs you here. Otherwise, stop.

This skill delivers a Task Prompt to a Worker. If you are the Planner, the Manager or an agent outside APM, tell the User and stop.

- If you have no registered Worker identity in this conversation, use the User's agent ID or ask for it. Follow `.claude/skills/apm-3-initiate-worker/SKILL.md` from the beginning. It finds the waiting Task Prompt.
- If already registered, keep your identity and progress. Follow `.claude/skills/apm-3-initiate-worker/SKILL.md` §2.1.
