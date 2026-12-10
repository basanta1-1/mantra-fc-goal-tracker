# MANTRA FC League Hub

[日本語](#日本語) | [English](#english)

デモ / Demo: https://basanta1-1.github.io/mantra-fc-goal-tracker/

## 日本語

自分が入っているフットサルチーム MANTRA FC のリーグを管理するWebアプリです。最初はゴールを記録するだけのアプリでしたが、LaLigaのサイトみたいに順位表や試合結果、得点ランキングも見られるようにしました。

開くとサンプルのリーグ（Tokyo Nepali Futsal League 2026、架空の8チーム）が入っています。データは `sample-data.js` にあります。Teams → Delete all data で消せます。

### できること

- 試合の追加・編集・削除、結果の入力
- 順位表（勝ち点、得失点差で自動で並びます）
- ゴール、アシスト、カードのランキング
- チームと選手の登録
- データはブラウザ（localStorage）に保存。JSONでバックアップもできます
- スマホ対応、ダークモード対応

### 使ったもの

HTML、CSS、JavaScript（ライブラリなし）

### 動かし方

`index.html` をブラウザで開くだけです。

---

## English

A web app for the league my futsal team MANTRA FC plays in. It started as a simple goal tracker, then I added a league table, fixtures and results, and stat rankings like on the LaLiga site.

It opens with a sample league (Tokyo Nepali Futsal League 2026, 8 made-up teams). The data is in `sample-data.js`. You can clear it with Teams → Delete all data.

### Features

- add, edit and delete matches and enter results
- league table (sorted by points and goal difference)
- rankings for goals, assists and cards
- add teams and players
- data is saved in the browser (localStorage), and you can back it up as JSON
- works on phones, has dark mode

### Built with

HTML, CSS and JavaScript (no libraries)

### How to run

Just open `index.html` in a browser.
