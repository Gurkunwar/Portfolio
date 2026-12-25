---
title: AsyncFlow
summary: Runs daily standups and polls inside Discord, prompting each person at the right hour in their own timezone, with a live web dashboard for the team.
stack: [Go, PostgreSQL, Redis, React, Redux, Tailwind CSS, JavaScript, HTML/CSS, RESTful APIs, WebSockets, Discord API]
order: 1
year: 2026
repo: https://github.com/Gurkunwar/AsyncFlow
demo: https://www.asyncflow.space
image: ../../assets/asyncflow-dashboard.png
imageAlt: AsyncFlow dashboard with response counts, a seven-day response chart and a bar chart of responses per team
---

## The problem

A daily standup call asks everyone to be free at the same moment. That breaks down as soon as a team spans timezones. AsyncFlow moves the standup into Discord, where the team already talks: each member gets a direct message at the scheduled hour in their own timezone, and the answers land together in one channel.

## How it works

One Go process runs the Discord bot, the REST API and the scheduler. They share the same service layer, so a standup created from a slash command and one created from the dashboard follow the same code.

- **PostgreSQL** stores teams, standups, polls and history, through GORM.
- **Redis** holds the state of a standup while someone is part-way through answering, and drafts of polls that are not published yet.
- **React** draws the dashboard, with Redux Toolkit Query for data and Recharts for charts. Sign-in uses Discord OAuth.

## Prompting people at the right hour

Every minute the scheduler converts the current time into each participant's timezone and compares it with the standup's scheduled time. When they match, and that person has not already answered today, the bot opens a direct message. Loaded timezones are cached for the length of each pass, and an unknown one falls back to UTC, so a bad setting cannot stop the run.

## Conversations that survive a restart

Answering is a conversation of several messages, not one request. Progress is saved in Redis under the user's ID and expires after 24 hours; poll drafts expire after one. A restart does not lose half-written answers, and abandoned ones clean themselves up.

## Keeping the dashboard live

When a report or vote arrives, the server sends a small "something changed" event over a WebSocket and the dashboard fetches the new data through the normal API. Events carry no team data, so permission checks stay in one place. The cost is one extra request per update.

## Trade-offs

- **Checking every minute is simple but not free.** Each pass loads every standup and its participants. That suits small teams; a much larger install would want an indexed "next run" time.
- **Prompts need an exact minute match.** If the process is down during that minute, that day's prompt is missed.
- **One process is easy to deploy.** It also means the bot, API and scheduler scale and restart together.
