<template>
  <ul>
    <li v-for="row in rows" :key="row.id" ref="rows">{{ row.name }}</li>
    <template v-for="group in groups">
      <chart-panel :key="group" ref="panel" />
    </template>
    <li ref="footer">kept</li>
  </ul>
</template>

<script>
import Vue from 'vue'

Vue.component('lazy-map', () => import('./LazyMap.vue'))
Vue.component('plain-map', { render: (h) => h('div') })

export default {
  props: ['rows', 'groups'],
  components: {
    ChartPanel: () => import('./ChartPanel.vue'),
    DataGrid: function (resolve) {
      require(['./DataGrid.vue'], resolve)
    },
    StaticBadge: { render: (h) => h('b') },
  },
}
</script>
