/* ==========================================================================
   YukitaRiko · Tab 栏交互
   点击标签，或用 ← / →（↑ / ↓、Home / End 也可以）切换选项卡：
   同步 aria-selected、tabindex 与面板的 hidden，只显示当前面板。
   注意：脚本只改类名/属性，不改 URL、不接管链接；
        脚本没加载时所有面板按顺序展开，内容不会丢。
   ========================================================================== */

(function () {
  'use strict';

  var roots = document.querySelectorAll('.tabs');

  if (!roots.length) {
    return;
  }

  /* 类数组转真数组，方便用 indexOf / forEach */
  function toArray(nodes) {
    return Array.prototype.slice.call(nodes);
  }

  function initTabs(root) {
    var list = root.querySelector('[role="tablist"]');
    var tabs = list ? toArray(list.querySelectorAll('[role="tab"]')) : [];

    if (!list || tabs.length === 0) {
      return;
    }

    /* 面板靠 aria-controls 找：id 不写死在 JS 里，HTML 里随便改 */
    function panelOf(tab) {
      var id = tab.getAttribute('aria-controls');
      var panel = id ? document.getElementById(id) : null;

      return panel && root.contains(panel) ? panel : null;
    }

    /* 默认选中项：HTML 里 aria-selected="true" 的那个，找不到就用第一个 */
    function selectedIndex() {
      for (var i = 0; i < tabs.length; i += 1) {
        if (tabs[i].getAttribute('aria-selected') === 'true') {
          return i;
        }
      }

      return 0;
    }

    /* 切到第 index 个标签：moveFocus 为 true 时把键盘焦点也移过去 */
    function activate(index, moveFocus) {
      if (index < 0 || index >= tabs.length) {
        return;
      }

      tabs.forEach(function (tab, i) {
        var selected = i === index;
        var panel = panelOf(tab);

        tab.setAttribute('aria-selected', selected ? 'true' : 'false');
        /* 只有选中的标签留在 Tab 序列里，← → 才是唯一的切换方式 */
        tab.setAttribute('tabindex', selected ? '0' : '-1');

        if (panel) {
          panel.hidden = !selected;
        }
      });

      if (moveFocus) {
        tabs[index].focus();
      }
    }

    function onClick(event) {
      var tab = event.target.closest ? event.target.closest('[role="tab"]') : null;
      var index = tab ? tabs.indexOf(tab) : -1;

      if (index === -1) {
        return;
      }

      activate(index, false);
    }

    function onKeydown(event) {
      var index = tabs.indexOf(event.target);
      var last = tabs.length - 1;
      var next = -1;

      if (index === -1) {
        return;
      }

      switch (event.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          next = index === last ? 0 : index + 1;
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          next = index === 0 ? last : index - 1;
          break;
        case 'Home':
          next = 0;
          break;
        case 'End':
          next = last;
          break;
        default:
          return;
      }

      event.preventDefault();
      activate(next, true);
    }

    list.addEventListener('click', onClick);
    list.addEventListener('keydown', onKeydown);

    /* 打个标记表示交互已就绪，方便调试或后续按需加样式 */
    root.setAttribute('data-tabs-ready', '');

    activate(selectedIndex(), false);
  }

  toArray(roots).forEach(initTabs);
}());
