/* ==========================================================================
   YukitaRiko · 入场动画重播
   首屏打开时，背景「模糊 → 清晰」与前景「从远到近」都由 css/main.css 的
   CSS animation 自动播放，不需要脚本参与。
   但浏览器从「后退 / 前进缓存」（bfcache）恢复页面时会直接还原快照，
   CSS 动画停在结束态不再重播；这里在 pageshow 里把动画重跑一遍。
   注意：只管入场动画，Tab 的切换逻辑仍然归 js/tabs.js。
   ========================================================================== */

(function () {
  'use strict';

  var page = document.querySelector('.page');

  if (!page) {
    return;
  }

  /* 与 css/main.css 第 3 节（背景对焦）和第 7.5 节（rise-in）的元素保持一致 */
  var SELECTOR = [
    '.backdrop__image',
    '.page__intro > header',
    '.page__avatar',
    '.page__actions--stack > a',
    '.tabs',
    '.tabs > .tabs__title',
    '.tabs > .tabs__description',
    '.tabs > .tabs__list'
  ].join(',');

  function replay() {
    var targets = document.querySelectorAll(SELECTOR);

    Array.prototype.forEach.call(targets, function (el) {
      var inline = el.style.animation;

      /* 先关掉动画、强制回流，再恢复：动画会从第一帧重新开始 */
      el.style.animation = 'none';
      void el.offsetWidth;
      el.style.animation = inline;
    });
  }

  window.addEventListener('pageshow', function (event) {
    if (event.persisted) {
      replay();
    }
  });
}());
