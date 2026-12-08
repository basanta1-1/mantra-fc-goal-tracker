"use strict";

/*
 * MANTRA FC Goal Tracker
 * Plain JavaScript, no libraries. Data is kept in localStorage and can be
 * exported/imported as a JSON backup file.
 *
 * Data shape:
 *   { version: 1,
 *     players: [{ id, name, number }],
 *     matches: [{ id, date, opponent, goalsFor, goalsAgainst,
 *                 scorers: [{ playerId, goals, assists }] }] }
 */

const STORAGE_KEY = "mantra-fc-tracker";
const DATA_VERSION = 1;

let state = emptyState();
let editingMatchId = null;
let storageWorks = true;

/* ---------- data ---------- */

function emptyState() {
  return { version: DATA_VERSION, players: [], matches: [] };
}

function newId() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

/** Returns true if saved data was found. */
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return false;
    state = validateData(JSON.parse(raw));
    return true;
  } catch (error) {
    storageWorks = false;
    state = emptyState();
    return true;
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

/** Check imported or stored data and return a clean copy. Throws on bad input. */
function validateData(data) {
  if (!data || !Array.isArray(data.players) || !Array.isArray(data.matches)) {
    throw new Error("This file is not a MANTRA FC backup.");
  }

  const players = data.players.map((p) => {
    if (typeof p.id !== "string" || typeof p.name !== "string" || !p.name.trim()) {
      throw new Error("A player in the file is missing a name or id.");
    }
    const number = Number.isInteger(p.number) ? p.number : null;
    return { id: p.id, name: p.name.trim().slice(0, 30), number };
  });
  const playerIds = new Set(players.map((p) => p.id));

  const isCount = (n) => Number.isInteger(n) && n >= 0 && n < 100;
  const matches = data.matches.map((m) => {
    if (typeof m.id !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(m.date || "")
        || !isCount(m.goalsFor) || !isCount(m.goalsAgainst) || !Array.isArray(m.scorers)) {
      throw new Error("A match in the file has a missing or invalid field.");
    }
    const scorers = m.scorers
      .filter((s) => playerIds.has(s.playerId))
      .map((s) => ({
        playerId: s.playerId,
        goals: isCount(s.goals) ? s.goals : 0,
        assists: isCount(s.assists) ? s.assists : 0,
      }));
    return {
      id: m.id,
      date: m.date,
      opponent: String(m.opponent || "Unknown").trim().slice(0, 40),
      goalsFor: m.goalsFor,
      goalsAgainst: m.goalsAgainst,
      scorers,
    };
  });

  return { version: DATA_VERSION, players, matches };
}

/* ---------- calculations ---------- */

function resultOf(match) {
  if (match.goalsFor > match.goalsAgainst) return "W";
  if (match.goalsFor < match.goalsAgainst) return "L";
  return "D";
}

function sortedMatches() {
  // Newest first; ties keep the order they were added.
  return [...state.matches].sort((a, b) => b.date.localeCompare(a.date));
}

function teamRecord() {
  const record = { played: 0, W: 0, D: 0, L: 0, goalsFor: 0, goalsAgainst: 0 };
  for (const match of state.matches) {
    record.played += 1;
    record[resultOf(match)] += 1;
    record.goalsFor += match.goalsFor;
    record.goalsAgainst += match.goalsAgainst;
  }
  record.lastFive = sortedMatches().slice(0, 5).reverse().map(resultOf);
  return record;
}

function playerTotals() {
  const totals = new Map(
    state.players.map((p) => [p.id, { player: p, goals: 0, assists: 0, matches: 0 }])
  );
  for (const match of state.matches) {
    for (const entry of match.scorers) {
      const row = totals.get(entry.playerId);
      if (!row) continue;
      row.goals += entry.goals;
      row.assists += entry.assists;
      if (entry.goals > 0 || entry.assists > 0) row.matches += 1;
    }
  }
  return [...totals.values()].sort(
    (a, b) => b.goals - a.goals || b.assists - a.assists || a.player.name.localeCompare(b.player.name)
  );
}

function playerById(id) {
  return state.players.find((p) => p.id === id);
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

function formatDate(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric",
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
  showNotice.timer = setTimeout(() => { notice.hidden = true; }, 4000);
}

/* ---------- rendering ---------- */

function renderRecord() {
  const r = teamRecord();
  const diff = r.goalsFor - r.goalsAgainst;

  const stat = (label, value, extra) =>
    el("div", { className: "stat" }, [
      el("div", { className: "stat-label", text: label }),
      el("div", { className: "stat-value", text: String(value) }),
      extra,
    ]);

  const dots = el("div", { className: "form-dots", attrs: { "aria-label": "Last five results" } },
    r.lastFive.map((res) => el("span", { className: `dot ${res}`, text: res })));

  $("record").replaceChildren(
    stat("Played", r.played),
    stat("W – D – L", `${r.W} – ${r.D} – ${r.L}`),
    stat("Goals for", r.goalsFor),
    stat("Goals against", r.goalsAgainst),
    stat("Goal difference", diff > 0 ? `+${diff}` : diff),
    stat("Last 5", r.lastFive.length ? "" : "–", r.lastFive.length ? dots : null),
  );
}

function renderScorers() {
  const rows = playerTotals().filter((row) => row.goals > 0 || row.assists > 0);
  if (!rows.length) {
    $("scorers").replaceChildren(el("p", {
      className: "empty",
      text: "No goals recorded yet. Add players, then add a match.",
    }));
    return;
  }

  const topGoals = rows[0].goals;
  const head = el("tr", {}, ["#", "Player", "Goals", "Assists", "G+A", "Goals / match"].map((label, i) =>
    el("th", { className: i >= 2 ? "num" : "", text: label })));

  const body = rows.map((row, index) => {
    const nameCell = el("td", { text: row.player.name }, [
      row.player.number !== null ? el("span", { className: "shirt", text: `#${row.player.number}` }) : null,
    ]);
    const perMatch = state.matches.length ? (row.goals / state.matches.length).toFixed(2) : "0.00";
    return el("tr", { className: row.goals === topGoals && topGoals > 0 ? "leader" : "" }, [
      el("td", { className: "rank", text: String(index + 1) }),
      nameCell,
      el("td", { className: "num", text: String(row.goals) }),
      el("td", { className: "num", text: String(row.assists) }),
      el("td", { className: "num", text: String(row.goals + row.assists) }),
      el("td", { className: "num", text: perMatch }),
    ]);
  });

  $("scorers").replaceChildren(el("table", {}, [el("thead", {}, [head]), el("tbody", {}, body)]));
}

function renderMatches() {
  const matches = sortedMatches();
  if (!matches.length) {
    $("matches").replaceChildren(el("p", { className: "empty", text: "No matches yet." }));
    return;
  }

  $("matches").replaceChildren(...matches.map((match) => {
    const result = resultOf(match);
    const scorerText = match.scorers
      .filter((s) => s.goals > 0)
      .map((s) => {
        const name = playerById(s.playerId)?.name || "Unknown";
        return s.goals > 1 ? `${name} ×${s.goals}` : name;
      })
      .join(", ");
    const assistText = match.scorers
      .filter((s) => s.assists > 0)
      .map((s) => {
        const name = playerById(s.playerId)?.name || "Unknown";
        return s.assists > 1 ? `${name} ×${s.assists}` : name;
      })
      .join(", ");

    const editButton = el("button", { className: "link-button", text: "Edit", attrs: { type: "button" } });
    editButton.addEventListener("click", () => startEdit(match.id));
    const deleteButton = el("button", { className: "link-button danger", text: "Delete", attrs: { type: "button" } });
    deleteButton.addEventListener("click", () => deleteMatch(match.id));

    return el("article", { className: "match" }, [
      el("div", { className: "match-row" }, [
        el("span", { className: `result ${result}`, text: result, attrs: { title: { W: "Win", D: "Draw", L: "Loss" }[result] } }),
        el("div", { className: "match-main" }, [
          el("div", { className: "match-title", text: `vs ${match.opponent}` }),
          el("div", { className: "match-date", text: formatDate(match.date) }),
        ]),
        el("span", { className: "score", text: `${match.goalsFor} – ${match.goalsAgainst}` }),
      ]),
      scorerText || assistText
        ? el("p", { className: "match-scorers", text:
            [scorerText && `Goals: ${scorerText}`, assistText && `Assists: ${assistText}`].filter(Boolean).join(" · ") })
        : null,
      el("div", { className: "match-actions" }, [editButton, deleteButton]),
    ]);
  }));
}

function renderPlayers() {
  if (!state.players.length) {
    $("players").replaceChildren(el("p", { className: "empty", text: "No players yet." }));
    return;
  }

  const totals = new Map(playerTotals().map((row) => [row.player.id, row]));
  const players = [...state.players].sort((a, b) =>
    (a.number ?? 999) - (b.number ?? 999) || a.name.localeCompare(b.name));

  const head = el("tr", {}, ["No.", "Name", "Goals", "Assists", ""].map((label, i) =>
    el("th", { className: i >= 2 ? "num" : "", text: label })));

  const body = players.map((player) => {
    const row = totals.get(player.id);
    const remove = el("button", { className: "link-button danger", text: "Remove", attrs: { type: "button" } });
    remove.addEventListener("click", () => removePlayer(player.id));
    return el("tr", {}, [
      el("td", { className: "rank", text: player.number !== null ? String(player.number) : "–" }),
      el("td", { text: player.name }),
      el("td", { className: "num", text: String(row.goals) }),
      el("td", { className: "num", text: String(row.assists) }),
      el("td", { className: "num" }, [remove]),
    ]);
  });

  $("players").replaceChildren(el("table", {}, [el("thead", {}, [head]), el("tbody", {}, body)]));
}

function renderAll() {
  renderRecord();
  renderScorers();
  renderMatches();
  renderPlayers();
}

/* ---------- tabs ---------- */

function goTo(name) {
  history.replaceState(null, "", `#${name}`);
  showTab(name);
}

function showTab(name) {
  const valid = ["scorers", "matches", "add", "players"];
  if (!valid.includes(name)) name = "scorers";
  document.querySelectorAll("[data-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.panel !== name;
  });
  document.querySelectorAll("[data-tab]").forEach((tab) => {
    tab.setAttribute("aria-selected", String(tab.dataset.tab === name));
  });
  if (name === "add" && !editingMatchId) prepareNewMatchForm();
}

/* ---------- match form ---------- */

function scorerRow(entry = { playerId: "", goals: 1, assists: 0 }) {
  const select = el("select", { attrs: { name: "player", "aria-label": "Player" } }, [
    el("option", { text: "Choose player", attrs: { value: "" } }),
    ...[...state.players]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((p) => el("option", { text: p.number !== null ? `${p.name} (#${p.number})` : p.name, attrs: { value: p.id } })),
  ]);
  select.value = entry.playerId;

  const goals = el("input", { attrs: { type: "number", name: "goals", min: "0", max: "99", value: String(entry.goals) } });
  const assists = el("input", { attrs: { type: "number", name: "assists", min: "0", max: "99", value: String(entry.assists) } });
  const remove = el("button", { className: "remove-row", text: "×", attrs: { type: "button", "aria-label": "Remove row" } });

  const row = el("div", { className: "scorer-row" }, [
    el("label", { text: "Player" }, [select]),
    el("label", { text: "Goals" }, [goals]),
    el("label", { text: "Assists" }, [assists]),
    remove,
  ]);
  remove.addEventListener("click", () => { row.remove(); updateScorerHint(); });
  return row;
}

function readScorerRows() {
  return [...document.querySelectorAll(".scorer-row")].map((row) => ({
    playerId: row.querySelector("[name=player]").value,
    goals: Number(row.querySelector("[name=goals]").value),
    assists: Number(row.querySelector("[name=assists]").value),
  }));
}

function updateScorerHint() {
  const hint = $("scorer-hint");
  const goalsFor = Number($("match-form").goalsFor.value) || 0;
  const assigned = readScorerRows().reduce((sum, row) => sum + (Number.isInteger(row.goals) ? row.goals : 0), 0);
  hint.classList.remove("warn");

  if (!state.players.length) {
    hint.textContent = "Add players in the Players tab first.";
  } else if (assigned > goalsFor) {
    hint.textContent = `Players have ${assigned} goals but the team scored ${goalsFor}.`;
    hint.classList.add("warn");
  } else if (assigned < goalsFor) {
    const left = goalsFor - assigned;
    hint.textContent = `${left} goal${left === 1 ? "" : "s"} not assigned to a player (fine for own goals).`;
  } else {
    hint.textContent = goalsFor ? "All goals assigned." : "";
  }
}

function prepareNewMatchForm() {
  const form = $("match-form");
  form.reset();
  form.date.value = todayIso();
  $("scorer-rows").replaceChildren();
  $("form-title").textContent = "Add match";
  $("submit-match").textContent = "Save match";
  $("cancel-edit").hidden = true;
  $("form-error").hidden = true;
  updateScorerHint();
}

function startEdit(matchId) {
  const match = state.matches.find((m) => m.id === matchId);
  if (!match) return;
  editingMatchId = matchId;
  goTo("add");

  const form = $("match-form");
  form.date.value = match.date;
  form.opponent.value = match.opponent;
  form.goalsFor.value = match.goalsFor;
  form.goalsAgainst.value = match.goalsAgainst;
  $("scorer-rows").replaceChildren(...match.scorers.map((entry) => scorerRow(entry)));
  $("form-title").textContent = `Edit match vs ${match.opponent}`;
  $("submit-match").textContent = "Save changes";
  $("cancel-edit").hidden = false;
  $("form-error").hidden = true;
  updateScorerHint();
}

function stopEditing() {
  editingMatchId = null;
  prepareNewMatchForm();
}

function submitMatch(event) {
  event.preventDefault();
  const form = event.target;
  const errorBox = $("form-error");
  const isCount = (n) => Number.isInteger(n) && n >= 0 && n < 100;

  const match = {
    id: editingMatchId || newId(),
    date: form.date.value,
    opponent: form.opponent.value.trim(),
    goalsFor: Number(form.goalsFor.value),
    goalsAgainst: Number(form.goalsAgainst.value),
    scorers: readScorerRows(),
  };

  let error = "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(match.date)) error = "Pick a date.";
  else if (!match.opponent) error = "Enter the opponent's name.";
  else if (!isCount(match.goalsFor) || !isCount(match.goalsAgainst)) error = "Scores must be whole numbers from 0 to 99.";
  else if (match.scorers.some((s) => !s.playerId)) error = "Choose a player in every row, or remove the empty row.";
  else if (match.scorers.some((s) => !isCount(s.goals) || !isCount(s.assists))) error = "Goals and assists must be whole numbers.";
  else if (new Set(match.scorers.map((s) => s.playerId)).size !== match.scorers.length) error = "Each player can only appear once per match.";
  else if (match.scorers.reduce((sum, s) => sum + s.goals, 0) > match.goalsFor) error = "Players have more goals than the team scored.";
  else if (match.scorers.reduce((sum, s) => sum + s.assists, 0) > match.goalsFor) error = "There are more assists than goals.";

  if (error) {
    errorBox.textContent = error;
    errorBox.hidden = false;
    return;
  }

  match.scorers = match.scorers.filter((s) => s.goals > 0 || s.assists > 0);
  const existing = state.matches.findIndex((m) => m.id === match.id);
  if (existing >= 0) state.matches[existing] = match;
  else state.matches.push(match);

  const wasEditing = Boolean(editingMatchId);
  saveState();
  stopEditing();
  renderAll();
  goTo("matches");
  showNotice(wasEditing ? "Match updated." : `Saved: MANTRA FC ${match.goalsFor} – ${match.goalsAgainst} ${match.opponent}`);
}

function deleteMatch(matchId) {
  const match = state.matches.find((m) => m.id === matchId);
  if (!match) return;
  if (!confirm(`Delete the match vs ${match.opponent} on ${formatDate(match.date)}?`)) return;
  state.matches = state.matches.filter((m) => m.id !== matchId);
  if (editingMatchId === matchId) stopEditing();
  saveState();
  renderAll();
  showNotice("Match deleted.");
}

/* ---------- players ---------- */

function addPlayer(event) {
  event.preventDefault();
  const form = event.target;
  const errorBox = $("player-error");
  const name = form.name.value.trim();
  const numberText = form.number.value.trim();
  const number = numberText === "" ? null : Number(numberText);

  let error = "";
  if (!name) error = "Enter a name.";
  else if (state.players.some((p) => p.name.toLowerCase() === name.toLowerCase())) error = `${name} is already on the team.`;
  else if (number !== null && (!Number.isInteger(number) || number < 0 || number > 99)) error = "Shirt number must be 0–99.";
  else if (number !== null && state.players.some((p) => p.number === number)) error = `Number ${number} is already taken.`;

  if (error) {
    errorBox.textContent = error;
    errorBox.hidden = false;
    return;
  }

  errorBox.hidden = true;
  state.players.push({ id: newId(), name, number });
  saveState();
  form.reset();
  form.name.focus();
  renderAll();
}

function removePlayer(playerId) {
  const player = playerById(playerId);
  if (!player) return;
  const used = state.matches.filter((m) => m.scorers.some((s) => s.playerId === playerId)).length;
  const message = used
    ? `Remove ${player.name}? Their goals and assists in ${used} match${used === 1 ? "" : "es"} will be removed too. Team scores stay the same.`
    : `Remove ${player.name}?`;
  if (!confirm(message)) return;

  state.players = state.players.filter((p) => p.id !== playerId);
  for (const match of state.matches) {
    match.scorers = match.scorers.filter((s) => s.playerId !== playerId);
  }
  saveState();
  renderAll();
}

/* ---------- backup / sample data ---------- */

function exportBackup() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const link = el("a", { attrs: { href: URL.createObjectURL(blob), download: `mantra-fc-${todayIso()}.json` } });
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
      showNotice(`Imported ${data.players.length} players and ${data.matches.length} matches.`);
    } catch (error) {
      showNotice(`Could not import: ${error.message}`);
    }
  };
  reader.readAsText(file);
}

function loadSample() {
  if ((state.players.length || state.matches.length)
      && !confirm("Replace the current data with the sample season?")) return;

  const names = [["Aarav", 7], ["Bikash", 10], ["Dipesh", 1], ["Kiran", 4],
                 ["Nabin", 9], ["Prakash", 5], ["Roshan", 11], ["Suman", 8]];
  const players = names.map(([name, number]) => ({ id: newId(), name, number }));
  const id = (name) => players.find((p) => p.name === name).id;
  const s = (name, goals, assists = 0) => ({ playerId: id(name), goals, assists });

  const matches = [
    ["2026-09-06", "Ikebukuro Lions", 5, 3, [s("Nabin", 2, 1), s("Bikash", 2), s("Roshan", 1, 2)]],
    ["2026-09-20", "Shinjuku United", 2, 2, [s("Bikash", 1), s("Suman", 1, 1)]],
    ["2026-10-04", "Akabane FC", 6, 1, [s("Nabin", 3), s("Roshan", 1, 2), s("Aarav", 2, 1), s("Bikash", 0, 2)]],
    ["2026-10-18", "Itabashi Stars", 1, 3, [s("Bikash", 1), s("Kiran", 0, 1)]],
    ["2026-11-01", "Nerima Athletic", 4, 4, [s("Nabin", 1, 1), s("Suman", 2), s("Prakash", 1)]],
    ["2026-11-15", "Oji Rovers", 3, 1, [s("Bikash", 2, 1), s("Nabin", 1)]],
    ["2026-11-29", "Toshima Futsal Club", 7, 2, [s("Nabin", 3, 1), s("Roshan", 2, 1), s("Aarav", 1, 2), s("Suman", 1, 1)]],
    ["2026-12-06", "Ikebukuro Lions", 3, 4, [s("Bikash", 1, 1), s("Roshan", 1), s("Kiran", 1)]],
  ].map(([date, opponent, goalsFor, goalsAgainst, scorers]) =>
    ({ id: newId(), date, opponent, goalsFor, goalsAgainst, scorers }));

  state = { version: DATA_VERSION, players, matches };
  stopEditing();
  saveState();
  renderAll();
  showNotice("Loaded a sample season. Player names and results are made up.");
}

function resetAll() {
  if (!confirm("Delete all players and matches from this browser? Export a backup first if you want to keep them.")) return;
  state = emptyState();
  stopEditing();
  saveState();
  renderAll();
  showNotice("All data deleted.");
}

/* ---------- start ---------- */

document.addEventListener("DOMContentLoaded", () => {
  const hasSavedData = loadState();

  document.querySelectorAll("[data-tab]").forEach((tab) => {
    tab.addEventListener("click", () => goTo(tab.dataset.tab));
  });
  window.addEventListener("hashchange", () => showTab(location.hash.slice(1)));

  $("match-form").addEventListener("submit", submitMatch);
  $("match-form").addEventListener("input", updateScorerHint);
  $("add-scorer").addEventListener("click", () => {
    $("scorer-rows").append(scorerRow());
    updateScorerHint();
  });
  $("cancel-edit").addEventListener("click", () => {
    stopEditing();
    goTo("matches");
  });

  $("player-form").addEventListener("submit", addPlayer);
  $("export").addEventListener("click", exportBackup);
  $("import").addEventListener("change", importBackup);
  $("load-sample").addEventListener("click", loadSample);
  $("reset").addEventListener("click", resetAll);

  // First visit: show a sample season so the app isn't empty.
  if (!hasSavedData) {
    loadSample();
    showNotice("Showing a sample season. Go to Players → Delete all data to start your own.");
  }

  renderAll();
  showTab(location.hash.slice(1));
  if (!storageWorks) showNotice("This browser is not saving data. Export a backup before closing the page.");
});
