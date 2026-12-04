<p align="center">
  <img src="https://cdn.jsdelivr.net/gh/kwy404/vueleap@main/assets/social-preview.png" width="820" alt="Uma amarelinha desenhada com giz, com o sapo Hop pulando entre as casas e o texto Cole Vue 2, receba Vue 3">
</p>

<h1 align="center">vueleap</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/vueleap"><img src="https://img.shields.io/npm/v/vueleap?color=42b883&label=npm" width="80" alt="versão no npm"></a>
  <a href="https://github.com/kwy404/vueleap/actions/workflows/ci.yml"><img src="https://github.com/kwy404/vueleap/actions/workflows/ci.yml/badge.svg" width="96" alt="status do CI"></a>
  <a href="https://github.com/kwy404/vueleap/blob/main/LICENSE"><img src="https://img.shields.io/npm/l/vueleap?color=42b883" width="78" alt="licença MIT"></a>
</p>

<p align="center">
  <a href="https://kwy404.github.io/vueleap/pt/">Site e demo ao vivo</a> &middot;
  <a href="https://kwy404.github.io/vueleap/report-example.html">Relatório de exemplo (em inglês)</a> &middot;
  <a href="https://kwy404.github.io/vueleap/pt/vue-3-breaking-changes-checklist.html">Regras</a>
</p>

<p align="center">
  <a href="https://github.com/kwy404/vueleap/blob/main/README.md">English</a> &middot;
  Português &middot;
  <a href="README.es.md">Español</a> &middot;
  <a href="README.ja.md">日本語</a>
</p>

O vueleap lê um projeto Vue 2 e mostra o que quebra no Vue 3, arquivo por arquivo e linha por linha. Ele reescreve as mudanças que são só renomeações, liga cada um dos outros achados ao guia oficial de migração e mostra as flags do `@vue/compat` que o resto do código ainda precisa.

```bash
npx vueleap
```

Sem instalar nem configurar nada, e nada sai da sua máquina. Você também pode [colar um componente no site](https://kwy404.github.io/vueleap/pt/#try) e ver a versão Vue 3 na hora.

## Uso

```bash
npx vueleap                    # relatório da pasta atual
npx vueleap ./app --html report.html
npx vueleap --fix              # mostra as correções seguras como diff
npx vueleap --fix --write      # aplica as correções
npx vueleap --compat           # mostra só a configuração do @vue/compat
npx vueleap --fail-on error    # sai com código 1 no CI
```

`npx vueleap --help` lista todas as opções e `--list-rules` mostra as 43 verificações, que cobrem templates, scripts, estilos e o `package.json`: filters, `$listeners`, a API de barramento de eventos, `$set`, a API global, renomeações de hooks de ciclo de vida e de diretivas, `v-model` e `.sync`, modificadores keyCode, componentes funcionais, componentes assíncronos, `ref` dentro de `v-for`, classes de transição, funções de render e bibliotecas só para Vue 2.

## Correções seguras

O `--fix` só reescreve mudanças que mantêm o mesmo significado no Vue 3: hooks `beforeDestroy` e `destroyed`, hooks de diretivas, `$scopedSlots`, classes de transição, modificadores keyCode, `.sync`, eventos `@hook:` e `productionTip`. Ele edita só os caracteres que apontou, então a formatação fica igual, e nada é gravado sem `--write`.

## Flags de compatibilidade

O [build de migração](https://v3-migration.vuejs.org/migration-build) roda código no estilo Vue 2 sobre o Vue 3, com uma flag por recurso. `npx vueleap --compat` mostra a menor configuração para o seu código: Vue 3 por padrão (`MODE: 3`) e só as flags ainda necessárias. Remova as flags conforme os achados somem e, no fim, remova o `@vue/compat`.

## No CI

```yaml
- run: npx vueleap --fail-on error --html vueleap-report.html
```

## Pelo código

```ts
import { analyze, fixSource } from 'vueleap'

const result = await analyze('./meu-app')
const { code, remaining } = fixSource(componenteVue2, { filename: 'Preco.vue' })
```

## Guias

- [Guia de migração](https://kwy404.github.io/vueleap/pt/migrate-vue-2-to-vue-3.html)
- [Referência de regras](https://kwy404.github.io/vueleap/pt/vue-3-breaking-changes-checklist.html)
- [Flags de compat](https://kwy404.github.io/vueleap/pt/vue-compat-build-flags.html)
- [v-model em componentes](https://kwy404.github.io/vueleap/pt/v-model-changes-vue-3.html)

## Licença

[MIT](https://github.com/kwy404/vueleap/blob/main/LICENSE). Feito por [Alexandre Kohler](https://github.com/kwy404) ([GitHub](https://github.com/kwy404), [LinkedIn](https://www.linkedin.com/in/alexandre-silva-173687256/)). O site está em inglês, português, espanhol e japonês. Ele usa [Monsoon](https://kwy404.github.io/monsoon/) para o CSS, [Voodoo.js](https://kwy404.github.io/Voodoo.js/) nas partes interativas e [glyphfox](https://kwy404.github.io/glyphfox/) nos ícones.
