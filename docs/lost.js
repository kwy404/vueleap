// 404 page: show the text in the language of the address (/vueleap/pt/...),
// else the language the visitor picked, else the browser language.
(function () {
  'use strict'
  var data = {}
  try { data = JSON.parse(document.getElementById('vl-404').textContent) } catch (e) { return }
  var lang = 'en'
  var seg = (location.pathname.split('/')[2] || '').toLowerCase()
  var stored = ''
  try { stored = localStorage.getItem('vueleap:lang') || '' } catch (e) { /* blocked */ }
  var nav = (navigator.language || '').slice(0, 2).toLowerCase()
  var pick = [seg, stored, nav].filter(function (l) { return data[l] })[0]
  if (pick) lang = pick
  var c = data[lang]
  if (!c) return
  var prefix = lang === 'en' ? '/vueleap/' : '/vueleap/' + lang + '/'
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang
  document.title = c.title
  var set = function (sel, key, text) {
    Array.prototype.forEach.call(document.querySelectorAll('[' + key + ']'), function (el) { el.textContent = text(el) })
  }
  set('', 'data-i18n', function (el) { return c[el.getAttribute('data-i18n')] != null ? c[el.getAttribute('data-i18n')] : el.textContent })
  set('', 'data-i18n-nav', function (el) { return c.nav[el.getAttribute('data-i18n-nav')] })
  set('', 'data-i18n-card', function (el) { return c.card[el.getAttribute('data-i18n-card')] })
  Array.prototype.forEach.call(document.querySelectorAll('a[href^="/vueleap/"]'), function (a) {
    var href = a.getAttribute('href')
    if (href.indexOf('/vueleap/' + lang + '/') === 0 || lang === 'en') return
    a.setAttribute('href', prefix + href.slice('/vueleap/'.length))
  })
  var art = document.querySelector('[data-lost-art] svg')
  if (art && c.alt) art.setAttribute('aria-label', c.alt)
})()
