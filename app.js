"use strict";

/*
 * MANTRA FC League Hub
 * Plain JavaScript, no libraries. Data is kept in localStorage and can be
 * exported/imported as a JSON backup file.
 *
 * Data shape (version 2):
 *   { version: 2,
 *     league: { name, season, sponsor },
 *     myTeamId,
 *     teams:   [{ id, name, short, color }],
 *     players: [{ id, name, number, teamId }],
 *     matches: [{ id, date, time, homeId, awayId, status: "played" | "scheduled",
 *                 homeGoals, awayGoals,
 *                 events: [{ playerId, goals, assists, yellow, red }] }] }
 *
 * Version 1 (the old single-team goal tracker) is converted automatically.
 */

const STORAGE_KEY = "mantra-fc-league";
const OLD_STORAGE_KEY = "mantra-fc-tracker";
const DATA_VERSION = 2;
const TEAM_COLORS = ["#d62839", "#f4a261", "#2a9d8f", "#457b9d", "#e9c46a", "#8d5bd6", "#3a86ff", "#6a994e"];

const STAT_TYPES = [
  { key: "goals", label: "Goals" },
  { key: "assists", label: "Assists" },
  { key: "ga", label: "G+A" },
  { key: "yellow", label: "Yellow cards" },
  { key: "red", label: "Red cards" },
];

let state = emptyState();
let editingMatchId = null;
let storageWorks = true;
let teamFilter = "";
let overviewStat = "goals";
let statsStat = "goals";

/* ---------- data ---------- */

function emptyState() {
  return { version: DATA_VERSION, league: { name: "My League", season: "", sponsor: "" }, myTeamId: null, teams: [], players: [], matches: [] };
}

function newId() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

const isCount = (n) => Number.isInteger(n) && n >= 0 && n < 100;

function shortName(name) {
  const words = name.replace(/[^A-Za-z0-9 ]/g, "").split(/\s+/).filter(Boolean);
  const text = words.length > 1 ? words.map((w) => w[0]).join("") : (words[0] || "TM");
  return text.slice(0, 3).toUpperCase();
}

/** Returns "saved", "migrated" or "none". */
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      state = validateData(JSON.parse(raw));
      return "saved";
    }
    const old = localStorage.getItem(OLD_STORAGE_KEY);
    if (old !== null) {
      state = validateData(JSON.parse(old));
      saveState();
      return "migrated";
    }
    return "none";
  } catch (error) {
    storageWorks = false;
    state = emptyState();
    return "saved";
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    storageWorks = false;
    showNotice("This browser is not saving data. Export a backup before closing the page.");
  }
}

/** Turn a version 1 backup (one team + opponent names) into a league. */
function migrateV1(data) {
  const myTeam = { id: newId(), name: "MANTRA FC", short: "MFC", color: TEAM_COLORS[0] };
  const teams = [myTeam];
  const byName = new Map();
  const teamFor = (rawName) => {
    const name = String(rawName || "Unknown").trim().slice(0, 30) || "Unknown";
    const key = name.toLowerCase();
    if (!byName.has(key)) {
      const team = { id: newId(), name, short: shortName(name), color: TEAM_COLORS[teams.length % TEAM_COLORS.length] };
      teams.push(team);
      byName.set(key, team);
    }
    return byName.get(key);
  };

  return {
    version: DATA_VERSION,
    league: { name: "MANTRA FC matches", season: "", sponsor: "" },
    myTeamId: myTeam.id,
    teams,
    players: data.players.map((p) => ({ ...p, teamId: myTeam.id })),
    matches: data.matches.map((m) => ({
      id: m.id,
      date: m.date,
      time: "",
      homeId: myTeam.id,
      awayId: teamFor(m.opponent).id,
      status: "played",
      homeGoals: m.goalsFor,
      awayGoals: m.goalsAgainst,
      events: (m.scorers || []).map((s) => ({ ...s, yellow: 0, red: 0 })),
    })),
  };
}

/** Check imported or stored data and return a clean copy. Throws on bad input. */
function validateData(data) {
  if (data && Array.isArray(data.players) && Array.isArray(data.matches) && !Array.isArray(data.teams)) {
    data = migrateV1(data);
  }
  if (!data || !Array.isArray(data.teams) || !Array.isArray(data.players) || !Array.isArray(data.matches)) {
    throw new Error("This file is not a MANTRA FC backup.");
  }

  const teams = data.teams.map((t, i) => {
    if (typeof t.id !== "string" || typeof t.name !== "string" || !t.name.trim()) {
      throw new Error("A team in the file is missing a name or id.");
    }
    const name = t.name.trim().slice(0, 30);
    const short = typeof t.short === "string" && t.short.trim() ? t.short.trim().slice(0, 3).toUpperCase() : shortName(name);
    const color = /^#[0-9a-f]{6}$/i.test(t.color || "") ? t.color : TEAM_COLORS[i % TEAM_COLORS.length];
    return { id: t.id, name, short, color };
  });
  const teamIds = new Set(teams.map((t) => t.id));

  const players = data.players
    .filter((p) => teamIds.has(p.teamId))
    .map((p) => {
      if (typeof p.id !== "string" || typeof p.name !== "string" || !p.name.trim()) {
        throw new Error("A player in the file is missing a name or id.");
      }
      const number = Number.isInteger(p.number) ? p.number : null;
      return { id: p.id, name: p.name.trim().slice(0, 30), number, teamId: p.teamId };
    });
  const playerIds = new Set(players.map((p) => p.id));

  const matches = data.matches.map((m) => {
    const played = m.status !== "scheduled";
    if (typeof m.id !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(m.date || "")
        || !teamIds.has(m.homeId) || !teamIds.has(m.awayId) || m.homeId === m.awayId
        || (played && (!isCount(m.homeGoals) || !isCount(m.awayGoals)))) {
      throw new Error("A match in the file has a missing or invalid field.");
    }
    const events = (Array.isArray(m.events) ? m.events : [])
      .filter((e) => playerIds.has(e.playerId))
      .map((e) => ({
        playerId: e.playerId,
        goals: played && isCount(e.goals) ? e.goals : 0,
        assists: played && isCount(e.assists) ? e.assists : 0,
        yellow: played && isCount(e.yellow) ? Math.min(e.yellow, 2) : 0,
        red: played && isCount(e.red) ? Math.min(e.red, 1) : 0,
      }))
      .filter((e) => e.goals || e.assists || e.yellow || e.red);
    return {
      id: m.id,
      date: m.date,
      time: /^([01]\d|2[0-3]):[0-5]\d$/.test(m.time || "") ? m.time : "",
      homeId: m.homeId,
      awayId: m.awayId,
      status: played ? "played" : "scheduled",
      homeGoals: played ? m.homeGoals : null,
      awayGoals: played ? m.awayGoals : null,
      events,
    };
  });

  const league = data.league || {};
  return {
    version: DATA_VERSION,
    league: {
      name: String(league.name || "My League").trim().slice(0, 40) || "My League",
      season: String(league.season || "").trim().slice(0, 20),
      sponsor: String(league.sponsor || "").trim().slice(0, 40),
    },
    myTeamId: teamIds.has(data.myTeamId) ? data.myTeamId : (teams[0] ? teams[0].id : null),
    teams,
    players,
    matches,
  };
}

/* ---------- calculations ---------- */

function teamById(id) {
  return state.teams.find((t) => t.id === id);
}

function playerById(id) {
  return state.players.find((p) => p.id === id);
}

const byKickoff = (a, b) => a.date.localeCompare(b.date) || (a.time || "99").localeCompare(b.time || "99");

function playedMatches() {
  return state.matches.filter((m) => m.status === "played").sort(byKickoff);
}

function upcomingMatches() {
  return state.matches.filter((m) => m.status === "scheduled").sort(byKickoff);
}

function resultFor(match, teamId) {
  const own = match.homeId === teamId ? match.homeGoals : match.awayGoals;
  const other = match.homeId === teamId ? match.awayGoals : match.homeGoals;
  if (own > other) return "W";
  if (own < other) return "L";
  return "D";
}

function standings() {
  const rows = new Map(state.teams.map((team) => [team.id, {
    team, played: 0, W: 0, D: 0, L: 0, GF: 0, GA: 0, GD: 0, pts: 0, form: [],
  }]));

  for (const match of playedMatches()) {
    for (const [teamId, gf, ga] of [[match.homeId, match.homeGoals, match.awayGoals], [match.awayId, match.awayGoals, match.homeGoals]]) {
      const row = rows.get(teamId);
      const result = resultFor(match, teamId);
      row.played += 1;
      row[result] += 1;
      row.GF += gf;
      row.GA += ga;
      row.form.push(result);
    }
  }

  return [...rows.values()]
    .map((row) => ({ ...row, GD: row.GF - row.GA, pts: row.W * 3 + row.D, form: row.form.slice(-5) }))
    .sort((a, b) => b.pts - a.pts || b.GD - a.GD || b.GF - a.GF || a.team.name.localeCompare(b.team.name));
}

/** The league winner once every scheduled match has been played. */
function champion() {
  if (!state.teams.length || upcomingMatches().length || !playedMatches().length) return null;
  return standings()[0];
}

function playerStats() {
  const totals = new Map(state.players.map((p) => [p.id, { player: p, goals: 0, assists: 0, ga: 0, yellow: 0, red: 0 }]));
  for (const match of state.matches) {
    for (const event of match.events) {
      const row = totals.get(event.playerId);
      if (!row) continue;
      row.goals += event.goals;
      row.assists += event.assists;
      row.ga += event.goals + event.assists;
      row.yellow += event.yellow;
      row.red += event.red;
    }
  }
  return [...totals.values()];
}

function leaders(key) {
  return playerStats()
    .filter((row) => row[key] > 0)
    .sort((a, b) => b[key] - a[key] || a.player.name.localeCompare(b.player.name));
}

/* ---------- DOM helpers ---------- */

function el(tag, options = {}, children = []) {
  const node = document.createElement(tag);
  if (options.className) node.className = options.className;
  if (options.text !== undefined) node.textContent = options.text;
  if (options.attrs) {
    for (const [key, value] of Object.entries(options.attrs)) node.setAttribute(key, value);
  }
  for (const child of children) if (child) node.append(child);
  return node;
}

function $(id) {
  return document.getElementById(id);
}

function parseIso(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDate(iso, withYear = false) {
  return parseIso(iso).toLocaleDateString("en-US", {
    weekday: "short", month: "short", day: "numeric", ...(withYear ? { year: "numeric" } : {}),
  });
}

function todayIso() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function showNotice(message) {
  const notice = $("notice");
  notice.textContent = message;
  notice.hidden = false;
  clearTimeout(showNotice.timer);
  showNotice.timer = setTimeout(() => { notice.hidden = true; }, 5000);
}

function crest(team, extraClass = "") {
  const node = el("span", { className: `crest ${extraClass}`.trim(), text: team ? team.short : "?", attrs: { "aria-hidden": "true" } });
  if (team) node.style.setProperty("--team", team.color);
  return node;
}

function teamLink(team) {
  const button = el("button", { className: "team-link", text: team.name, attrs: { type: "button" } });
  button.addEventListener("click", () => showTeamMatches(team.id));
  return button;
}

function formDots(form) {
  return el("span", { className: "form-dots" }, form.map((result) =>
    el("span", { className: `dot ${result}`, text: result, attrs: { title: { W: "Win", D: "Draw", L: "Loss" }[result] } })));
}

function emptyMessage(text) {
  return el("p", { className: "empty", text });
}

/* ---------- match cards ---------- */

function teamRedCards(match, teamId) {
  return match.events.reduce((sum, e) => {
    const player = playerById(e.playerId);
    return player && player.teamId === teamId ? sum + e.red : sum;
  }, 0);
}

function fixtureSide(match, side) {
  const teamId = side === "home" ? match.homeId : match.awayId;
  const team = teamById(teamId);
  const goals = side === "home" ? match.homeGoals : match.awayGoals;
  const played = match.status === "played";
  const result = played ? resultFor(match, teamId) : "";
  const reds = played ? teamRedCards(match, teamId) : 0;

  return el("div", { className: `fixture-side ${result === "L" ? "lost" : ""} ${result === "W" ? "won" : ""}` }, [
    crest(team),
    el("span", { className: "fixture-name", text: team.name }, [
      reds ? el("span", { className: "red-card", attrs: { title: `${reds} red card${reds === 1 ? "" : "s"}` } }) : null,
    ]),
    played ? el("span", { className: "fixture-goals", text: String(goals) }) : null,
    played ? el("span", { className: "winner-mark", text: result === "W" ? "◂" : "", attrs: { "aria-hidden": "true" } }) : null,
  ]);
}

function eventSummary(match) {
  const parts = [];
  const list = (key) => match.events
    .filter((e) => e[key] > 0)
    .map((e) => {
      const player = playerById(e.playerId);
      const name = player ? player.name : "Unknown";
      return e[key] > 1 ? `${name} ×${e[key]}` : name;
    })
    .join(", ");
  const goals = list("goals");
  const assists = list("assists");
  const cards = [list("yellow") && `🟨 ${list("yellow")}`, list("red") && `🟥 ${list("red")}`].filter(Boolean).join("  ");
  if (goals) parts.push(`⚽ ${goals}`);
  if (assists) parts.push(`Assists: ${assists}`);
  if (cards) parts.push(cards);
  return parts.join(" · ");
}

function fixture(match, { detailed = false } = {}) {
  const played = match.status === "played";
  const meta = played
    ? [el("span", { className: "ft", text: "FT" }), el("span", { text: formatDate(match.date) })]
    : [el("span", { className: "kickoff-date", text: formatDate(match.date) }), el("span", { className: "kickoff", text: match.time || "TBC" })];

  const isMine = match.homeId === state.myTeamId || match.awayId === state.myTeamId;
  const children = [
    el("div", { className: "fixture-teams" }, [fixtureSide(match, "home"), fixtureSide(match, "away")]),
    el("div", { className: "fixture-meta" }, meta),
  ];

  const card = el("div", { className: `fixture ${isMine ? "mine" : ""} ${played ? "" : "upcoming"}` }, children);
  if (!detailed) return card;

  const summary = played ? eventSummary(match) : "";
  const edit = el("button", { className: "link-button", text: played ? "Edit" : "Enter result", attrs: { type: "button" } });
  edit.addEventListener("click", () => startEdit(match.id));
  const remove = el("button", { className: "link-button danger", text: "Delete", attrs: { type: "button" } });
  remove.addEventListener("click", () => deleteMatch(match.id));

  return el("article", { className: "match-item" }, [
    card,
    summary ? el("p", { className: "match-events", text: summary }) : null,
    el("div", { className: "match-actions" }, [edit, remove]),
  ]);
}

/* ---------- rendering ---------- */

function renderHeader() {
  $("league-name").textContent = state.league.name;
  $("league-season").textContent = [state.league.season, `${state.teams.length} teams`].filter(Boolean).join(" · ");
  $("league-sponsor").textContent = state.league.sponsor ? `Sponsored by ${state.league.sponsor}` : "";
  $("league-sponsor").hidden = !state.league.sponsor;
  document.title = `${state.league.name} · MANTRA FC League Hub`;
}

function renderChampion() {
  const winner = champion();
  const banner = $("champion-banner");
  banner.hidden = !winner;
  if (!winner) return;
  const topScorer = leaders("goals")[0];
  const crestNode = crest(winner.team, "large");
  banner.replaceChildren(
    el("span", { className: "trophy", text: "🏆", attrs: { "aria-hidden": "true" } }),
    crestNode,
    el("div", { className: "champion-text" }, [
      el("p", { className: "champion-label", text: `${state.league.season ? `${state.league.season} ` : ""}Champions` }),
      el("h2", { text: winner.team.name }),
      el("p", { className: "muted small", text: `${winner.pts} pts · ${winner.W}W ${winner.D}D ${winner.L}L · ${winner.GF} goals`
        + (topScorer ? ` · Golden Boot: ${topScorer.player.name} (${topScorer.goals})` : "") }),
    ]),
  );
  banner.style.setProperty("--team", winner.team.color);
}

function renderOverview() {
  renderChampion();
  // Matches: next fixtures first, then the latest results (like a scoreboard).
  const upcoming = upcomingMatches().slice(0, 2);
  const recent = playedMatches().reverse().slice(0, 6 - upcoming.length);
  const shown = [...upcoming, ...recent];
  $("overview-matches").replaceChildren(...(shown.length
    ? shown.map((m) => fixture(m))
    : [emptyMessage("No matches yet. Add teams, then add a match.")]));

  // Table: top five.
  const rows = standings();
  $("overview-table-sub").textContent = state.league.name;
  $("overview-table").replaceChildren(rows.length ? standingsTable(rows.slice(0, 5), { compact: true }) : emptyMessage("No teams yet."));

  renderMyTeamCard(rows);
  renderLeaderTabs("overview-leader-tabs", overviewStat, (key) => { overviewStat = key; renderOverview(); });
  $("overview-leaders").replaceChildren(leaderList(overviewStat, 5));
}

function renderMyTeamCard(rows) {
  const card = $("my-team-card");
  const index = rows.findIndex((row) => row.team.id === state.myTeamId);
  if (index < 0) {
    card.replaceChildren(emptyMessage("Pick a team to highlight in the Teams tab."));
    return;
  }
  const row = rows[index];
  const next = upcomingMatches().find((m) => m.homeId === row.team.id || m.awayId === row.team.id);
  const topScorer = leaders("goals").find((s) => s.player.teamId === row.team.id);

  const stat = (label, value) => el("div", { className: "mini-stat" }, [
    el("span", { className: "mini-value", text: String(value) }),
    el("span", { className: "mini-label", text: label }),
  ]);

  let nextText = champion() ? (index === 0 ? "🏆 League champions" : `Season finished · ${ordinal(index + 1)} place`) : "No upcoming match";
  if (next) {
    const opponent = teamById(next.homeId === row.team.id ? next.awayId : next.homeId);
    nextText = `Next: ${next.homeId === row.team.id ? "vs" : "at"} ${opponent.name} · ${formatDate(next.date)}${next.time ? ` ${next.time}` : ""}`;
  }

  card.replaceChildren(
    el("div", { className: "team-card-head" }, [
      crest(row.team, "large"),
      el("div", {}, [
        el("h2", { text: row.team.name }),
        el("p", { className: "muted small", text: `${ordinal(index + 1)} in the table` }),
      ]),
    ]),
    el("div", { className: "mini-stats" }, [
      stat("Pts", row.pts),
      stat("W-D-L", `${row.W}-${row.D}-${row.L}`),
      stat("GD", row.GD > 0 ? `+${row.GD}` : row.GD),
      stat("Top scorer", topScorer ? `${topScorer.player.name} (${topScorer.goals})` : "–"),
    ]),
    el("div", { className: "team-card-foot" }, [
      row.form.length ? formDots(row.form) : null,
      el("span", { className: "muted small", text: nextText }),
    ]),
  );
}

function ordinal(n) {
  const suffix = n % 100 >= 11 && n % 100 <= 13 ? "th" : { 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th";
  return `${n}${suffix}`;
}

function zoneFor(position, total) {
  if (total < 6) return "";
  if (position <= 2) return "zone-top";
  if (position > total - 2) return "zone-bottom";
  return "";
}

function standingsTable(rows, { compact = false } = {}) {
  const total = state.teams.length;
  const columns = compact
    ? ["#", "Club", "MP", "W", "D", "L", "GD", "Pts"]
    : ["#", "Club", "MP", "W", "D", "L", "GF", "GA", "GD", "Pts", "Last 5"];

  const head = el("tr", {}, columns.map((label, i) => el("th", { className: i >= 2 && label !== "Last 5" ? "num" : "", text: label })));
  const body = rows.map((row, index) => {
    const position = index + 1;
    const cells = [
      el("td", { className: `pos ${zoneFor(position, total)}`, text: String(position) }),
      el("td", { className: "club" }, [crest(row.team), teamLink(row.team)]),
      el("td", { className: "num", text: String(row.played) }),
      el("td", { className: "num", text: String(row.W) }),
      el("td", { className: "num", text: String(row.D) }),
      el("td", { className: "num", text: String(row.L) }),
    ];
    if (!compact) {
      cells.push(el("td", { className: "num", text: String(row.GF) }), el("td", { className: "num", text: String(row.GA) }));
    }
    cells.push(
      el("td", { className: "num", text: row.GD > 0 ? `+${row.GD}` : String(row.GD) }),
      el("td", { className: "num pts", text: String(row.pts) }),
    );
    if (!compact) cells.push(el("td", {}, [formDots(row.form)]));
    return el("tr", { className: row.team.id === state.myTeamId ? "mine" : "" }, cells);
  });

  return el("table", { className: "standings" }, [el("thead", {}, [head]), el("tbody", {}, body)]);
}

function renderTable() {
  const rows = standings();
  $("table-sub").textContent = [state.league.name, state.league.season].filter(Boolean).join(" · ");
  $("full-table").replaceChildren(rows.length ? standingsTable(rows) : emptyMessage("No teams yet. Add them in the Teams tab."));
  $("table-legend").replaceChildren(...(state.teams.length >= 6 ? [
    el("span", { className: "legend-item zone-top", text: champion() ? "Champions / runners-up" : "Title race" }),
    el("span", { className: "legend-item zone-bottom", text: "Relegation" }),
    el("span", { className: "muted small", text: "Win 3 pts · Draw 1 pt · Ties split by goal difference, then goals scored" }),
  ] : []));
}

function renderLeaderTabs(containerId, active, onPick) {
  $(containerId).replaceChildren(...STAT_TYPES.map((type) => {
    const button = el("button", { className: "subtab", text: type.label, attrs: { type: "button", role: "tab", "aria-selected": String(type.key === active) } });
    button.addEventListener("click", () => onPick(type.key));
    return button;
  }));
}

function leaderList(key, limit = Infinity) {
  const rows = leaders(key).slice(0, limit);
  if (!rows.length) return emptyMessage("Nothing recorded yet.");
  const label = STAT_TYPES.find((t) => t.key === key).label;

  let rank = 0;
  let lastValue = null;
  const body = rows.map((row, index) => {
    if (row[key] !== lastValue) { rank = index + 1; lastValue = row[key]; }
    const team = teamById(row.player.teamId);
    return el("tr", { className: row.player.teamId === state.myTeamId ? "mine" : "" }, [
      el("td", { className: "pos", text: String(rank) }),
      el("td", { className: "club" }, [
        crest(team),
        el("span", { className: "player-cell" }, [
          el("span", { className: "player-name", text: row.player.name }),
          el("span", { className: "muted small", text: `${team.name}${row.player.number !== null ? ` · #${row.player.number}` : ""}` }),
        ]),
      ]),
      el("td", { className: "num pts", text: String(row[key]) }),
    ]);
  });

  const head = el("tr", {}, [el("th", { text: "#" }), el("th", { text: "Player" }), el("th", { className: "num", text: label })]);
  return el("table", { className: "leaders" }, [el("thead", {}, [head]), el("tbody", {}, body)]);
}

function renderStats() {
  renderLeaderTabs("stats-tabs", statsStat, (key) => { statsStat = key; renderStats(); });
  $("stats-list").replaceChildren(leaderList(statsStat));

  const rows = standings().filter((row) => row.played > 0);
  if (!rows.length) {
    $("team-stats").replaceChildren(emptyMessage("No results yet."));
    return;
  }
  const best = (label, pick, value) => {
    const row = [...rows].sort(pick)[0];
    return el("div", { className: "team-stat" }, [
      el("span", { className: "muted small", text: label }),
      el("span", { className: "team-stat-team" }, [crest(row.team), el("span", { text: row.team.name })]),
      el("span", { className: "team-stat-value", text: value(row) }),
    ]);
  };
  const cleanSheets = (teamId) => playedMatches().filter((m) =>
    (m.homeId === teamId && m.awayGoals === 0) || (m.awayId === teamId && m.homeGoals === 0)).length;

  $("team-stats").replaceChildren(
    best("Best attack", (a, b) => b.GF - a.GF, (r) => `${r.GF} goals`),
    best("Best defence", (a, b) => a.GA - b.GA, (r) => `${r.GA} conceded`),
    best("Most wins", (a, b) => b.W - a.W, (r) => `${r.W} wins`),
    best("Most clean sheets", (a, b) => cleanSheets(b.team.id) - cleanSheets(a.team.id), (r) => `${cleanSheets(r.team.id)}`),
  );
}

function renderMatches() {
  const select = $("team-filter");
  select.replaceChildren(
    el("option", { text: "All teams", attrs: { value: "" } }),
    ...sortedTeams().map((t) => el("option", { text: t.name, attrs: { value: t.id } })),
  );
  if (teamFilter && !teamById(teamFilter)) teamFilter = "";
  select.value = teamFilter;

  const involves = (m) => !teamFilter || m.homeId === teamFilter || m.awayId === teamFilter;
  const upcoming = upcomingMatches().filter(involves);
  const results = playedMatches().filter(involves).reverse();

  const grouped = (matches) => {
    const groups = [];
    for (const match of matches) {
      const last = groups[groups.length - 1];
      if (last && last.date === match.date) last.matches.push(match);
      else groups.push({ date: match.date, matches: [match] });
    }
    return groups.map((g) => el("div", { className: "date-group" }, [
      el("h4", { className: "date-heading", text: formatDate(g.date, true) }),
      el("div", { className: "fixture-list" }, g.matches.map((m) => fixture(m, { detailed: true }))),
    ]));
  };

  const sections = [];
  if (upcoming.length) sections.push(el("h3", { text: "Upcoming" }), ...grouped(upcoming));
  if (results.length) sections.push(el("h3", { text: "Results" }), ...grouped(results));
  $("match-list").replaceChildren(...(sections.length ? sections : [emptyMessage("No matches yet.")]));
}

function sortedTeams() {
  return [...state.teams].sort((a, b) => a.name.localeCompare(b.name));
}

function renderTeams() {
  const leagueForm = $("league-form");
  leagueForm.name.value = state.league.name;
  leagueForm.season.value = state.league.season;
  leagueForm.sponsor.value = state.league.sponsor;
  fillTeamSelect(leagueForm.myTeamId, state.myTeamId, "No highlight");

  const playerForm = $("player-form");
  fillTeamSelect(playerForm.teamId, playerForm.teamId.value || state.myTeamId);

  if (!state.teams.length) {
    $("squads").replaceChildren(emptyMessage("No teams yet. Add one above or load the sample league."));
    return;
  }

  const stats = new Map(playerStats().map((row) => [row.player.id, row]));
  $("squads").replaceChildren(...sortedTeams().map((team) => {
    const squad = state.players
      .filter((p) => p.teamId === team.id)
      .sort((a, b) => (a.number ?? 999) - (b.number ?? 999) || a.name.localeCompare(b.name));

    const removeTeamButton = el("button", { className: "link-button danger", text: "Remove team", attrs: { type: "button" } });
    removeTeamButton.addEventListener("click", () => removeTeam(team.id));

    const rows = squad.map((player) => {
      const row = stats.get(player.id);
      const remove = el("button", { className: "link-button danger", text: "Remove", attrs: { type: "button", "aria-label": `Remove ${player.name}` } });
      remove.addEventListener("click", () => removePlayer(player.id));
      return el("tr", {}, [
        el("td", { className: "pos", text: player.number !== null ? String(player.number) : "–" }),
        el("td", { text: player.name }),
        el("td", { className: "num", text: String(row.goals) }),
        el("td", { className: "num", text: String(row.assists) }),
        el("td", { className: "num" }, [remove]),
      ]);
    });

    return el("article", { className: `card squad ${team.id === state.myTeamId ? "mine" : ""}` }, [
      el("header", { className: "card-head" }, [
        el("div", { className: "squad-title" }, [crest(team), el("h3", { text: team.name })]),
        removeTeamButton,
      ]),
      squad.length
        ? el("table", { className: "leaders" }, [
            el("thead", {}, [el("tr", {}, ["No.", "Name", "G", "A", ""].map((t, i) => el("th", { className: i >= 2 ? "num" : "", text: t })))]),
            el("tbody", {}, rows),
          ])
        : emptyMessage("No players yet."),
    ]);
  }));
}

function fillTeamSelect(select, value, emptyLabel) {
  const options = sortedTeams().map((t) => el("option", { text: t.name, attrs: { value: t.id } }));
  if (emptyLabel) options.unshift(el("option", { text: emptyLabel, attrs: { value: "" } }));
  select.replaceChildren(...options);
  if (value && teamById(value)) select.value = value;
}

function renderAll() {
  renderHeader();
  renderOverview();
  renderMatches();
  renderTable();
  renderStats();
  renderTeams();
}

/* ---------- tabs ---------- */

const TABS = ["overview", "matches", "table", "stats", "teams", "add"];

function goTo(name) {
  history.replaceState(null, "", `#${name}`);
  showTab(name);
  window.scrollTo({ top: 0 });
}

function showTab(name) {
  if (!TABS.includes(name)) name = "overview";
  document.querySelectorAll("[data-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.panel !== name;
  });
  const highlighted = name === "add" ? "matches" : name;
  document.querySelectorAll("[data-tab]").forEach((tab) => {
    tab.setAttribute("aria-selected", String(tab.dataset.tab === highlighted));
  });
  if (name === "add" && !editingMatchId) prepareNewMatchForm();
}

function showTeamMatches(teamId) {
  teamFilter = teamId;
  renderMatches();
  goTo("matches");
}

/* ---------- match form ---------- */

function eventRow(entry = { playerId: "", goals: 1, assists: 0, yellow: 0, red: 0 }) {
  const select = el("select", { attrs: { name: "player", "aria-label": "Player" } });
  const number = (name, value, max, label) => el("label", { text: label }, [
    el("input", { attrs: { type: "number", name, min: "0", max: String(max), value: String(value) } }),
  ]);
  const remove = el("button", { className: "remove-row", text: "×", attrs: { type: "button", "aria-label": "Remove row" } });

  const row = el("div", { className: "event-row" }, [
    el("label", { text: "Player" }, [select]),
    number("goals", entry.goals, 99, "Goals"),
    number("assists", entry.assists, 99, "Assists"),
    number("yellow", entry.yellow, 2, "🟨"),
    number("red", entry.red, 1, "🟥"),
    remove,
  ]);
  fillPlayerSelect(select, entry.playerId);
  remove.addEventListener("click", () => { row.remove(); updateEventHint(); });
  return row;
}

/** Player options grouped by the two teams in the match. */
function fillPlayerSelect(select, value) {
  const form = $("match-form");
  const groups = [form.homeId.value, form.awayId.value]
    .filter((id, i, all) => id && all.indexOf(id) === i)
    .map((teamId) => el("optgroup", { attrs: { label: teamById(teamId).name } },
      state.players
        .filter((p) => p.teamId === teamId)
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((p) => el("option", { text: p.number !== null ? `${p.name} (#${p.number})` : p.name, attrs: { value: p.id } }))));
  select.replaceChildren(el("option", { text: "Choose player", attrs: { value: "" } }), ...groups);
  select.value = [...select.options].some((o) => o.value === value) ? value : "";
}

function readEventRows() {
  return [...document.querySelectorAll(".event-row")].map((row) => ({
    playerId: row.querySelector("[name=player]").value,
    goals: Number(row.querySelector("[name=goals]").value),
    assists: Number(row.querySelector("[name=assists]").value),
    yellow: Number(row.querySelector("[name=yellow]").value),
    red: Number(row.querySelector("[name=red]").value),
  }));
}

function teamTotals(events, teamId, key) {
  return events.reduce((sum, e) => {
    const player = playerById(e.playerId);
    return player && player.teamId === teamId && Number.isInteger(e[key]) ? sum + e[key] : sum;
  }, 0);
}

function updateMatchForm() {
  const form = $("match-form");
  const home = teamById(form.homeId.value);
  const away = teamById(form.awayId.value);
  $("home-goals-label").textContent = home ? `${home.name} goals` : "Home goals";
  $("away-goals-label").textContent = away ? `${away.name} goals` : "Away goals";

  const scheduled = form.status.value === "scheduled";
  $("score-fields").hidden = scheduled;
  $("events-fieldset").hidden = scheduled;

  document.querySelectorAll(".event-row [name=player]").forEach((select) => fillPlayerSelect(select, select.value));
  updateEventHint();
}

function updateEventHint() {
  const form = $("match-form");
  const hint = $("event-hint");
  hint.classList.remove("warn");
  const events = readEventRows();
  const sides = [[form.homeId.value, Number(form.homeGoals.value) || 0], [form.awayId.value, Number(form.awayGoals.value) || 0]];

  if (!sides.every(([id]) => id)) {
    hint.textContent = "Choose both teams first.";
    return;
  }
  const messages = [];
  for (const [teamId, scored] of sides) {
    const assigned = teamTotals(events, teamId, "goals");
    const name = teamById(teamId).name;
    if (assigned > scored) {
      messages.push(`${name}: players have ${assigned} goals but the team scored ${scored}.`);
      hint.classList.add("warn");
    } else if (scored) {
      messages.push(`${name}: ${assigned} of ${scored} goals assigned.`);
    }
  }
  hint.textContent = messages.length ? `${messages.join(" ")} Unassigned goals are fine for own goals.` : "";
}

function prepareNewMatchForm() {
  const form = $("match-form");
  form.reset();
  fillTeamSelect(form.homeId, state.myTeamId, "Choose team");
  fillTeamSelect(form.awayId, "", "Choose team");
  form.date.value = todayIso();
  $("event-rows").replaceChildren();
  $("form-title").textContent = "Add match";
  $("submit-match").textContent = "Save match";
  $("form-error").hidden = true;
  updateMatchForm();
}

function startEdit(matchId) {
  const match = state.matches.find((m) => m.id === matchId);
  if (!match) return;
  editingMatchId = matchId;
  goTo("add");

  const form = $("match-form");
  fillTeamSelect(form.homeId, match.homeId, "Choose team");
  fillTeamSelect(form.awayId, match.awayId, "Choose team");
  form.date.value = match.date;
  form.time.value = match.time;
  // Opening a scheduled match is usually to enter its result.
  form.status.value = "played";
  form.homeGoals.value = match.homeGoals ?? 0;
  form.awayGoals.value = match.awayGoals ?? 0;
  $("event-rows").replaceChildren(...match.events.map((entry) => eventRow(entry)));
  $("form-title").textContent = `${teamById(match.homeId).name} vs ${teamById(match.awayId).name}`;
  $("submit-match").textContent = "Save changes";
  $("form-error").hidden = true;
  updateMatchForm();
}

function stopEditing() {
  editingMatchId = null;
  prepareNewMatchForm();
}

function validateMatch(match) {
  if (!match.homeId || !match.awayId) return "Choose both teams.";
  if (match.homeId === match.awayId) return "A team can't play itself.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(match.date)) return "Pick a date.";
  if (match.status === "scheduled") return "";

  if (!isCount(match.homeGoals) || !isCount(match.awayGoals)) return "Scores must be whole numbers from 0 to 99.";
  const events = match.events;
  if (events.some((e) => !e.playerId)) return "Choose a player in every row, or remove the empty row.";
  if (events.some((e) => !isCount(e.goals) || !isCount(e.assists) || !isCount(e.yellow) || !isCount(e.red))) {
    return "Goals, assists and cards must be whole numbers.";
  }
  if (events.some((e) => e.yellow > 2 || e.red > 1)) return "A player can get at most 2 yellow cards and 1 red card.";
  if (new Set(events.map((e) => e.playerId)).size !== events.length) return "Each player can only appear once per match.";

  for (const [teamId, scored] of [[match.homeId, match.homeGoals], [match.awayId, match.awayGoals]]) {
    const name = teamById(teamId).name;
    if (teamTotals(events, teamId, "goals") > scored) return `${name}'s players have more goals than the team scored.`;
    if (teamTotals(events, teamId, "assists") > scored) return `${name} has more assists than goals.`;
  }
  return "";
}

function submitMatch(event) {
  event.preventDefault();
  const form = event.target;
  const scheduled = form.status.value === "scheduled";
  const match = {
    id: editingMatchId || newId(),
    date: form.date.value,
    time: form.time.value || "",
    homeId: form.homeId.value,
    awayId: form.awayId.value,
    status: scheduled ? "scheduled" : "played",
    homeGoals: scheduled ? null : Number(form.homeGoals.value),
    awayGoals: scheduled ? null : Number(form.awayGoals.value),
    events: scheduled ? [] : readEventRows(),
  };

  const error = validateMatch(match);
  if (error) {
    $("form-error").textContent = error;
    $("form-error").hidden = false;
    return;
  }

  match.events = match.events.filter((e) => e.goals || e.assists || e.yellow || e.red);
  const existing = state.matches.findIndex((m) => m.id === match.id);
  if (existing >= 0) state.matches[existing] = match;
  else state.matches.push(match);

  const wasEditing = Boolean(editingMatchId);
  saveState();
  stopEditing();
  renderAll();
  goTo("matches");
  const home = teamById(match.homeId).name;
  const away = teamById(match.awayId).name;
  showNotice(scheduled
    ? `Scheduled: ${home} vs ${away} on ${formatDate(match.date)}`
    : `${wasEditing ? "Updated" : "Saved"}: ${home} ${match.homeGoals} – ${match.awayGoals} ${away}`);
}

function deleteMatch(matchId) {
  const match = state.matches.find((m) => m.id === matchId);
  if (!match) return;
  const label = `${teamById(match.homeId).name} vs ${teamById(match.awayId).name} on ${formatDate(match.date, true)}`;
  if (!confirm(`Delete ${label}?`)) return;
  state.matches = state.matches.filter((m) => m.id !== matchId);
  if (editingMatchId === matchId) stopEditing();
  saveState();
  renderAll();
  showNotice("Match deleted.");
}

/* ---------- league, teams, players ---------- */

function saveLeague(event) {
  event.preventDefault();
  const form = event.target;
  state.league.name = form.name.value.trim().slice(0, 40) || "My League";
  state.league.season = form.season.value.trim().slice(0, 20);
  state.league.sponsor = form.sponsor.value.trim().slice(0, 40);
  state.myTeamId = form.myTeamId.value || null;
  saveState();
  renderAll();
  showNotice("League saved.");
}

function addTeam(event) {
  event.preventDefault();
  const form = event.target;
  const errorBox = $("team-error");
  const name = form.name.value.trim();
  const short = (form.short.value.trim() || shortName(name)).slice(0, 3).toUpperCase();

  let error = "";
  if (!name) error = "Enter a team name.";
  else if (state.teams.some((t) => t.name.toLowerCase() === name.toLowerCase())) error = `${name} is already in the league.`;

  if (error) {
    errorBox.textContent = error;
    errorBox.hidden = false;
    return;
  }
  errorBox.hidden = true;
  state.teams.push({ id: newId(), name, short, color: form.color.value });
  if (!state.myTeamId) state.myTeamId = state.teams[0].id;
  saveState();
  form.reset();
  renderAll();
  showNotice(`${name} added.`);
}

function removeTeam(teamId) {
  const team = teamById(teamId);
  if (!team) return;
  const used = state.matches.filter((m) => m.homeId === teamId || m.awayId === teamId).length;
  if (used) {
    alert(`${team.name} is in ${used} match${used === 1 ? "" : "es"}. Delete those matches first.`);
    return;
  }
  if (!confirm(`Remove ${team.name} and its players?`)) return;
  state.teams = state.teams.filter((t) => t.id !== teamId);
  state.players = state.players.filter((p) => p.teamId !== teamId);
  if (state.myTeamId === teamId) state.myTeamId = state.teams[0] ? state.teams[0].id : null;
  saveState();
  renderAll();
}

function addPlayer(event) {
  event.preventDefault();
  const form = event.target;
  const errorBox = $("player-error");
  const name = form.name.value.trim();
  const teamId = form.teamId.value;
  const numberText = form.number.value.trim();
  const number = numberText === "" ? null : Number(numberText);
  const squad = state.players.filter((p) => p.teamId === teamId);

  let error = "";
  if (!teamId) error = "Add a team first.";
  else if (!name) error = "Enter a name.";
  else if (squad.some((p) => p.name.toLowerCase() === name.toLowerCase())) error = `${name} is already in this team.`;
  else if (number !== null && (!Number.isInteger(number) || number < 0 || number > 99)) error = "Shirt number must be 0–99.";
  else if (number !== null && squad.some((p) => p.number === number)) error = `Number ${number} is already taken in this team.`;

  if (error) {
    errorBox.textContent = error;
    errorBox.hidden = false;
    return;
  }
  errorBox.hidden = true;
  state.players.push({ id: newId(), name, number, teamId });
  saveState();
  form.name.value = "";
  form.number.value = "";
  form.name.focus();
  renderAll();
}

function removePlayer(playerId) {
  const player = playerById(playerId);
  if (!player) return;
  const used = state.matches.filter((m) => m.events.some((e) => e.playerId === playerId)).length;
  const message = used
    ? `Remove ${player.name}? Their goals, assists and cards in ${used} match${used === 1 ? "" : "es"} will be removed too. Scores stay the same.`
    : `Remove ${player.name}?`;
  if (!confirm(message)) return;

  state.players = state.players.filter((p) => p.id !== playerId);
  for (const match of state.matches) {
    match.events = match.events.filter((e) => e.playerId !== playerId);
  }
  saveState();
  renderAll();
}

/* ---------- backup / sample data ---------- */

function exportBackup() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const link = el("a", { attrs: { href: URL.createObjectURL(blob), download: `mantra-fc-league-${todayIso()}.json` } });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function importBackup(event) {
  const file = event.target.files[0];
  event.target.value = "";
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = validateData(JSON.parse(reader.result));
      if (state.matches.length && !confirm("Replace the current data with this backup?")) return;
      state = data;
      stopEditing();
      saveState();
      renderAll();
      showNotice(`Imported ${data.teams.length} teams and ${data.matches.length} matches.`);
    } catch (error) {
      showNotice(`Could not import: ${error.message}`);
    }
  };
  reader.readAsText(file);
}

/** Small seeded random generator so the sample league is the same every time. */
function seededRandom(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleLeague() {
  const random = seededRandom(20261210);
  const poisson = (mean) => {
    const limit = Math.exp(-mean);
    let k = 0;
    let p = random();
    while (p > limit && k < 12) { k += 1; p *= random(); }
    return k;
  };
  const pick = (items, weight) => {
    const total = items.reduce((sum, item) => sum + weight(item), 0);
    let roll = random() * total;
    for (const item of items) {
      roll -= weight(item);
      if (roll <= 0) return item;
    }
    return items[items.length - 1];
  };

  // Made-up teams for the demo; names are in the style of Nepali community clubs in Japan.
  const teamData = [
    ["MANTRA FC", "MFC", "#d62839", 1.35, [["Aarav", 7], ["Bikash", 10], ["Dipesh", 1], ["Kiran", 4], ["Nabin", 9], ["Prakash", 5], ["Roshan", 11], ["Suman", 8]]],
    ["Himalayan FC Tokyo", "HFC", "#3a86ff", 1.2, [["Sujan", 9], ["Ramesh", 10], ["Anish", 7], ["Bibek", 4], ["Hari", 1], ["Saroj", 8]]],
    ["Gorkha United", "GKU", "#2a9d8f", 1.1, [["Bishal", 10], ["Rajan", 9], ["Sagar", 11], ["Milan", 5], ["Pawan", 1], ["Rohit", 8]]],
    ["Everest Warriors", "EVW", "#457b9d", 1.0, [["Santosh", 7], ["Manish", 9], ["Ujjwal", 10], ["Dinesh", 3], ["Laxman", 1]]],
    ["Kathmandu Kings", "KTK", "#e9c46a", 0.95, [["Sandesh", 11], ["Nirajan", 9], ["Prabin", 8], ["Ganesh", 6], ["Arjun", 1]]],
    ["Lumbini Stars", "LUM", "#f4a261", 0.9, [["Sushil", 10], ["Kamal", 7], ["Bijay", 9], ["Rabin", 4], ["Mohan", 1]]],
    ["Sagarmatha FC", "SAG", "#8d5bd6", 0.85, [["Ashok", 9], ["Dipak", 10], ["Rupesh", 7], ["Suraj", 5], ["Bimal", 1]]],
    ["Annapurna FC", "ANN", "#6a994e", 0.8, [["Nischal", 10], ["Kushal", 9], ["Binod", 8], ["Umesh", 3], ["Shiva", 1]]],
  ];

  const teams = [];
  const players = [];
  const strength = new Map();
  for (const [name, short, color, power, squad] of teamData) {
    const team = { id: newId(), name, short, color };
    teams.push(team);
    strength.set(team.id, power);
    for (const [playerName, number] of squad) players.push({ id: newId(), name: playerName, number, teamId: team.id });
  }

  // Attackers score most often; goalkeepers (#1) never do.
  const attackWeight = (p) => (p.number === 1 ? 0 : [9, 10, 11].includes(p.number) ? 4 : [7, 8].includes(p.number) ? 2.5 : 1.2);
  const squadOf = (teamId) => players.filter((p) => p.teamId === teamId);

  // Double round robin with the circle method: 14 rounds, every two weeks.
  const ids = teams.map((t) => t.id);
  const firstHalf = [];
  let rotation = ids.slice(1);
  for (let round = 0; round < ids.length - 1; round += 1) {
    const lineup = [ids[0], ...rotation];
    const pairs = [];
    for (let i = 0; i < lineup.length / 2; i += 1) {
      const a = lineup[i];
      const b = lineup[lineup.length - 1 - i];
      pairs.push(round % 2 === 0 ? [a, b] : [b, a]);
    }
    firstHalf.push(pairs);
    rotation = [rotation[rotation.length - 1], ...rotation.slice(0, -1)];
  }
  const rounds = [...firstHalf, ...firstHalf.map((pairs) => pairs.map(([a, b]) => [b, a]))];
  const playedRounds = rounds.length; // the whole season has been played
  const times = ["13:00", "14:30", "16:00", "17:30"];

  const matches = [];
  rounds.forEach((pairs, round) => {
    const date = new Date(Date.UTC(2026, 3, 5) + round * 14 * 86400000).toISOString().slice(0, 10);
    pairs.forEach(([homeId, awayId], slot) => {
      const match = { id: newId(), date, time: times[slot], homeId, awayId, status: "scheduled", homeGoals: null, awayGoals: null, events: [] };
      if (round < playedRounds) {
        match.status = "played";
        match.homeGoals = poisson(2.7 * strength.get(homeId) / strength.get(awayId) + 0.2);
        match.awayGoals = poisson(2.7 * strength.get(awayId) / strength.get(homeId));
        const events = new Map();
        const entry = (player) => {
          if (!events.has(player.id)) events.set(player.id, { playerId: player.id, goals: 0, assists: 0, yellow: 0, red: 0 });
          return events.get(player.id);
        };
        for (const [teamId, goals] of [[homeId, match.homeGoals], [awayId, match.awayGoals]]) {
          const squad = squadOf(teamId);
          for (let g = 0; g < goals; g += 1) {
            if (random() < 0.06) continue; // own goal / unassigned
            const scorer = pick(squad, attackWeight);
            entry(scorer).goals += 1;
            if (random() < 0.65) {
              entry(pick(squad.filter((p) => p !== scorer), (p) => (p.number === 1 ? 0.3 : attackWeight(p) + 1))).assists += 1;
            }
          }
          const yellows = random() < 0.45 ? (random() < 0.3 ? 2 : 1) : 0;
          for (let y = 0; y < yellows; y += 1) {
            const booked = entry(pick(squad, (p) => (p.number === 1 ? 0.3 : 1)));
            if (booked.yellow < 1) booked.yellow += 1;
          }
          if (random() < 0.07) entry(pick(squad, (p) => (p.number === 1 ? 0.2 : 1))).red = 1;
        }
        match.events = [...events.values()];
      }
      matches.push(match);
    });
  });

  return validateData({
    version: DATA_VERSION,
    league: { name: "Nepali in Japan League", season: "2026", sponsor: "Mantra Restaurant" },
    myTeamId: teams[0].id,
    teams,
    players,
    matches,
  });
}

function loadSample() {
  if ((state.teams.length || state.matches.length)
      && !confirm("Replace the current data with the sample league?")) return;
  state = sampleLeague();
  stopEditing();
  saveState();
  renderAll();
  showNotice("Loaded the sample league. Teams, players and results are made up.");
}

function resetAll() {
  if (!confirm("Delete all teams, players and matches from this browser? Export a backup first if you want to keep them.")) return;
  state = emptyState();
  stopEditing();
  saveState();
  renderAll();
  showNotice("All data deleted.");
}

/* ---------- start ---------- */

document.addEventListener("DOMContentLoaded", () => {
  let loaded = loadState();
  // Replace the earlier demo league (Tokyo Futsal League) with the current one.
  if (loaded === "saved" && state.league.name === "Tokyo Futsal League") loaded = "none";

  document.querySelectorAll("[data-tab]").forEach((tab) => {
    tab.addEventListener("click", () => goTo(tab.dataset.tab));
  });
  document.querySelectorAll("[data-go]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.go === "matches") teamFilter = "";
      renderMatches();
      goTo(button.dataset.go);
    });
  });
  window.addEventListener("hashchange", () => showTab(location.hash.slice(1)));

  $("team-filter").addEventListener("change", (event) => {
    teamFilter = event.target.value;
    renderMatches();
  });
  $("new-match").addEventListener("click", () => {
    editingMatchId = null;
    goTo("add");
  });

  const matchForm = $("match-form");
  matchForm.addEventListener("submit", submitMatch);
  matchForm.addEventListener("input", updateEventHint);
  ["homeId", "awayId", "status"].forEach((name) => matchForm[name].addEventListener("change", updateMatchForm));
  $("add-event").addEventListener("click", () => {
    $("event-rows").append(eventRow());
    updateEventHint();
  });
  $("cancel-edit").addEventListener("click", () => {
    stopEditing();
    goTo("matches");
  });

  $("league-form").addEventListener("submit", saveLeague);
  $("team-form").addEventListener("submit", addTeam);
  $("player-form").addEventListener("submit", addPlayer);
  $("export").addEventListener("click", exportBackup);
  $("import").addEventListener("change", importBackup);
  $("load-sample").addEventListener("click", loadSample);
  $("reset").addEventListener("click", resetAll);

  if (loaded === "none") {
    // First visit: show a sample league so the app isn't empty.
    state = sampleLeague();
    saveState();
    showNotice("Showing a sample league. Go to Teams → Delete all data to start your own.");
  } else if (loaded === "migrated") {
    showNotice("Your goal-tracker data was moved into the new league view. Teams → Load sample league shows the demo.");
  }

  renderAll();
  showTab(location.hash.slice(1));
  if (!storageWorks) showNotice("This browser is not saving data. Export a backup before closing the page.");
});
