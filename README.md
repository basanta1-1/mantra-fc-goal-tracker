# MANTRA FC Goal Tracker

[日本語](#日本語) | [English](#english)

**デモ / Live demo:** https://basanta1-1.github.io/mantra-fc-goal-tracker/

---

## 日本語

所属しているフットサルチームのシーズン記録を管理するWebアプリです。試合結果、得点者、アシスト、得点ランキングを記録・表示できます。

デモはサンプルのシーズンデータ（架空）が入った状態で開きます。**Players → Delete all data** で全データを消去して、最初から使えます。

### 主な機能

- **チーム成績**：試合数、勝ち・引き分け・負け、得点・失点、得失点差、直近5試合の結果
- **得点ランキング**：ゴール、アシスト、ゴール＋アシスト、1試合あたりのゴール数で自動並び替え
- **試合履歴**：新しい順に表示。各試合の得点者・アシストを確認でき、編集・削除も可能
- **選手管理**：背番号付きで選手を登録。名前や背番号の重複は登録できません
- **入力チェック**：選手の得点合計がチームの得点を超えないように確認し、同じ試合に同じ選手を二重登録できないようにしています。オウンゴール用に、得点者なしのゴールも入力できます
- **バックアップ**：データはブラウザ（localStorage）に保存され、JSONファイルへの書き出し・読み込みができます
- スマートフォン対応、OSのライト／ダークモードに自動対応

### 使用技術

HTML、CSS、JavaScriptのみ。フレームワーク・ライブラリ・ビルド作業は使っていません。

```
mantra-fc-goal-tracker/
├── index.html   # 画面レイアウトとフォーム
├── style.css    # デザイン、スマホ表示、ダークモード
└── app.js       # データ管理、集計、画面表示、フォーム処理
```

`app.js` は「データ（読み込み・保存・検証）」「集計（チーム成績・選手成績）」「画面表示」「タブ」「試合フォーム」「選手」「バックアップ・サンプルデータ」に分けて書いています。

### ローカルでの実行

`index.html` をブラウザで開くだけです。インストールは不要です。

### 補足

- データは各利用者のブラウザ内に保存されるため、他の人のデータは見えません。別の端末へ移すときはバックアップファイルを使います
- ユーザーが入力した文字は `innerHTML` ではなく必ず `textContent` で表示し、HTMLの埋め込みを防いでいます
- 読み込んだバックアップファイルは、内容を検証してから現在のデータと置き換えます

---

## English

A small web app for keeping track of my futsal team's season: match results, who scored, who assisted, and a top-scorer table.

The demo opens with a made-up sample season so there is something to look at. Use **Players → Delete all data** to start fresh.

### Features

- **Team record**: played, wins/draws/losses, goals for and against, goal difference, and the last five results
- **Top scorers**: goals, assists, goals + assists and goals per match, sorted automatically
- **Match history**: newest first, with scorers and assists for each game; matches can be edited or deleted
- **Players**: add players with shirt numbers; duplicate names and numbers are rejected
- **Input checks**: player goals can't add up to more than the team scored, and the same player can't be entered twice in one match. Unassigned goals are allowed for own goals.
- **Backup**: data is saved in the browser (localStorage) and can be exported to or imported from a JSON file
- Works on phones and follows the system's light/dark mode

### Built with

Plain HTML, CSS and JavaScript. No frameworks, libraries or build step.

```
mantra-fc-goal-tracker/
├── index.html   # page layout and forms
├── style.css    # styling, mobile layout, dark mode
└── app.js       # data, calculations, rendering, form handling
```

`app.js` is split into sections: data (load/save/validate), calculations (team record, player totals), rendering, tabs, the match form, players, and backup/sample data.

### Running it locally

Open `index.html` in a browser. Nothing to install.

### Notes

- Everything is stored in the visitor's own browser, so each person sees their own data. A backup file is the way to move data between devices.
- Text typed by users is always inserted with `textContent`, never `innerHTML`, so names can't inject HTML.
- Imported backup files are validated before they replace the current data.
