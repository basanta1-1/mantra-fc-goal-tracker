# MANTRA FC Goal Tracker

A small web app for keeping track of my futsal team's season: match results, who scored, who assisted, and a top-scorer table.

**Live demo:** https://basanta1-1.github.io/mantra-fc-goal-tracker/

The demo opens with a made-up sample season so there is something to look at. Use **Players → Delete all data** to start fresh.

## Features

- **Team record**: played, wins/draws/losses, goals for and against, goal difference, and the last five results
- **Top scorers**: goals, assists, goals + assists and goals per match, sorted automatically
- **Match history**: newest first, with scorers and assists for each game; matches can be edited or deleted
- **Players**: add players with shirt numbers; duplicate names and numbers are rejected
- **Input checks**: player goals can't add up to more than the team scored, and the same player can't be entered twice in one match. Unassigned goals are allowed for own goals.
- **Backup**: data is saved in the browser (localStorage) and can be exported to or imported from a JSON file
- Works on phones and follows the system's light/dark mode

## Built with

Plain HTML, CSS and JavaScript. No frameworks, libraries or build step.

```
mantra-fc-goal-tracker/
├── index.html   # page layout and forms
├── style.css    # styling, mobile layout, dark mode
└── app.js       # data, calculations, rendering, form handling
```

`app.js` is split into sections: data (load/save/validate), calculations (team record, player totals), rendering, tabs, the match form, players, and backup/sample data.

## Running it locally

Open `index.html` in a browser. Nothing to install.

## Notes

- Everything is stored in the visitor's own browser, so each person sees their own data. A backup file is the way to move data between devices.
- Text typed by users is always inserted with `textContent`, never `innerHTML`, so names can't inject HTML.
- Imported backup files are validated before they replace the current data.
