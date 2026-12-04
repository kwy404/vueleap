// Texto en español de las cuatro guías. Mismo formato que site/guides/en.mjs;
// scripts/check-i18n.mjs comprueba guías, secciones, código y enlaces.
export default (c) => ({
  migrate: {
    nav: 'Guía de migración',
    title: 'Guía de migración | vueleap',
    description: 'Actualiza una app Vue 2 en siete pasos: mide, cambia las herramientas, arranca con el build de migración, aplica las correcciones seguras, arregla el resto y quita el compat.',
    card: 'Toda la actualización en siete pasos, con el build de migración.',
    h1: 'Guía de migración',
    lede: 'La forma más segura es medir primero, ejecutar Vue 3 en modo de compatibilidad y luego quitar el comportamiento de Vue 2 pieza a pieza. Esta guía sigue el proceso oficial del <a href="https://v3-migration.vuejs.org/migration-build">build de migración</a> y usa vueleap para saber exactamente qué cambiar.',
    body: `
<h2>1. Mide lo que se rompe</h2>
<p>Ejecuta vueleap en la raíz del proyecto. Lee archivos <code>.vue</code>, JavaScript, TypeScript y de estilos, además de <code>package.json</code>, omite <code>node_modules</code>, <code>dist</code> y todo lo que esté en <code>.gitignore</code>, y agrupa los hallazgos por regla.</p>
${c.install('guide')}
<p>Añade <code>--html report.html</code> para obtener también un informe que se pueda compartir, como <a href="${c.report}">este informe de ejemplo</a> (en inglés).</p>
<p>Cada hallazgo tiene una gravedad: <strong>error</strong> rompe al compilar o al ejecutar, <strong>warning</strong> cambia el comportamiento e <strong>info</strong> merece una revisión. El resumen termina con una puntuación de esfuerzo para comparar proyectos o seguir el progreso.</p>
<h2>2. Actualiza las herramientas de build</h2>
<p>Los componentes de un solo archivo de Vue 3 los compila <code>@vue/compiler-sfc</code>, que viene con <code>vue</code>. Quita <code>vue-template-compiler</code> y usa <code>vue-loader</code> 17 con webpack o Vue CLI 5, o <code>@vitejs/plugin-vue</code> con Vite. vueleap lo reporta en la regla <code>vue2-tooling</code>.</p>
<h2>3. Instala Vue 3 con el build de migración</h2>
${c.code('bash', 'npm install vue@^3.5 @vue/compat@^3.5\nnpm uninstall vue-template-compiler')}
<p>Crea un alias de <code>vue</code> a <code>@vue/compat</code> y activa el modo compat en el compilador de plantillas. vueleap imprime esta configuración solo con las flags que tu proyecto necesita, y todo lo demás se ejecuta en modo Vue 3 (<code>MODE: 3</code>):</p>
${c.code('js', c.viteConfig, 'vite.config.js')}
${c.code('js', c.mainConfig, 'main.js')}
<p>Lee <a href="${c.link('vue-compat-build-flags.html')}">Flags de compat</a> para saber qué hace cada flag.</p>
<h2>4. Aplica las correcciones automáticas seguras</h2>
<p>Algunos cambios son simples renombrados. vueleap los reescribe conservando el formato y muestra antes un diff:</p>
${c.code('bash', 'npx vueleap --fix           # vista previa\nnpx vueleap --fix --write   # aplicar')}
<p>Eso cubre <code>beforeDestroy</code> y <code>destroyed</code>, los hooks de directivas personalizadas, <code>$scopedSlots</code>, los nombres de clases de transición, los modificadores keyCode con un solo nombre de tecla, <code>.sync</code> a <code>v-model:prop</code>, los eventos <code>@hook:</code> y <code>Vue.config.productionTip</code>.</p>
<h2>5. Arregla el resto, regla por regla</h2>
<ol>
<li>Sustituye <code>new Vue()</code> por <code>createApp()</code> y mueve <code>Vue.use</code>, <code>Vue.component</code>, <code>Vue.directive</code> y <code>Vue.prototype</code> a la instancia de la app.</li>
<li>Convierte los <a href="https://v3-migration.vuejs.org/breaking-changes/filters">filters</a> en llamadas a métodos, por ejemplo <code>{{ price | currency }}</code> en <code>{{ currency(price) }}</code>, y sustituye un <a href="https://v3-migration.vuejs.org/breaking-changes/events-api">bus de eventos</a> hecho con <code>$on</code> y <code>$off</code> por un emisor pequeño, props y emits, o un store.</li>
<li>Actualiza los componentes usados con <a href="${c.link('v-model-changes-vue-3.html')}">v-model</a> a <code>modelValue</code> y <code>update:modelValue</code>.</li>
<li>Envuelve los componentes de carga diferida, como <code>() =&gt; import('./Chart.vue')</code> en <code>components</code>, con <a href="https://v3-migration.vuejs.org/breaking-changes/async-components"><code>defineAsyncComponent</code></a>, y sustituye un <code>ref</code> simple dentro de <code>v-for</code> por una <a href="https://v3-migration.vuejs.org/breaking-changes/array-refs">function ref</a>.</li>
<li>Reescribe las funciones render para importar <code>h</code> desde <code>vue</code>, y sustituye <code>$listeners</code> y <code>$children</code>.</li>
</ol>
${c.compare('js', c.mainBefore, c.mainAfter, ['main.js', 'main.js'])}
<p>La <a href="${c.link('vue-3-breaking-changes-checklist.html')}">referencia de reglas</a> enlaza cada regla con la guía oficial.</p>
<h2>6. Actualiza el ecosistema</h2>
<p>Pasa a vue-router 4 y a Vuex 4 o Pinia. Sustituye las librerías de UI solo para Vue 2 por sus sucesoras de Vue 3, por ejemplo Vuetify 2 por Vuetify 3 y Element UI por Element Plus. vueleap las lista a partir de <code>package.json</code> con la sucesora sugerida.</p>
<h2>7. Apaga el compat y mantenlo apagado</h2>
<p>Quita cada flag de compat cuando vueleap deje de reportar la regla correspondiente. Cuando la lista esté vacía, borra el alias y <code>@vue/compat</code>. Después mantén el código limpio en el CI:</p>
${c.code('bash', 'npx vueleap --fail-on error')}
<p>Sigue todo el plan con el <a href="${c.home}#stop-ship">checklist de migración</a> de la página de inicio. Recuerda lo que marcaste.</p>
<h2>Notas</h2>
<ul>
<li><strong>Puedes ir paso a paso.</strong> En el build de migración se puede apagar cada flag de compat cuando se arregla el código correspondiente, así que la app sigue funcionando todo el tiempo.</li>
<li><strong>La Options API se queda.</strong> Está totalmente soportada en Vue 3. Migra primero y adopta la Composition API donde ayude.</li>
<li><strong>Las librerías suelen llevar más tiempo.</strong> La puntuación de esfuerzo al final del informe pondera cada hallazgo, y los corregibles cuentan una décima parte.</li>
</ul>`,
  },
  rules: {
    nav: 'Reglas',
    title: 'Referencia de reglas | vueleap',
    description: `Todas las comprobaciones que ejecuta vueleap, ${c.total} en total, con su gravedad, flag de compat, corrección automática y guía oficial.`,
    card: `Las ${c.total} comprobaciones, con gravedad, flag de compat y corrección.`,
    h1: 'Referencia de reglas',
    lede: 'Cada cambio de abajo puede romper o alterar en silencio una app Vue 2 cuando se ejecuta en Vue 3. vueleap las comprueba todas automáticamente y enlaza cada una con la guía oficial de migración.',
    meta: `${c.total} comprobaciones, ${c.fixable} con correcciones automáticas seguras. Generado por vueleap ${c.version}.`,
    body: `
<div class="vl-callout"><p class="vl-callout-title">${c.icon('scan')} Más rápido que leer</p><p>Ejecuta <code>npx vueleap</code> en tu proyecto para ver cuáles se aplican, con archivo y número de línea.</p></div>
${c.ruleTools}
<h2>Cómo las detecta vueleap</h2>
<p>Las plantillas se analizan con <code>@vue/compiler-dom</code> (el parser del compilador de Vue 3, que aún entiende la sintaxis de Vue 2), los scripts con <code>@babel/parser</code> (JavaScript, TypeScript, JSX y decoradores), los estilos con un escáner que entiende los comentarios y las dependencias desde <code>package.json</code>. Las opciones de componente solo se comprueban en objetos que realmente parecen componentes, así que una marca <code>{ destroyed: true }</code> no se confunde con un hook de ciclo de vida.</p>`,
  },
  compat: {
    nav: 'Flags de compat',
    title: 'Flags de compat | vueleap',
    description: 'Cómo funciona el build de migración, qué significan MODE 2 y MODE 3 y qué flags de @vue/compat detecta vueleap.',
    card: 'Cómo funciona el build de migración y qué flags necesitas.',
    h1: 'Flags de compat',
    lede: '<code>@vue/compat</code>, el build de migración de Vue 3, es una versión de Vue 3 que puede emular el comportamiento de Vue 2 función por función. Cada función tiene una flag. Saber qué flags necesita tu código te dice exactamente qué falta por migrar.',
    body: `
<h2>Flags de runtime y flags de compilador</h2>
<p>Las flags de runtime (como <code>GLOBAL_MOUNT</code> o <code>INSTANCE_EVENT_EMITTER</code>) se establecen con <code>configureCompat()</code>, de forma global o por componente con la opción <code>compatConfig</code>. Las flags de compilador (las que empiezan por <code>COMPILER_</code>, como <code>COMPILER_FILTERS</code>) cambian cómo se compilan las plantillas y se establecen en la herramienta de build.</p>
${c.compare('js', c.modeBefore, c.modeAfter, ['main.js', 'main.js'], ['Desactivar (MODE 2)', 'Activar (MODE 3)'])}
<h2>Obtén las flags mínimas de tu proyecto</h2>
<p>vueleap asigna cada hallazgo a su flag e imprime la configuración más pequeña que mantiene tu app funcionando, dividida en partes de runtime y de compilador:</p>
${c.code('bash', 'npx vueleap --compat')}
<p>A medida que corriges hallazgos, vuelve a ejecutar el comando: las flags desaparecen de la salida y puedes borrarlas de tu configuración. Cuando no quede ninguna, quita <code>@vue/compat</code>.</p>
<h2>Flags que detecta vueleap</h2>
${c.flagTable}
<p>La lista completa de flags, incluidas las que no se pueden detectar de forma estática (como <code>ATTR_FALSE_VALUE</code>), está en la <a href="https://v3-migration.vuejs.org/migration-build#compat-configuration">referencia oficial de configuración del compat</a>.</p>
<h2>Cuándo usar el build de migración</h2>
<p>Compensa en apps medianas y grandes que no pueden migrar de una sola vez: la app se ejecuta en Vue 3 mientras el código Vue 2 aún se convierte. Es una ayuda para la migración, así que planea quitarlo. Las apps pequeñas suelen ser más rápidas de migrar directamente.</p>`,
  },
  vmodel: {
    nav: 'v-model',
    title: 'v-model en componentes | vueleap',
    description: 'En los componentes, v-model ahora usa la prop modelValue y el evento update:modelValue, y .sync pasa a ser v-model con argumento.',
    card: 'modelValue, update:modelValue, argumentos y .sync.',
    h1: 'v-model en componentes',
    lede: 'En los componentes personalizados, <code>v-model</code> ahora pasa una prop <code>modelValue</code> y escucha <code>update:modelValue</code>. La convención de la prop <code>value</code> y el evento <code>input</code>, la opción <code>model</code> y el modificador <code>.sync</code> desaparecen. Los inputs nativos no se ven afectados.',
    meta: 'Guía oficial: <a href="https://v3-migration.vuejs.org/breaking-changes/v-model">v-model, guía de migración de Vue 3</a>',
    body: `
<h2>Componentes que usan value e input</h2>
${c.compare('js', c.vmValueBefore, c.vmValueAfter, ['BaseInput.js', 'BaseInput.js'])}
<p>Los padres siguen escribiendo <code>&lt;base-input v-model="email" /&gt;</code>.</p>
<h2>Componentes que usan la opción model</h2>
${c.compare('js', c.vmModelBefore, c.vmModelAfter, ['MyCheckbox.js', 'MyCheckbox.js'])}
<h2>.sync pasa a ser v-model con argumento</h2>
${c.compare('vue', c.vmSyncBefore, c.vmSyncAfter, ['Editor.vue', 'Editor.vue'])}
<p>El hijo sigue emitiendo <code>update:title</code>, así que este cambio es seguro, y <code>npx vueleap --fix</code> lo aplica por ti. Los componentes ahora pueden aceptar varios enlaces <code>v-model</code>, uno por argumento.</p>
<h2>Cómo los encuentra vueleap</h2>
<p>vueleap reporta los componentes que declaran una prop <code>value</code> y emiten <code>input</code>, los componentes con una opción <code>model</code> (regla <code>component-v-model</code>, flag de compat <code>COMPONENT_V_MODEL</code>) y todo modificador <code>.sync</code> (regla <code>sync-modifier</code>, flag de compat <code>COMPILER_V_BIND_SYNC</code>), que puede reescribir automáticamente.</p>`,
  },
})
