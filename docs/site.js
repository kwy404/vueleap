// vueleap docs: the few behaviors that are not declarative.
// Tabs, the checklist and the theme are Voodoo.js in the markup. Here:
// the language menu and the rule filters (Voodoo components), Hop on the
// hopscotch court and on the journey grid, reveal on scroll, the search dialog.
/* global V */
(function () {
  'use strict'

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  var T = {}
  try { T = JSON.parse(document.getElementById('vl-i18n').textContent) } catch (e) { /* keep empty */ }
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)) }
  var fmt = function (s, vars) {
    return String(s).replace(/\{(\w+)\}/g, function (m, k) { return vars && k in vars ? String(vars[k]) : m })
  }

  // ---------------------------------------------------------------- language menu
  if (window.V && V.component) {
    V.component('vl-menu', {
      state: function () { return { open: false } },
      mounted: function () {
        var self = this
        var el = this.$el
        document.addEventListener('click', function (e) { if (self.open && !el.contains(e.target)) self.open = false })
        el.addEventListener('focusout', function (e) { if (self.open && e.relatedTarget && !el.contains(e.relatedTarget)) self.open = false })
        el.addEventListener('click', function (e) {
          var a = e.target instanceof Element ? e.target.closest('a[data-lang]') : null
          if (!a) return
          try { localStorage.setItem('vueleap:lang', a.getAttribute('data-lang')) } catch (err) { /* storage blocked */ }
        })
      },
      methods: {
        items: function () { return $$('[role=menuitem]', this.$el) },
        focusItem: function (i) {
          var self = this
          this.$nextTick().then(function () {
            var list = self.items()
            if (!list.length) return
            if (i < 0) i = list.findIndex(function (a) { return a.getAttribute('aria-current') })
            list[Math.max(0, Math.min(list.length - 1, i))].focus()
          })
        },
        toggle: function () { this.open = !this.open },
        btnKeys: function (e) {
          if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            this.open = true
            this.focusItem(e.key === 'ArrowDown' ? 0 : -1)
          } else if (e.key === 'Escape') this.open = false
        },
        listKeys: function (e) {
          var list = this.items()
          var at = list.indexOf(document.activeElement)
          if (e.key === 'ArrowDown') { e.preventDefault(); list[(at + 1) % list.length].focus() }
          else if (e.key === 'ArrowUp') { e.preventDefault(); list[(at <= 0 ? list.length : at) - 1].focus() }
          else if (e.key === 'Home') { e.preventDefault(); list[0].focus() }
          else if (e.key === 'End') { e.preventDefault(); list[list.length - 1].focus() }
          else if (e.key === 'Escape') {
            e.preventDefault()
            this.open = false
            var btn = this.$el.querySelector('button')
            if (btn) btn.focus()
          } else if (e.key === 'Tab') this.open = false
        },
      },
    })

    // ---------------------------------------------------------------- rule filters
    var INDEX = {}
    try { INDEX = JSON.parse(document.getElementById('vl-rule-index').textContent) } catch (e) { /* none */ }
    var SEVS = ['all', 'error', 'warning', 'info']
    var UI = T.rulesUi || {}
    V.component('vl-rules', {
      state: function () { return { q: '', sev: 'all', fix: false, open: false, active: 0, keys: SEVS } },
      methods: {
        rowOn: function (id) {
          var r = INDEX[id]
          if (!r) return true
          if (this.sev !== 'all' && r[0] !== this.sev) return false
          if (this.fix && !r[1]) return false
          var words = this.q.toLowerCase().split(/\s+/).filter(Boolean)
          for (var i = 0; i < words.length; i++) if (r[3].indexOf(words[i]) === -1) return false
          return true
        },
        groupOn: function (cat) {
          for (var id in INDEX) if (INDEX[id][2] === cat && this.rowOn(id)) return true
          return false
        },
        countOf: function () {
          var n = 0
          for (var id in INDEX) if (this.rowOn(id)) n++
          return n
        },
        countText: function () { return fmt(UI.count || '{n} / {total}', { n: this.countOf(), total: Object.keys(INDEX).length }) },
        label: function () { return this.sev === 'all' ? UI.all : UI[this.sev] },
        toggle: function () {
          this.open = !this.open
          if (this.open) this.active = SEVS.indexOf(this.sev)
        },
        pick: function (i) { this.sev = SEVS[i]; this.active = i; this.open = false },
        btnKeys: function (e) {
          var k = e.key
          if (!this.open) {
            if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Enter' || k === ' ') { e.preventDefault(); this.toggle() }
            return
          }
          if (k === 'ArrowDown') { e.preventDefault(); this.active = (this.active + 1) % SEVS.length }
          else if (k === 'ArrowUp') { e.preventDefault(); this.active = (this.active + SEVS.length - 1) % SEVS.length }
          else if (k === 'Home') { e.preventDefault(); this.active = 0 }
          else if (k === 'End') { e.preventDefault(); this.active = SEVS.length - 1 }
          else if (k === 'Enter' || k === ' ') { e.preventDefault(); this.pick(this.active) }
          else if (k === 'Escape') { e.preventDefault(); this.open = false }
        },
      },
    })
  }

  // ---------------------------------------------------------------- Hop on the court
  var court = document.querySelector('[data-court]')
  if (court) {
    var hopper = court.querySelector('[data-hopper]')
    var inner = hopper.querySelector('.vl-hopper-in')
    var squares = {}
    $$('.vl-sq', court).forEach(function (g) {
      squares[g.getAttribute('data-sq')] = { x: parseFloat(g.getAttribute('data-x')), y: parseFloat(g.getAttribute('data-y')), el: g }
    })
    var pos = (hopper.getAttribute('transform') || '').match(/-?[\d.]+/g) || ['0', '0']
    var cur = { x: parseFloat(pos[0]), y: parseFloat(pos[1]) }
    var busy = false
    var buttons = $$('.vl-hopto')
    var mark = function (n) {
      Object.keys(squares).forEach(function (k) { squares[k].el.classList.toggle('is-here', k === String(n)) })
      buttons.forEach(function (b) { b.classList.toggle('is-here', b.getAttribute('data-to') === String(n)) })
    }
    var place = function (x, y) { cur = { x: x, y: y }; hopper.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')') }
    var leapTo = function (n) {
      var to = squares[n]
      if (!to || busy) return
      mark(n)
      if (reduced || !inner.animate) { place(to.x, to.y); return }
      busy = true
      var from = { x: cur.x, y: cur.y }
      var t0 = performance.now()
      var dur = 620
      var tick = function (now) {
        var p = Math.min(1, (now - t0) / dur)
        var x = from.x + (to.x - from.x) * p
        var y = from.y + (to.y - from.y) * p - Math.sin(p * Math.PI) * 70
        hopper.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')')
        if (p < 1) requestAnimationFrame(tick)
        else {
          place(to.x, to.y)
          busy = false
          inner.animate([{ transform: 'scale(1.08, .9)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' })
        }
      }
      inner.animate([{ transform: 'scale(.92, 1.1)' }, { transform: 'rotate(-6deg)' }, { transform: 'none' }], { duration: 620, easing: 'ease-in-out' })
      requestAnimationFrame(tick)
    }
    $$('.vl-sq', court).forEach(function (g) {
      g.addEventListener('click', function () { leapTo(g.getAttribute('data-sq')) })
    })
    buttons.forEach(function (b) { b.addEventListener('click', function () { leapTo(b.getAttribute('data-to')) }) })
    if ('IntersectionObserver' in window && !reduced) {
      var first = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { first.disconnect(); setTimeout(function () { leapTo('1') }, 500) }
      }, { threshold: 0.5 })
      first.observe(court)
    }
  }

  // ---------------------------------------------------------------- reveal
  var reveals = $$('.reveal')
  if (reveals.length && 'IntersectionObserver' in window && !reduced) {
    document.documentElement.classList.add('js-reveal')
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); seen.unobserve(entry.target) }
      })
    }, { rootMargin: '0px 0px -10% 0px' })
    reveals.forEach(function (el) { seen.observe(el) })
  }

  // ---------------------------------------------------------------- the journey grid: Hop follows the scroll
  var route = document.querySelector('.vl-route')
  if (route) {
    var stops = $$('.vl-stop')
    var cells = $$('.vl-cell[data-stop]', route)
    var hop = route.querySelector('.vl-route-hop')
    var holder = route.querySelector('.vl-route-in')
    var last = -2
    var queued = false
    var placeHop = function (index) {
      if (!hop || !cells[index]) return
      var c = cells[index].getBoundingClientRect()
      var h = holder.getBoundingClientRect()
      var x = c.left - h.left + c.width - hop.offsetWidth * 0.8
      var y = c.top - h.top + c.height - hop.offsetHeight * 0.92
      hop.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'
    }
    var update = function () {
      queued = false
      var anchor = window.innerHeight * 0.4
      var current = -1
      stops.forEach(function (s, i) { if (s.getBoundingClientRect().top <= anchor) current = i })
      if (current === last) return
      placeHop(Math.max(0, current))
      if (hop && last !== -2 && !reduced) {
        hop.classList.remove('is-leaping')
        void hop.offsetWidth
        hop.classList.add('is-leaping')
      }
      last = current
      cells.forEach(function (cell, i) {
        cell.classList.toggle('is-reached', i <= current)
        cell.classList.toggle('is-current', i === current)
        var a = cell.querySelector('a')
        if (i === current) a.setAttribute('aria-current', 'step')
        else a.removeAttribute('aria-current')
      })
    }
    var queue = function () { if (!queued) { queued = true; requestAnimationFrame(update) } }
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', function () { last = -2; queue() })
    if (hop) hop.style.transition = 'none'
    update()
    if (hop) requestAnimationFrame(function () { hop.style.transition = '' })
  }

  // ---------------------------------------------------------------- guides: keep the current stone in view
  var stone = document.querySelector('.vl-stone.is-current')
  if (stone) {
    var bar = stone.closest('.vl-stepbar-in')
    if (bar && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = stone.offsetLeft - (bar.clientWidth - stone.offsetWidth) / 2
  }

  // ---------------------------------------------------------------- search dialog
  var dialog = document.getElementById('search')
  if (dialog) {
    var visible = function () { return $$('.command-palette-item', dialog).filter(function (a) { return a.offsetParent !== null }) }
    dialog.addEventListener('keydown', function (event) {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Enter') return
      var links = visible()
      if (!links.length) return
      var at = links.indexOf(document.activeElement)
      if (event.key === 'Enter') { if (at === -1) { event.preventDefault(); links[0].click() } return }
      event.preventDefault()
      links[event.key === 'ArrowDown' ? (at + 1) % links.length : (at <= 0 ? links.length - 1 : at - 1)].focus()
    })
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog || event.target.closest('.command-palette-item')) dialog.close()
    })
    document.addEventListener('keydown', function (event) {
      var tag = (event.target && event.target.tagName) || ''
      if (event.key === '/' && !dialog.open && !/INPUT|TEXTAREA|SELECT/.test(tag) && !event.target.isContentEditable) {
        event.preventDefault()
        dialog.showModal()
      }
    })
  }
})()
