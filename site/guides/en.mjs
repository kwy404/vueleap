// English text of the four guides. Every language has a file of the same
// shape (site/guides/<lang>.mjs); scripts/check-i18n.mjs compares them: same
// guides, same sections, same code and the same links.
//
// `c` brings the parts that are not text: code blocks, the side by side
// compare, the package manager tabs, the rule and flag tables.
export default (c) => ({
  migrate: {
    nav: 'Migration guide',
    title: 'Migration guide | vueleap',
    description: 'Upgrade a Vue 2 app in seven steps: measure, switch the tooling, boot on the migration build, apply the safe fixes, fix the rest and remove compat.',
    card: 'The whole upgrade in seven steps, with the migration build.',
    h1: 'Migration guide',
    lede: 'The safest way to upgrade is to measure first, run Vue 3 in compatibility mode, then remove Vue 2 behavior one piece at a time. This guide follows the official <a href="https://v3-migration.vuejs.org/migration-build">migration build</a> process and uses vueleap to know exactly what to change.',
    body: `
<h2>1. Measure what breaks</h2>
<p>Run vueleap at the root of the project. It reads <code>.vue</code>, JavaScript, TypeScript and style files plus <code>package.json</code>, skips <code>node_modules</code>, <code>dist</code> and anything in <code>.gitignore</code>, and groups findings by rule.</p>
${c.install('guide')}
<p>Add <code>--html report.html</code> to also get a shareable report, like <a href="${c.report}">this sample report</a> (in English).</p>
<p>Every finding has a severity: <strong>error</strong> breaks at compile time or runtime, <strong>warning</strong> changes behavior, <strong>info</strong> deserves a review. The summary ends with an effort score to compare projects or track progress.</p>
<h2>2. Upgrade the build tooling</h2>
<p>Vue 3 single file components are compiled by <code>@vue/compiler-sfc</code>, which ships with <code>vue</code>. Remove <code>vue-template-compiler</code>, use <code>vue-loader</code> 17 with webpack or Vue CLI 5, or <code>@vitejs/plugin-vue</code> with Vite. vueleap reports these under <code>vue2-tooling</code>.</p>
<h2>3. Install Vue 3 with the migration build</h2>
${c.code('bash', 'npm install vue@^3.5 @vue/compat@^3.5\nnpm uninstall vue-template-compiler')}
<p>Alias <code>vue</code> to <code>@vue/compat</code> and enable compat mode in the template compiler. vueleap prints this configuration with only the flags your project needs, running everything else in Vue 3 mode (<code>MODE: 3</code>):</p>
${c.code('js', c.viteConfig, 'vite.config.js')}
${c.code('js', c.mainConfig, 'main.js')}
<p>Read <a href="${c.link('vue-compat-build-flags.html')}">Compat flags</a> for what each flag does.</p>
<h2>4. Apply the safe automatic fixes</h2>
<p>Some changes are pure renames. vueleap rewrites them while preserving formatting, and shows a diff first:</p>
${c.code('bash', 'npx vueleap --fix           # preview\nnpx vueleap --fix --write   # apply')}
<p>That covers <code>beforeDestroy</code> and <code>destroyed</code>, custom directive hooks, <code>$scopedSlots</code>, transition class names, keyCode modifiers with a single key name, <code>.sync</code> to <code>v-model:prop</code>, <code>@hook:</code> events and <code>Vue.config.productionTip</code>.</p>
<h2>5. Fix the rest, rule by rule</h2>
<ol>
<li>Replace <code>new Vue()</code> with <code>createApp()</code> and move <code>Vue.use</code>, <code>Vue.component</code>, <code>Vue.directive</code> and <code>Vue.prototype</code> to the app instance.</li>
<li>Turn <a href="https://v3-migration.vuejs.org/breaking-changes/filters">filters</a> into method calls, for example <code>{{ price | currency }}</code> into <code>{{ currency(price) }}</code>, and replace an <a href="https://v3-migration.vuejs.org/breaking-changes/events-api">event bus</a> built on <code>$on</code> and <code>$off</code> with a small emitter, props and emits, or a store.</li>
<li>Update components used with <a href="${c.link('v-model-changes-vue-3.html')}">v-model</a> to <code>modelValue</code> and <code>update:modelValue</code>.</li>
<li>Wrap lazy loaded components, such as <code>() =&gt; import('./Chart.vue')</code> in <code>components</code>, with <a href="https://v3-migration.vuejs.org/breaking-changes/async-components"><code>defineAsyncComponent</code></a>, and replace a plain <code>ref</code> inside <code>v-for</code> with a <a href="https://v3-migration.vuejs.org/breaking-changes/array-refs">function ref</a>.</li>
<li>Rewrite render functions to import <code>h</code> from <code>vue</code>, and replace <code>$listeners</code> and <code>$children</code>.</li>
</ol>
${c.compare('js', c.mainBefore, c.mainAfter, ['main.js', 'main.js'])}
<p>The <a href="${c.link('vue-3-breaking-changes-checklist.html')}">rules reference</a> links every rule to the official guide.</p>
<h2>6. Upgrade the ecosystem</h2>
<p>Move to vue-router 4 and to Vuex 4 or Pinia. Replace Vue 2 only UI libraries with their Vue 3 successors, for example Vuetify 2 with Vuetify 3 and Element UI with Element Plus. vueleap lists them from <code>package.json</code> with the suggested successor.</p>
<h2>7. Turn compat off and keep it off</h2>
<p>Remove each compat flag once vueleap no longer reports the matching rule. When the list is empty, drop the alias and <code>@vue/compat</code>. Then keep the codebase clean in CI:</p>
${c.code('bash', 'npx vueleap --fail-on error')}
<p>Track the whole plan with the <a href="${c.home}#stop-ship">migration checklist</a> on the home page. It remembers what you ticked.</p>
<h2>Notes</h2>
<ul>
<li><strong>You can go one step at a time.</strong> On the migration build each compat flag can be turned off once the matching code is fixed, so the app keeps running the whole way.</li>
<li><strong>The Options API stays.</strong> It is fully supported in Vue 3. Migrate first, then adopt the Composition API where it helps.</li>
<li><strong>Libraries usually take the longest.</strong> The effort score at the end of the report weighs each finding, with fixable ones counting for a tenth.</li>
</ul>`,
  },
  rules: {
    nav: 'Rules',
    title: 'Rules reference | vueleap',
    description: `Every check vueleap runs, ${c.total} in all, with its severity, compat flag, automatic fix and official guide.`,
    card: `All ${c.total} checks, with severity, compat flag and fix.`,
    h1: 'Rules reference',
    lede: 'Every change below can break or silently change a Vue 2 app when it runs on Vue 3. vueleap checks all of them automatically and links each one to the official migration guide.',
    meta: `${c.total} checks, ${c.fixable} with safe automatic fixes. Generated from vueleap ${c.version}.`,
    body: `
<div class="vl-callout"><p class="vl-callout-title">${c.icon('scan')} Faster than reading</p><p>Run <code>npx vueleap</code> in your project to see which of these apply, with file and line numbers.</p></div>
${c.ruleTools}
<h2>How vueleap detects them</h2>
<p>Templates are parsed with <code>@vue/compiler-dom</code> (the Vue 3 compiler parser, which still understands Vue 2 syntax), scripts with <code>@babel/parser</code> (JavaScript, TypeScript, JSX and decorators), styles with a comment aware scanner, and dependencies from <code>package.json</code>. Component options are only checked on objects that really look like components, so a <code>{ destroyed: true }</code> flag is not mistaken for a lifecycle hook.</p>`,
  },
  compat: {
    nav: 'Compat flags',
    title: 'Compat flags | vueleap',
    description: 'How the migration build works, what MODE 2 and MODE 3 mean, and which @vue/compat flags vueleap detects.',
    card: 'How the migration build works and which flags you need.',
    h1: 'Compat flags',
    lede: '<code>@vue/compat</code>, the Vue 3 migration build, is a build of Vue 3 that can emulate Vue 2 behavior feature by feature. Each feature has a flag. Knowing which flags your code needs tells you exactly what is left to migrate.',
    body: `
<h2>Runtime flags and compiler flags</h2>
<p>Runtime flags (such as <code>GLOBAL_MOUNT</code> or <code>INSTANCE_EVENT_EMITTER</code>) are set with <code>configureCompat()</code>, globally or per component with the <code>compatConfig</code> option. Compiler flags (the <code>COMPILER_</code> ones, such as <code>COMPILER_FILTERS</code>) change how templates compile and are set in the build tool.</p>
${c.compare('js', c.modeBefore, c.modeAfter, ['main.js', 'main.js'], ['Opt out (MODE 2)', 'Opt in (MODE 3)'])}
<h2>Get the minimal flags for your project</h2>
<p>vueleap maps every finding to its flag and prints the smallest configuration that keeps your app running, split into runtime and compiler parts:</p>
${c.code('bash', 'npx vueleap --compat')}
<p>As you fix findings, rerun the command: flags disappear from the output, and you can delete them from your config. When nothing is left, remove <code>@vue/compat</code>.</p>
<h2>Flags vueleap detects</h2>
${c.flagTable}
<p>The full list of flags, including ones that cannot be detected statically (such as <code>ATTR_FALSE_VALUE</code>), is in the <a href="https://v3-migration.vuejs.org/migration-build#compat-configuration">official compat configuration reference</a>.</p>
<h2>When to use the migration build</h2>
<p>It pays off for medium and large apps that cannot move in one go: the app runs on Vue 3 while Vue 2 code is still being converted. It is a migration aid, so plan to remove it. Small apps are often quicker to migrate directly.</p>`,
  },
  vmodel: {
    nav: 'v-model',
    title: 'v-model on components | vueleap',
    description: 'On components, v-model now uses the modelValue prop and the update:modelValue event, and .sync becomes v-model with an argument.',
    card: 'modelValue, update:modelValue, arguments and .sync.',
    h1: 'v-model on components',
    lede: 'On custom components, <code>v-model</code> now passes a <code>modelValue</code> prop and listens to <code>update:modelValue</code>. The <code>value</code> prop and <code>input</code> event convention, the <code>model</code> option and the <code>.sync</code> modifier are gone. Native inputs are not affected.',
    meta: 'Official guide: <a href="https://v3-migration.vuejs.org/breaking-changes/v-model">v-model, Vue 3 migration guide</a>',
    body: `
<h2>Components using value and input</h2>
${c.compare('js', c.vmValueBefore, c.vmValueAfter, ['BaseInput.js', 'BaseInput.js'])}
<p>Parents keep writing <code>&lt;base-input v-model="email" /&gt;</code>.</p>
<h2>Components using the model option</h2>
${c.compare('js', c.vmModelBefore, c.vmModelAfter, ['MyCheckbox.js', 'MyCheckbox.js'])}
<h2>.sync becomes v-model with an argument</h2>
${c.compare('vue', c.vmSyncBefore, c.vmSyncAfter, ['Editor.vue', 'Editor.vue'])}
<p>The child keeps emitting <code>update:title</code>, so this rewrite is safe, and <code>npx vueleap --fix</code> applies it for you. Components can now accept several <code>v-model</code> bindings, one per argument.</p>
<h2>How vueleap finds them</h2>
<p>vueleap reports components that declare a <code>value</code> prop and emit <code>input</code>, components with a <code>model</code> option (rule <code>component-v-model</code>, compat flag <code>COMPONENT_V_MODEL</code>) and every <code>.sync</code> modifier (rule <code>sync-modifier</code>, compat flag <code>COMPILER_V_BIND_SYNC</code>), which it can rewrite automatically.</p>`,
  },
})
