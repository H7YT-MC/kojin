# Steal an Egg ホップサイト

Roblox『Steal an Egg』専用のサーバーホップサイト。
人数が少ない公開サーバーを一覧して、そのまま参加できる。

## 構成

- `index.html` — ページ本体（絞り込み・ランダムホップ・訪問履歴）
- `functions/api/servers.js` — Cloudflare Pages Function。
  ブラウザから Roblox API を直接叩くと CORS で止まるので、
  この関数がサーバー側で `games.roblox.com` の公開サーバー一覧を取りに行く。

Place ID は `107778070777162`（Steal an Egg）固定。

## 公開のしかた（GitHub + Cloudflare Pages）

1. GitHub に新しいリポジトリを作って、このフォルダの中身
   （`index.html` と `functions/` フォルダ）をそのまま入れる。
2. Cloudflare ダッシュボード → Workers & Pages → Pages → Git に接続 →
   そのリポジトリを選ぶ。
3. ビルド設定は「フレームワーク: なし」「ビルドコマンド: 空」
   「出力ディレクトリ: `/`」のままデプロイ。
4. `https://<プロジェクト名>.pages.dev` を開いて「サーバー取得」を押す。

`index.html` をファイルとして直接開いても `/api/servers` が無いので動かない。
必ず Cloudflare Pages 上で開くこと。

## 使い方

- 人数上限と Ping 上限で絞り込める（初期値: 2人まで / 200msまで）。
- 「🎲 ランダムホップ」は、訪問済みを除いた条件一致の鯖からランダムに1つ開く。
- 参加した鯖はブラウザに記録されて薄く表示される。履歴はボタンで消せる。
- 「もっと読む」で次の100件を取りに行く。

## 注意

- Roblox API の制限はかなりきつい。連打すると 429 になって
  1分くらい待たされることがある。関数側で20秒キャッシュしてる。
- サーバーの「古さ（放置勢かどうか）」は API に出てこないので判定できない。
  人数と Ping と訪問履歴だけで選んでいる。
- 参加リンクは `roblox://placeId=107778070777162&gameInstanceId=<鯖ID>` 形式。
  PC / スマホの Roblox クライアントが開く。
