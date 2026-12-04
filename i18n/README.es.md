<p align="center">
  <img src="https://cdn.jsdelivr.net/gh/kwy404/vueleap@main/assets/social-preview.png" width="820" alt="Una rayuela dibujada con tiza, con la rana Hop saltando entre las casillas y el texto Pega Vue 2, obtén Vue 3">
</p>

<h1 align="center">vueleap</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/vueleap"><img src="https://img.shields.io/npm/v/vueleap?color=42b883&label=npm" width="80" alt="versión en npm"></a>
  <a href="https://github.com/kwy404/vueleap/actions/workflows/ci.yml"><img src="https://github.com/kwy404/vueleap/actions/workflows/ci.yml/badge.svg" width="96" alt="estado del CI"></a>
  <a href="https://github.com/kwy404/vueleap/blob/main/LICENSE"><img src="https://img.shields.io/npm/l/vueleap?color=42b883" width="78" alt="licencia MIT"></a>
</p>

<p align="center">
  <a href="https://kwy404.github.io/vueleap/es/">Sitio y demo en vivo</a> &middot;
  <a href="https://kwy404.github.io/vueleap/report-example.html">Informe de ejemplo (en inglés)</a> &middot;
  <a href="https://kwy404.github.io/vueleap/es/vue-3-breaking-changes-checklist.html">Reglas</a>
</p>

<p align="center">
  <a href="https://github.com/kwy404/vueleap/blob/main/README.md">English</a> &middot;
  <a href="README.pt.md">Português</a> &middot;
  Español &middot;
  <a href="README.ja.md">日本語</a>
</p>

vueleap lee un proyecto Vue 2 y te dice qué se rompe en Vue 3, archivo por archivo y línea por línea. Reescribe los cambios que son simples renombrados, enlaza cada uno de los demás hallazgos con la guía oficial de migración e imprime las flags de `@vue/compat` que el resto del código aún necesita.

```bash
npx vueleap
```

No hay nada que instalar ni configurar, y nada sale de tu máquina. También puedes [pegar un componente en el sitio](https://kwy404.github.io/vueleap/es/#try) y ver la versión Vue 3 al instante.

## Uso

```bash
npx vueleap                    # informe de la carpeta actual
npx vueleap ./app --html report.html
npx vueleap --fix              # muestra las correcciones seguras como diff
npx vueleap --fix --write      # las aplica
npx vueleap --compat           # imprime solo la configuración de @vue/compat
npx vueleap --fail-on error    # sale con código 1 en el CI
```

`npx vueleap --help` lista todas las opciones y `--list-rules` muestra las 43 comprobaciones, que cubren plantillas, scripts, estilos y `package.json`: filters, `$listeners`, la API del bus de eventos, `$set`, la API global, los renombrados de hooks de ciclo de vida y de directivas, `v-model` y `.sync`, modificadores keyCode, componentes funcionales, componentes asíncronos, `ref` dentro de `v-for`, clases de transición, funciones render y librerías solo para Vue 2.

## Correcciones seguras

`--fix` solo reescribe cambios que mantienen el mismo significado en Vue 3: los hooks `beforeDestroy` y `destroyed`, los hooks de directivas, `$scopedSlots`, las clases de transición, los modificadores keyCode, `.sync`, los eventos `@hook:` y `productionTip`. Edita solo los caracteres que señaló, así que el formato se conserva, y no se escribe nada sin `--write`.

## Flags de compatibilidad

El [build de migración](https://v3-migration.vuejs.org/migration-build) ejecuta código al estilo Vue 2 sobre Vue 3, con una flag por función. `npx vueleap --compat` imprime la configuración más pequeña para tu código: Vue 3 por defecto (`MODE: 3`) y solo las flags que aún necesitas. Quita las flags a medida que desaparecen los hallazgos y, al final, quita `@vue/compat`.

## En el CI

```yaml
- run: npx vueleap --fail-on error --html vueleap-report.html
```

## Desde el código

```ts
import { analyze, fixSource } from 'vueleap'

const result = await analyze('./mi-app')
const { code, remaining } = fixSource(componenteVue2, { filename: 'Precio.vue' })
```

## Guías

- [Guía de migración](https://kwy404.github.io/vueleap/es/migrate-vue-2-to-vue-3.html)
- [Referencia de reglas](https://kwy404.github.io/vueleap/es/vue-3-breaking-changes-checklist.html)
- [Flags de compat](https://kwy404.github.io/vueleap/es/vue-compat-build-flags.html)
- [v-model en componentes](https://kwy404.github.io/vueleap/es/v-model-changes-vue-3.html)

## Licencia

[MIT](https://github.com/kwy404/vueleap/blob/main/LICENSE). Hecho por [Alexandre Kohler](https://github.com/kwy404) ([GitHub](https://github.com/kwy404), [LinkedIn](https://www.linkedin.com/in/alexandre-silva-173687256/)). El sitio está en inglés, portugués, español y japonés. Usa [Monsoon](https://kwy404.github.io/monsoon/) para el CSS, [Voodoo.js](https://kwy404.github.io/Voodoo.js/) en las partes interactivas y [glyphfox](https://kwy404.github.io/glyphfox/) para los iconos.
