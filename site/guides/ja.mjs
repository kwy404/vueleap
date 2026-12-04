// 4 つのガイドの日本語テキスト。site/guides/en.mjs と同じ形式です。
// scripts/check-i18n.mjs がガイド、セクション、コード、リンクを照合します。
export default (c) => ({
  migrate: {
    nav: '移行ガイド',
    title: '移行ガイド | vueleap',
    description: 'Vue 2 アプリを 7 ステップでアップグレード: 計測、ツールの切り替え、移行ビルドでの起動、安全な修正の適用、残りの修正、compat の削除。',
    card: '移行ビルドを使った、アップグレードの全工程を 7 ステップで。',
    h1: '移行ガイド',
    lede: '最も安全な方法は、まず計測し、Vue 3 を互換モードで動かし、Vue 2 の挙動を 1 つずつ取り除くことです。このガイドは公式の<a href="https://v3-migration.vuejs.org/migration-build">移行ビルド</a>の手順に沿い、vueleap で何を変えるべきかを正確に把握します。',
    body: `
<h2>1. 壊れる箇所を計測する</h2>
<p>プロジェクトのルートで vueleap を実行します。<code>.vue</code>、JavaScript、TypeScript、スタイルのファイルと <code>package.json</code> を読み取り、<code>node_modules</code>、<code>dist</code>、<code>.gitignore</code> にあるものは対象外にして、検出結果をルールごとにまとめます。</p>
${c.install('guide')}
<p><code>--html report.html</code> を付けると、<a href="${c.report}">このサンプルレポート</a>(英語)のような共有しやすいレポートも出力されます。</p>
<p>各検出には重大度があります。<strong>error</strong> はコンパイル時または実行時に壊れ、<strong>warning</strong> は挙動が変わり、<strong>info</strong> は確認する価値があります。サマリーの最後には、プロジェクトの比較や進捗の追跡に使える工数スコアが表示されます。</p>
<h2>2. ビルドツールを更新する</h2>
<p>Vue 3 の単一ファイルコンポーネントは、<code>vue</code> に同梱の <code>@vue/compiler-sfc</code> がコンパイルします。<code>vue-template-compiler</code> を外し、webpack や Vue CLI 5 なら <code>vue-loader</code> 17、Vite なら <code>@vitejs/plugin-vue</code> を使います。vueleap はこれを <code>vue2-tooling</code> ルールで報告します。</p>
<h2>3. 移行ビルドで Vue 3 をインストールする</h2>
${c.code('bash', 'npm install vue@^3.5 @vue/compat@^3.5\nnpm uninstall vue-template-compiler')}
<p><code>vue</code> を <code>@vue/compat</code> にエイリアスし、テンプレートコンパイラーで compat モードを有効にします。vueleap は、プロジェクトに必要なフラグだけを含むこの設定を出力し、それ以外はすべて Vue 3 モード(<code>MODE: 3</code>)で動かします。</p>
${c.code('js', c.viteConfig, 'vite.config.js')}
${c.code('js', c.mainConfig, 'main.js')}
<p>各フラグの役割は<a href="${c.link('vue-compat-build-flags.html')}">互換フラグ</a>を読んでください。</p>
<h2>4. 安全な自動修正を適用する</h2>
<p>一部の変更は単純な名前の変更です。vueleap は書式を保ったまま書き換え、事前に diff を表示します。</p>
${c.code('bash', 'npx vueleap --fix           # プレビュー\nnpx vueleap --fix --write   # 適用')}
<p>対象は <code>beforeDestroy</code> と <code>destroyed</code>、カスタムディレクティブのフック、<code>$scopedSlots</code>、トランジションのクラス名、キー名が 1 つの keyCode 修飾子、<code>.sync</code> から <code>v-model:prop</code> へ、<code>@hook:</code> イベント、<code>Vue.config.productionTip</code> です。</p>
<h2>5. 残りをルールごとに修正する</h2>
<ol>
<li><code>new Vue()</code> を <code>createApp()</code> に置き換え、<code>Vue.use</code>、<code>Vue.component</code>、<code>Vue.directive</code>、<code>Vue.prototype</code> をアプリインスタンスに移します。</li>
<li><a href="https://v3-migration.vuejs.org/breaking-changes/filters">フィルター</a>をメソッド呼び出しに変え(例: <code>{{ price | currency }}</code> を <code>{{ currency(price) }}</code> に)、<code>$on</code> と <code>$off</code> で作った<a href="https://v3-migration.vuejs.org/breaking-changes/events-api">イベントバス</a>を、小さなエミッター、props と emits、またはストアに置き換えます。</li>
<li><a href="${c.link('v-model-changes-vue-3.html')}">v-model</a> を使うコンポーネントを <code>modelValue</code> と <code>update:modelValue</code> に更新します。</li>
<li><code>components</code> 内の <code>() =&gt; import('./Chart.vue')</code> のような遅延読み込みコンポーネントを <a href="https://v3-migration.vuejs.org/breaking-changes/async-components"><code>defineAsyncComponent</code></a> で包み、<code>v-for</code> 内の単純な <code>ref</code> を<a href="https://v3-migration.vuejs.org/breaking-changes/array-refs">関数 ref</a> に置き換えます。</li>
<li>render 関数は <code>vue</code> から <code>h</code> をインポートするように書き換え、<code>$listeners</code> と <code>$children</code> を置き換えます。</li>
</ol>
${c.compare('js', c.mainBefore, c.mainAfter, ['main.js', 'main.js'])}
<p><a href="${c.link('vue-3-breaking-changes-checklist.html')}">ルールリファレンス</a>は、各ルールを公式ガイドにリンクしています。</p>
<h2>6. エコシステムを更新する</h2>
<p>vue-router 4 と、Vuex 4 または Pinia に移ります。Vue 2 専用の UI ライブラリは、Vue 3 の後継(例: Vuetify 2 から Vuetify 3、Element UI から Element Plus)に置き換えます。vueleap は <code>package.json</code> からそれらを一覧にし、推奨の後継を示します。</p>
<h2>7. compat をオフにして、オフのままにする</h2>
<p>対応するルールが vueleap に報告されなくなったら、compat フラグを 1 つずつ外します。リストが空になったら、エイリアスと <code>@vue/compat</code> を削除します。その後は CI でコードベースをきれいに保ちます。</p>
${c.code('bash', 'npx vueleap --fail-on error')}
<p>ホームページの<a href="${c.home}#stop-ship">移行チェックリスト</a>で計画全体を追跡できます。チェックした項目は記憶されます。</p>
<h2>メモ</h2>
<ul>
<li><strong>1 ステップずつ進められます。</strong>移行ビルドでは、対応するコードを直したら compat フラグを 1 つずつオフにできるので、アプリは最後まで動き続けます。</li>
<li><strong>Options API は残ります。</strong>Vue 3 で完全にサポートされています。まず移行し、役立つところから Composition API を採用してください。</li>
<li><strong>ライブラリが最も時間を要することが多いです。</strong>レポート末尾の工数スコアは各検出に重みを付けており、自動修正できるものは 10 分の 1 として数えます。</li>
</ul>`,
  },
  rules: {
    nav: 'ルール',
    title: 'ルールリファレンス | vueleap',
    description: `vueleap が実行するすべてのチェック(全 ${c.total} 件)を、重大度、互換フラグ、自動修正、公式ガイドとともに掲載しています。`,
    card: `全 ${c.total} 件のチェックを、重大度、互換フラグ、修正とともに。`,
    h1: 'ルールリファレンス',
    lede: '以下の変更はいずれも、Vue 2 アプリを Vue 3 で動かすと壊れたり、気づかないうちに挙動が変わったりする可能性があります。vueleap はそのすべてを自動でチェックし、各ルールを公式の移行ガイドにリンクします。',
    meta: `${c.total} 件のチェック、うち ${c.fixable} 件は安全な自動修正つき。vueleap ${c.version} から生成。`,
    body: `
<div class="vl-callout"><p class="vl-callout-title">${c.icon('scan')} 読むより速い</p><p>プロジェクトで <code>npx vueleap</code> を実行すると、どれが該当するかをファイルと行番号つきで確認できます。</p></div>
${c.ruleTools}
<h2>vueleap の検出方法</h2>
<p>テンプレートは <code>@vue/compiler-dom</code>(Vue 3 のコンパイラーのパーサーで、Vue 2 の構文も解釈できます)、スクリプトは <code>@babel/parser</code>(JavaScript、TypeScript、JSX、デコレーター)、スタイルはコメントを理解するスキャナー、依存関係は <code>package.json</code> から解析します。コンポーネントオプションは、実際にコンポーネントらしく見えるオブジェクトでのみチェックされるため、<code>{ destroyed: true }</code> というフラグがライフサイクルフックと誤認されることはありません。</p>`,
  },
  compat: {
    nav: '互換フラグ',
    title: '互換フラグ | vueleap',
    description: '移行ビルドの仕組み、MODE 2 と MODE 3 の意味、vueleap が検出する @vue/compat フラグを説明します。',
    card: '移行ビルドの仕組みと、必要なフラグ。',
    h1: '互換フラグ',
    lede: 'Vue 3 の移行ビルドである <code>@vue/compat</code> は、Vue 2 の挙動を機能ごとにエミュレートできる Vue 3 のビルドです。各機能にはフラグがあります。コードに必要なフラグがわかれば、移行が必要な部分が正確にわかります。',
    body: `
<h2>ランタイムフラグとコンパイラーフラグ</h2>
<p>ランタイムフラグ(<code>GLOBAL_MOUNT</code> や <code>INSTANCE_EVENT_EMITTER</code> など)は <code>configureCompat()</code> で、全体に、または <code>compatConfig</code> オプションでコンポーネントごとに設定します。コンパイラーフラグ(<code>COMPILER_FILTERS</code> のような <code>COMPILER_</code> で始まるもの)はテンプレートのコンパイル方法を変え、ビルドツールで設定します。</p>
${c.compare('js', c.modeBefore, c.modeAfter, ['main.js', 'main.js'], ['オプトアウト (MODE 2)', 'オプトイン (MODE 3)'])}
<h2>プロジェクトに必要な最小のフラグを得る</h2>
<p>vueleap はすべての検出を対応するフラグに結び付け、アプリを動かし続ける最小の設定を、ランタイムとコンパイラーに分けて出力します。</p>
${c.code('bash', 'npx vueleap --compat')}
<p>検出を修正するたびにコマンドを再実行すると、出力からフラグが消えていくので、設定からも削除できます。何も残らなくなったら、<code>@vue/compat</code> を外します。</p>
<h2>vueleap が検出するフラグ</h2>
${c.flagTable}
<p>静的には検出できないもの(<code>ATTR_FALSE_VALUE</code> など)を含む全フラグの一覧は、<a href="https://v3-migration.vuejs.org/migration-build#compat-configuration">公式の compat 設定リファレンス</a>にあります。</p>
<h2>移行ビルドを使うべきとき</h2>
<p>一度に移行できない中規模から大規模のアプリで効果があります。Vue 2 のコードを変換している間も、アプリは Vue 3 で動きます。あくまで移行の補助なので、外す計画を立ててください。小さなアプリは直接移行したほうが早いことが多いです。</p>`,
  },
  vmodel: {
    nav: 'v-model',
    title: 'コンポーネントの v-model | vueleap',
    description: 'コンポーネントの v-model は modelValue prop と update:modelValue イベントを使うようになり、.sync は引数つきの v-model になります。',
    card: 'modelValue、update:modelValue、引数、.sync。',
    h1: 'コンポーネントの v-model',
    lede: 'カスタムコンポーネントでは、<code>v-model</code> は <code>modelValue</code> prop を渡し、<code>update:modelValue</code> を受け取るようになりました。<code>value</code> prop と <code>input</code> イベントの慣習、<code>model</code> オプション、<code>.sync</code> 修飾子はなくなりました。ネイティブの input には影響しません。',
    meta: '公式ガイド: <a href="https://v3-migration.vuejs.org/breaking-changes/v-model">v-model、Vue 3 移行ガイド</a>',
    body: `
<h2>value と input を使うコンポーネント</h2>
${c.compare('js', c.vmValueBefore, c.vmValueAfter, ['BaseInput.js', 'BaseInput.js'])}
<p>親は引き続き <code>&lt;base-input v-model="email" /&gt;</code> と書きます。</p>
<h2>model オプションを使うコンポーネント</h2>
${c.compare('js', c.vmModelBefore, c.vmModelAfter, ['MyCheckbox.js', 'MyCheckbox.js'])}
<h2>.sync は引数つきの v-model になる</h2>
${c.compare('vue', c.vmSyncBefore, c.vmSyncAfter, ['Editor.vue', 'Editor.vue'])}
<p>子は引き続き <code>update:title</code> を emit するので、この書き換えは安全で、<code>npx vueleap --fix</code> が自動で適用します。コンポーネントは、引数ごとに 1 つずつ、複数の <code>v-model</code> バインディングを受け付けられるようになりました。</p>
<h2>vueleap の検出方法</h2>
<p>vueleap は、<code>value</code> prop を宣言して <code>input</code> を emit するコンポーネント、<code>model</code> オプションを持つコンポーネント(ルール <code>component-v-model</code>、互換フラグ <code>COMPONENT_V_MODEL</code>)、すべての <code>.sync</code> 修飾子(ルール <code>sync-modifier</code>、互換フラグ <code>COMPILER_V_BIND_SYNC</code>)を報告します。<code>.sync</code> は自動で書き換えられます。</p>`,
  },
})
