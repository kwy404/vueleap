// Texto em português (Brasil) dos quatro guias. Mesmo formato de site/guides/en.mjs;
// scripts/check-i18n.mjs confere guias, seções, código e links.
export default (c) => ({
  migrate: {
    nav: 'Guia de migração',
    title: 'Guia de migração | vueleap',
    description: 'Atualize um app Vue 2 em sete passos: meça, troque as ferramentas, rode no build de migração, aplique as correções seguras, corrija o resto e remova o compat.',
    card: 'A atualização inteira em sete passos, com o build de migração.',
    h1: 'Guia de migração',
    lede: 'O caminho mais seguro é medir primeiro, rodar o Vue 3 em modo de compatibilidade e depois remover o comportamento do Vue 2 aos poucos. Este guia segue o processo oficial do <a href="https://v3-migration.vuejs.org/migration-build">build de migração</a> e usa o vueleap para saber exatamente o que mudar.',
    body: `
<h2>1. Meça o que quebra</h2>
<p>Rode o vueleap na raiz do projeto. Ele lê arquivos <code>.vue</code>, JavaScript, TypeScript e de estilo, além do <code>package.json</code>, ignora <code>node_modules</code>, <code>dist</code> e tudo o que está no <code>.gitignore</code>, e agrupa os achados por regra.</p>
${c.install('guide')}
<p>Adicione <code>--html report.html</code> para gerar também um relatório compartilhável, como <a href="${c.report}">este relatório de exemplo</a> (em inglês).</p>
<p>Todo achado tem uma gravidade: <strong>error</strong> quebra na compilação ou na execução, <strong>warning</strong> muda o comportamento e <strong>info</strong> merece uma revisão. O resumo termina com uma nota de esforço para comparar projetos ou acompanhar o progresso.</p>
<h2>2. Atualize as ferramentas de build</h2>
<p>Os componentes de arquivo único do Vue 3 são compilados pelo <code>@vue/compiler-sfc</code>, que vem com o <code>vue</code>. Remova o <code>vue-template-compiler</code> e use o <code>vue-loader</code> 17 com webpack ou Vue CLI 5, ou o <code>@vitejs/plugin-vue</code> com Vite. O vueleap reporta isso na regra <code>vue2-tooling</code>.</p>
<h2>3. Instale o Vue 3 com o build de migração</h2>
${c.code('bash', 'npm install vue@^3.5 @vue/compat@^3.5\nnpm uninstall vue-template-compiler')}
<p>Faça um alias de <code>vue</code> para <code>@vue/compat</code> e ative o modo compat no compilador de templates. O vueleap mostra essa configuração só com as flags de que o seu projeto precisa, e todo o resto roda em modo Vue 3 (<code>MODE: 3</code>):</p>
${c.code('js', c.viteConfig, 'vite.config.js')}
${c.code('js', c.mainConfig, 'main.js')}
<p>Leia <a href="${c.link('vue-compat-build-flags.html')}">Flags de compat</a> para saber o que cada flag faz.</p>
<h2>4. Aplique as correções automáticas seguras</h2>
<p>Algumas mudanças são simples trocas de nome. O vueleap as reescreve preservando a formatação e mostra um diff antes:</p>
${c.code('bash', 'npx vueleap --fix           # prévia\nnpx vueleap --fix --write   # aplicar')}
<p>Isso cobre <code>beforeDestroy</code> e <code>destroyed</code>, hooks de diretivas personalizadas, <code>$scopedSlots</code>, nomes de classes de transição, modificadores keyCode com um único nome de tecla, <code>.sync</code> para <code>v-model:prop</code>, eventos <code>@hook:</code> e <code>Vue.config.productionTip</code>.</p>
<h2>5. Corrija o resto, regra por regra</h2>
<ol>
<li>Troque <code>new Vue()</code> por <code>createApp()</code> e mova <code>Vue.use</code>, <code>Vue.component</code>, <code>Vue.directive</code> e <code>Vue.prototype</code> para a instância do app.</li>
<li>Transforme <a href="https://v3-migration.vuejs.org/breaking-changes/filters">filters</a> em chamadas de método, por exemplo <code>{{ price | currency }}</code> em <code>{{ currency(price) }}</code>, e troque um <a href="https://v3-migration.vuejs.org/breaking-changes/events-api">barramento de eventos</a> feito com <code>$on</code> e <code>$off</code> por um emissor pequeno, props e emits, ou um store.</li>
<li>Atualize os componentes usados com <a href="${c.link('v-model-changes-vue-3.html')}">v-model</a> para <code>modelValue</code> e <code>update:modelValue</code>.</li>
<li>Envolva os componentes carregados sob demanda, como <code>() =&gt; import('./Chart.vue')</code> em <code>components</code>, com <a href="https://v3-migration.vuejs.org/breaking-changes/async-components"><code>defineAsyncComponent</code></a>, e troque um <code>ref</code> simples dentro de <code>v-for</code> por uma <a href="https://v3-migration.vuejs.org/breaking-changes/array-refs">function ref</a>.</li>
<li>Reescreva as funções de render para importar <code>h</code> de <code>vue</code> e troque <code>$listeners</code> e <code>$children</code>.</li>
</ol>
${c.compare('js', c.mainBefore, c.mainAfter, ['main.js', 'main.js'])}
<p>A <a href="${c.link('vue-3-breaking-changes-checklist.html')}">referência de regras</a> liga cada regra ao guia oficial.</p>
<h2>6. Atualize o ecossistema</h2>
<p>Migre para o vue-router 4 e para o Vuex 4 ou o Pinia. Troque as bibliotecas de UI só para Vue 2 pelas sucessoras do Vue 3, por exemplo Vuetify 2 por Vuetify 3 e Element UI por Element Plus. O vueleap lista essas bibliotecas a partir do <code>package.json</code> com a sucessora sugerida.</p>
<h2>7. Desligue o compat e mantenha desligado</h2>
<p>Remova cada flag de compat quando o vueleap deixar de reportar a regra correspondente. Quando a lista estiver vazia, apague o alias e o <code>@vue/compat</code>. Depois mantenha o código limpo no CI:</p>
${c.code('bash', 'npx vueleap --fail-on error')}
<p>Acompanhe o plano inteiro com o <a href="${c.home}#stop-ship">checklist de migração</a> da página inicial. Ele lembra o que você marcou.</p>
<h2>Observações</h2>
<ul>
<li><strong>Você pode ir um passo de cada vez.</strong> No build de migração, cada flag de compat pode ser desligada quando o código correspondente estiver corrigido, então o app continua funcionando o tempo todo.</li>
<li><strong>A Options API continua.</strong> Ela é totalmente suportada no Vue 3. Migre primeiro e adote a Composition API onde ela ajudar.</li>
<li><strong>As bibliotecas costumam demorar mais.</strong> A nota de esforço no fim do relatório pesa cada achado, e os corrigíveis contam um décimo.</li>
</ul>`,
  },
  rules: {
    nav: 'Regras',
    title: 'Referência de regras | vueleap',
    description: `Todas as verificações que o vueleap faz, ${c.total} no total, com gravidade, flag de compat, correção automática e guia oficial.`,
    card: `Todas as ${c.total} verificações, com gravidade, flag de compat e correção.`,
    h1: 'Referência de regras',
    lede: 'Cada mudança abaixo pode quebrar ou alterar em silêncio um app Vue 2 quando ele roda no Vue 3. O vueleap verifica todas automaticamente e liga cada uma ao guia oficial de migração.',
    meta: `${c.total} verificações, ${c.fixable} com correções automáticas seguras. Gerado pelo vueleap ${c.version}.`,
    body: `
<div class="vl-callout"><p class="vl-callout-title">${c.icon('scan')} Mais rápido que ler</p><p>Rode <code>npx vueleap</code> no seu projeto para ver quais delas se aplicam, com arquivo e número da linha.</p></div>
${c.ruleTools}
<h2>Como o vueleap detecta</h2>
<p>Os templates são lidos com o <code>@vue/compiler-dom</code> (o parser do compilador do Vue 3, que ainda entende a sintaxe do Vue 2), os scripts com o <code>@babel/parser</code> (JavaScript, TypeScript, JSX e decorators), os estilos com um scanner que entende comentários e as dependências a partir do <code>package.json</code>. As opções de componente só são verificadas em objetos que realmente parecem componentes, então uma flag <code>{ destroyed: true }</code> não é confundida com um hook de ciclo de vida.</p>`,
  },
  compat: {
    nav: 'Flags de compat',
    title: 'Flags de compat | vueleap',
    description: 'Como o build de migração funciona, o que significam MODE 2 e MODE 3 e quais flags do @vue/compat o vueleap detecta.',
    card: 'Como o build de migração funciona e de quais flags você precisa.',
    h1: 'Flags de compat',
    lede: 'O <code>@vue/compat</code>, o build de migração do Vue 3, é uma versão do Vue 3 que consegue emular o comportamento do Vue 2 recurso por recurso. Cada recurso tem uma flag. Saber quais flags o seu código precisa mostra exatamente o que ainda falta migrar.',
    body: `
<h2>Flags de runtime e flags de compilador</h2>
<p>As flags de runtime (como <code>GLOBAL_MOUNT</code> ou <code>INSTANCE_EVENT_EMITTER</code>) são definidas com <code>configureCompat()</code>, globalmente ou por componente com a opção <code>compatConfig</code>. As flags de compilador (as que começam com <code>COMPILER_</code>, como <code>COMPILER_FILTERS</code>) mudam como os templates são compilados e são definidas na ferramenta de build.</p>
${c.compare('js', c.modeBefore, c.modeAfter, ['main.js', 'main.js'], ['Desativar (MODE 2)', 'Ativar (MODE 3)'])}
<h2>Veja as flags mínimas do seu projeto</h2>
<p>O vueleap liga cada achado à sua flag e mostra a menor configuração que mantém o app funcionando, dividida em partes de runtime e de compilador:</p>
${c.code('bash', 'npx vueleap --compat')}
<p>Conforme você corrige os achados, rode o comando de novo: as flags somem da saída e você pode apagá-las da configuração. Quando não sobrar nenhuma, remova o <code>@vue/compat</code>.</p>
<h2>Flags que o vueleap detecta</h2>
${c.flagTable}
<p>A lista completa de flags, incluindo as que não podem ser detectadas de forma estática (como <code>ATTR_FALSE_VALUE</code>), está na <a href="https://v3-migration.vuejs.org/migration-build#compat-configuration">referência oficial de configuração do compat</a>.</p>
<h2>Quando usar o build de migração</h2>
<p>Ele compensa em apps médios e grandes que não conseguem migrar de uma vez: o app roda no Vue 3 enquanto o código Vue 2 ainda está sendo convertido. É uma ajuda para a migração, então planeje removê-lo. Apps pequenos costumam ser mais rápidos de migrar direto.</p>`,
  },
  vmodel: {
    nav: 'v-model',
    title: 'v-model em componentes | vueleap',
    description: 'Em componentes, o v-model agora usa a prop modelValue e o evento update:modelValue, e o .sync vira v-model com argumento.',
    card: 'modelValue, update:modelValue, argumentos e .sync.',
    h1: 'v-model em componentes',
    lede: 'Em componentes personalizados, o <code>v-model</code> agora passa uma prop <code>modelValue</code> e escuta o <code>update:modelValue</code>. A convenção da prop <code>value</code> e do evento <code>input</code>, a opção <code>model</code> e o modificador <code>.sync</code> acabaram. Inputs nativos não são afetados.',
    meta: 'Guia oficial: <a href="https://v3-migration.vuejs.org/breaking-changes/v-model">v-model, guia de migração do Vue 3</a>',
    body: `
<h2>Componentes que usam value e input</h2>
${c.compare('js', c.vmValueBefore, c.vmValueAfter, ['BaseInput.js', 'BaseInput.js'])}
<p>Os pais continuam escrevendo <code>&lt;base-input v-model="email" /&gt;</code>.</p>
<h2>Componentes que usam a opção model</h2>
${c.compare('js', c.vmModelBefore, c.vmModelAfter, ['MyCheckbox.js', 'MyCheckbox.js'])}
<h2>.sync vira v-model com argumento</h2>
${c.compare('vue', c.vmSyncBefore, c.vmSyncAfter, ['Editor.vue', 'Editor.vue'])}
<p>O filho continua emitindo <code>update:title</code>, então essa troca é segura, e o <code>npx vueleap --fix</code> a aplica para você. Os componentes agora podem aceitar vários vínculos <code>v-model</code>, um por argumento.</p>
<h2>Como o vueleap encontra</h2>
<p>O vueleap reporta componentes que declaram uma prop <code>value</code> e emitem <code>input</code>, componentes com a opção <code>model</code> (regra <code>component-v-model</code>, flag de compat <code>COMPONENT_V_MODEL</code>) e todo modificador <code>.sync</code> (regra <code>sync-modifier</code>, flag de compat <code>COMPILER_V_BIND_SYNC</code>), que ele consegue reescrever automaticamente.</p>`,
  },
})
