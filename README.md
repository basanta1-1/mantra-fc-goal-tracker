# MANTRA FC League Hub

[日本語](#日本語) | [English](#english)

**デモ / Live demo:** https://basanta1-1.github.io/mantra-fc-goal-tracker/

---

## 日本語

所属しているフットサルチームMANTRA FCが参加するリーグを管理するWebアプリです。LaLigaやチャンピオンズリーグの試合ページのように、順位表、試合日程と結果、得点・アシスト・カードのランキングをまとめて表示します。

デモは架空のサンプルリーグ「Nepali in Japan League」（8チーム、全日程終了済み）が入った状態で開きます。**Teams → Delete all data** で全データを消去して、最初から使えます。

### 主な機能

- **Overview**：全試合が終わると優勝チームのバナー（勝ち点、得点王）を表示。次の試合と最新の結果、順位表の上位、MANTRA FCの成績カード（順位、勝ち点、直近5試合、次の試合）、スタッツリーダー
- **Matches**：今後の試合と結果を日付ごとに表示。チームで絞り込み、試合の追加・編集・削除、予定の試合に結果を入力
- **Table**：勝ち点、得失点差、総得点で自動的に並ぶ順位表。直近5試合の結果、上位・下位ゾーンの色分け。チーム名を押すとそのチームの試合一覧へ
- **Stats**：ゴール、アシスト、G+A、イエローカード、レッドカードのランキングと、チーム別の記録（最多得点、最少失点など）
- **Teams**：リーグ名・シーズン・スポンサー、チームの追加（略称・カラー）、選手の登録、強調表示するチームの選択
- **入力チェック**：同じチーム同士の試合、チームの得点を超える選手の得点、アシストの数、1試合に同じ選手の二重登録、カードの枚数を確認します
- **バックアップ**：データはブラウザ（localStorage）に保存され、JSONファイルへの書き出し・読み込みができます。以前のゴールトラッカーのデータは自動でリーグ形式に変換されます
- スマートフォン対応、OSのライト／ダークモードに自動対応

### 使用技術

HTML、CSS、JavaScriptのみ。フレームワーク・ライブラリ・ビルド作業は使っていません。

```
mantra-fc-goal-tracker/
├── index.html   # 画面レイアウトとフォーム
├── style.css    # デザイン、スマホ表示、ダーク／ライトモード
└── app.js       # データ管理、順位計算、画面表示、フォーム処理
```

`app.js` は「データ（読み込み・保存・検証・旧データの変換）」「集計（順位表・選手成績）」「画面表示」「タブ」「試合フォーム」「チーム・選手」「バックアップ・サンプルデータ」に分けて書いています。サンプルリーグは、毎回同じ結果になる乱数を使ってホーム＆アウェイの総当たり日程から作っています。

### ローカルでの実行

`index.html` をブラウザで開くだけです。インストールは不要です。

### 補足

- データは各利用者のブラウザ内に保存されるため、他の人のデータは見えません。別の端末へ移すときはバックアップファイルを使います
- ユーザーが入力した文字は `innerHTML` ではなく必ず `textContent` で表示し、HTMLの埋め込みを防いでいます
- 読み込んだバックアップファイルは、内容を検証してから現在のデータと置き換えます

---

## English

A web app for the league my futsal team, MANTRA FC, plays in. Like the LaLiga or Champions League match pages, it shows the league table, fixtures and results, and leaders for goals, assists and cards in one place.

The demo opens with a made-up, finished sample season: the "Nepali in Japan League" with eight teams. Use **Teams → Delete all data** to start fresh.

### Features

- **Overview**: a champions banner (points and Golden Boot) once every match is played, next fixtures and latest results, the top of the table, a MANTRA FC card (position, points, last five, next match) and stat leaders
- **Matches**: upcoming games and results grouped by date, a team filter, and adding, editing or deleting matches, including entering the result of a scheduled game
- **Table**: sorted automatically by points, goal difference and goals scored, with the last five results and coloured title/relegation zones. Click a team to see its matches
- **Stats**: rankings for goals, assists, G+A, yellow cards and red cards, plus team records (best attack, best defence and more)
- **Teams**: league name, season and sponsor, teams with a short name and colour, player squads, and which team to highlight
- **Input checks**: a team can't play itself, player goals can't add up to more than the team scored, assists can't outnumber goals, a player can't appear twice in one match, and card counts are limited
- **Backup**: data is saved in the browser (localStorage) and can be exported to or imported from a JSON file. Data from the old goal-tracker version is converted to the league format automatically
- Works on phones and follows the system's light/dark mode

### Built with

Plain HTML, CSS and JavaScript. No frameworks, libraries or build step.

```
mantra-fc-goal-tracker/
├── index.html   # page layout and forms
├── style.css    # styling, mobile layout, dark/light mode
└── app.js       # data, standings, rendering, form handling
```

`app.js` is split into sections: data (load/save/validate/convert old data), calculations (standings, player totals), rendering, tabs, the match form, teams and players, and backup/sample data. The sample league is built from a home-and-away round-robin schedule using a seeded random generator, so it looks the same every time.

### Running it locally

Open `index.html` in a browser. Nothing to install.

### Notes

- Everything is stored in the visitor's own browser, so each person sees their own data. A backup file is the way to move data between devices.
- Text typed by users is always inserted with `textContent`, never `innerHTML`, so names can't inject HTML.
- Imported backup files are validated before they replace the current data.
