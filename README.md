# Zora Time ⏱

A time-tracking app for Jira Cloud, built on Atlassian Forge. Track time directly from any Jira issue — no extra tools needed.

## Features

- **Start / Stop timer** — One-click timer with a description and optional category
- **Manual time logging** — Log time with custom duration via a modal
- **Native Jira work logs** — Time entries are posted to Jira's native Work Log
- **Category tagging** — Organize entries by Development, Meeting, Code Review, and more
- **Edit & delete entries** — Update descriptions, categories, or durations; remove unwanted entries
- **Total rollup** — See total tracked time for the issue at a glance
- **Export** — Copy a plain-text summary to your clipboard
- **Issue glance** — Quick start/stop and timer status from the issue sidebar
- **Persistent per-issue storage** — All data saved via Jira Issue Properties

## Requirements

- [Node.js](https://nodejs.org) (v20+ recommended)
- [Forge CLI](https://developer.atlass.com/platform/forge/set-up-forge/)

## Quick start

```
# Install dependencies
npm install

# Deploy to your environment
forge deploy -e development

# Install on a Jira site
forge install -e development --site <your-site>.atlassian.net --product jira
```

Open any issue in Jira — you'll see **Zora Time** in the issue panel and sidebar glance.

## Project structure

```
├── manifest.yml                 # App configuration & permissions
├── package.json
├── src/
│   ├── frontend/
│   │   ├── index.jsx            # Main issue panel component
│   │   ├── glance.jsx           # Issue glance module
│   │   ├── utils.js             # Shared helpers (formatting, export)
│   │   └── components/
│   │       ├── TimeEntryList.jsx    # Entries table
│   │       ├── ManualTimeModal.jsx  # Manual time log modal
│   │       └── EditEntryModal.jsx   # Edit entry modal
```

## Permissions (scopes)

- `read:jira-work` — Read issue data
- `write:jira-work` — Create work logs
- `read:issue.property:jira` — Read stored time entries
- `write:issue.property:jira` — Save time entries

## Deploying

```
forge deploy -e development   # For testing
forge deploy -e production     # For live use
```

## Built with

- [Atlassian Forge](https://developer.atlassian.com/platform/forge/)
- [Forge UI Kit](https://developer.atlassian.com/platform/forge/ui-kit/)
- [Forge Bridge](https://developer.atlassian.com/platform/forge/apis-reference/bridge/)
