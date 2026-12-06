/* ============================================================================
   YukitaRiko · 帧率显示（测试用）
   右下角半透明浮层，实时显示最近半秒的帧率，以及这半秒里最差的一帧有多久。

   为什么单开一个文件、样式也写在 JS 里：
   这是一块调试用的浮层，删的时候只要去掉各页面里的 <script> 那一行，
   不会在 css/index.css、css/main.css 里留下任何残渣。

   性能上刻意做轻：
   - 不用 backdrop-filter（那正是这次掉帧的根因），只是 rgba 纯色底
   - 每 500ms 才改一次文字，不是每帧都动 DOM
   - transform: translateZ(0) 让它独占一个合成层，文字更新不牵动页面
   - pointer-events: none，永远不会挡住下面的按钮和链接
   - 页面切到后台时 rAF 本来就会暂停，回来时重置窗口，避免算出假数字

   快速关掉：地址栏加 ?fps=0（例如 /index.html?fps=0）
   ============================================================================ */

(function () {
  'use strict';

  if (typeof window.requestAnimationFrame !== 'function') {
    return;
  }

  /* 允许用 ?fps=0 临时关掉，方便对比「有浮层 / 没浮层」时的差异 */
  if (/(?:^|[?&])fps=0(?:&|$)/.test(location.search)) {
    return;
  }

  /* 采样窗口（毫秒）。太长会显得迟钝，太短数字会乱跳 */
  var WINDOW_MS = 500;

  /* 低于这个帧率开始变黄，再低变红 */
  var WARN_FPS = 50;
  var BAD_FPS = 30;

  var STYLE_ID = 'fps-meter-style';
  var STYLE_TEXT = [
    '.fps-meter {',
    '  position: fixed;',
    '  z-index: 2147483647;',
    '  right: max(0.75rem, env(safe-area-inset-right));',
    '  bottom: max(0.75rem, env(safe-area-inset-bottom));',
    '  display: inline-flex;',
    '  align-items: baseline;',
    '  gap: 0.35em;',
    '  padding: 0.3rem 0.55rem;',
    '  border: 1px solid rgba(255, 255, 255, 0.18);',
    '  border-radius: 0.5rem;',
    '  background-color: rgba(6, 4, 12, 0.45);',
    '  color: #7ee787;',
    '  font: 600 12px/1.2 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;',
    '  font-variant-numeric: tabular-nums;',
    '  letter-spacing: 0.02em;',
    '  white-space: nowrap;',
    '  pointer-events: none;',
    '  user-select: none;',
    '  -webkit-user-select: none;',
    '  contain: content;',
    '  transform: translateZ(0);',
    '  transition: color 150ms linear;',
    '}',
    '.fps-meter__value { font-size: 15px; font-weight: 700; }',
    '.fps-meter__unit { opacity: 0.7; font-size: 10px; letter-spacing: 0.08em; }',
    '.fps-meter__worst { opacity: 0.55; font-size: 10px; }'
  ].join('\n');

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) {
      return;
    }

    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = STYLE_TEXT;
    (document.head || document.documentElement).appendChild(style);
  }

  function buildMeter() {
    var box = document.createElement('div');
    box.className = 'fps-meter';
    /* 纯给肉眼看的调试信息，读屏不需要念出来 */
    box.setAttribute('aria-hidden', 'true');

    var value = document.createElement('span');
    value.className = 'fps-meter__value';
    value.textContent = '--';

    var unit = document.createElement('span');
    unit.className = 'fps-meter__unit';
    unit.textContent = 'FPS';

    var worst = document.createElement('span');
    worst.className = 'fps-meter__worst';

    box.appendChild(value);
    box.appendChild(unit);
    box.appendChild(worst);

    return { box: box, value: value, worst: worst };
  }

  function colorFor(fps) {
    if (fps >= WARN_FPS) {
      return '#7ee787'; /* 绿 */
    }

    if (fps >= BAD_FPS) {
      return '#f2cc60'; /* 黄 */
    }

    return '#ff7b72'; /* 红 */
  }

  function start() {
    injectStyle();

    var meter = buildMeter();
    document.body.appendChild(meter.box);

    var frames = 0;
    var windowStart = 0;
    var prevFrame = 0;
    var worstGap = 0;

    function reset(now) {
      frames = 0;
      windowStart = now;
      prevFrame = now;
      worstGap = 0;
    }

    function tick(now) {
      /* 第一帧或刚从后台回来：只记录起点，不参与统计 */
      if (windowStart === 0) {
        reset(now);
        window.requestAnimationFrame(tick);
        return;
      }

      var gap = now - prevFrame;
      prevFrame = now;
      frames += 1;

      if (gap > worstGap) {
        worstGap = gap;
      }

      var elapsed = now - windowStart;

      if (elapsed >= WINDOW_MS) {
        var fps = frames * 1000 / elapsed;

        /* 只保留一位小数，避免文字每帧都在变宽变窄 */
        meter.value.textContent = (Math.round(fps * 10) / 10).toFixed(1);
        meter.box.style.color = colorFor(fps);
        meter.worst.textContent = '最差 ' + Math.round(worstGap) + 'ms';

        reset(now);
      }

      window.requestAnimationFrame(tick);
    }

    window.requestAnimationFrame(tick);

    /* 从后台标签页切回来时，时间轴是断的，重置一下免得第一个窗口算出个假低值 */
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) {
        windowStart = 0;
      }
    });
  }

  if (document.body) {
    start();
  } else {
    document.addEventListener('DOMContentLoaded', start);
  }
}());
