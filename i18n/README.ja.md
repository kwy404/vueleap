<p align="center">
  <img src="https://cdn.jsdelivr.net/gh/kwy404/vueleap@main/assets/social-preview.png" width="820" alt="チョークで描いたけんけんぱのコートと、マスの間を跳ぶカエルの Hop。文字は Vue 2 を貼る、Vue 3 が届く">
</p>

<h1 align="center">vueleap</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/vueleap"><img src="https://img.shields.io/npm/v/vueleap?color=42b883&label=npm" width="80" alt="npm のバージョン"></a>
  <a href="https://github.com/kwy404/vueleap/actions/workflows/ci.yml"><img src="https://github.com/kwy404/vueleap/actions/workflows/ci.yml/badge.svg" width="96" alt="CI の状態"></a>
  <a href="https://github.com/kwy404/vueleap/blob/main/LICENSE"><img src="https://img.shields.io/npm/l/vueleap?color=42b883" width="78" alt="MIT ライセンス"></a>
</p>

<p align="center">
  <a href="https://kwy404.github.io/vueleap/ja/">サイトとライブデモ</a> &middot;
  <a href="https://kwy404.github.io/vueleap/report-example.html">サンプルレポート(英語)</a> &middot;
  <a href="https://kwy404.github.io/vueleap/ja/vue-3-breaking-changes-checklist.html">ルール</a>
</p>

<p align="center">
  <a href="https://github.com/kwy404/vueleap/blob/main/README.md">English</a> &middot;
  <a href="README.pt.md">Português</a> &middot;
  <a href="README.es.md">Español</a> &middot;
  日本語
</p>

vueleap は Vue 2 のプロジェクトを読み取り、Vue 3 で壊れる箇所をファイルごと、行ごとに示します。単純な名前の変更は書き換え、それ以外の検出は公式の移行ガイドにリンクし、残りのコードにまだ必要な `@vue/compat` のフラグを表示します。

```bash
npx vueleap
```

インストールも設定も不要で、マシンの外には何も送信されません。[サイトでコンポーネントを貼り付ける](https://kwy404.github.io/vueleap/ja/#try)と、Vue 3 版がすぐに表示されます。

## 使い方

```bash
npx vueleap                    # 現在のフォルダーのレポート
npx vueleap ./app --html report.html
npx vueleap --fix              # 安全な修正を diff でプレビュー
npx vueleap --fix --write      # 修正を適用
npx vueleap --compat           # @vue/compat の設定だけを表示
npx vueleap --fail-on error    # CI で終了コード 1 にする
```

`npx vueleap --help` で全オプション、`--list-rules` で 43 件のチェックを確認できます。テンプレート、スクリプト、スタイル、`package.json` を対象とし、フィルター、`$listeners`、イベントバス API、`$set`、グローバル API、ライフサイクルとディレクティブのフックの名前変更、`v-model` と `.sync`、keyCode 修飾子、関数型コンポーネント、非同期コンポーネント、`v-for` 内の `ref`、トランジションのクラス、render 関数、Vue 2 専用ライブラリを含みます。

## 安全な修正

`--fix` は、Vue 3 でも意味が変わらない変更だけを書き換えます。対象は `beforeDestroy` と `destroyed` のフック、ディレクティブのフック、`$scopedSlots`、トランジションのクラス、keyCode 修飾子、`.sync`、`@hook:` イベント、`productionTip` です。報告した文字だけを編集するので書式は保たれ、`--write` がなければ何も書き込みません。

## 互換フラグ

[移行ビルド](https://v3-migration.vuejs.org/migration-build)は、機能ごとに 1 つのフラグで Vue 2 スタイルのコードを Vue 3 上で動かします。`npx vueleap --compat` は、コードに必要な最小の設定を表示します。既定は Vue 3 の挙動(`MODE: 3`)で、まだ必要なフラグだけが加わります。検出が減ったらフラグを外し、最後に `@vue/compat` を外してください。

## CI で使う

```yaml
- run: npx vueleap --fail-on error --html vueleap-report.html
```

## コードから使う

```ts
import { analyze, fixSource } from 'vueleap'

const result = await analyze('./my-app')
const { code, remaining } = fixSource(vue2Component, { filename: 'Price.vue' })
```

## ガイド

- [移行ガイド](https://kwy404.github.io/vueleap/ja/migrate-vue-2-to-vue-3.html)
- [ルールリファレンス](https://kwy404.github.io/vueleap/ja/vue-3-breaking-changes-checklist.html)
- [互換フラグ](https://kwy404.github.io/vueleap/ja/vue-compat-build-flags.html)
- [コンポーネントの v-model](https://kwy404.github.io/vueleap/ja/v-model-changes-vue-3.html)

## ライセンス

[MIT](https://github.com/kwy404/vueleap/blob/main/LICENSE)。作者は [Alexandre Kohler](https://github.com/kwy404)([GitHub](https://github.com/kwy404)、[LinkedIn](https://www.linkedin.com/in/alexandre-silva-173687256/))です。サイトは英語、ポルトガル語、スペイン語、日本語で読めます。CSS は [Monsoon](https://kwy404.github.io/monsoon/)、インタラクティブな部分は [Voodoo.js](https://kwy404.github.io/Voodoo.js/)、アイコンは [glyphfox](https://kwy404.github.io/glyphfox/) を使っています。
