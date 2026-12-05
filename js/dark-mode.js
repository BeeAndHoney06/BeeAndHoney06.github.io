/* ============================================================================
   YukitaRiko · 暗黑模式调试开关
   只给页面前景元素加透明黑色玻璃效果，背景图层保持原样。
   ============================================================================ */

(function () {
  'use strict';

  var toggle = document.getElementById('dark-mode-toggle');

  if (!toggle) {
    return;
  }

  toggle.addEventListener('click', function () {
    var enabled = document.body.classList.toggle('debug-dark-mode');

    toggle.setAttribute('aria-pressed', enabled ? 'true' : 'false');
  });
}());