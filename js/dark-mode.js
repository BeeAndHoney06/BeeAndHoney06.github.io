/* ============================================================================
   YukitaRiko · 「黑色玻璃」开关
   把半透明的玻璃面板（Tab 卡片、播放器、开关自身）压到接近纯黑，
   只动前景面板的底色；背景图层与文字内容都不变。
   ============================================================================ */

(function () {
  'use strict';

  var toggle = document.getElementById('dark-mode-toggle');

  if (!toggle) {
    return;
  }

  toggle.addEventListener('click', function () {
    var enabled = document.body.classList.toggle('black-glass');

    toggle.setAttribute('aria-pressed', enabled ? 'true' : 'false');
  });
}());