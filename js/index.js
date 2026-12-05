/* ==========================================================================
   YukitaRiko · 欢迎页动效编排
   背景由模糊对焦到清晰 → hello 手写（SVG 描边）→ 欢迎语渐显 → 液态玻璃按钮浮现
   ========================================================================== */

(function () {
  'use strict';

  var stage = document.querySelector('.stage');
  var enterLink = document.getElementById('enter');

  if (!stage || !enterLink) {
    return;
  }

  var ink = document.getElementById('hello-ink');
  var nib = document.querySelector('.hello__nib');

  /* 背景「模糊 → 清晰」的对焦时长（毫秒） */
  var BG_DURATION = 2200;

  /* 手写动画时长（毫秒） */
  var WRITE_DURATION = 2000;

  /* 时间轴：背景对焦结束 → 落笔书写 → 写完浮出欢迎语 → 最后浮现按钮 */
  var TIMELINE = {
    hello: BG_DURATION,
    welcome: BG_DURATION + WRITE_DURATION,
    enter: BG_DURATION + WRITE_DURATION + 1100
  };

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var timers = [];
  var inkLength = 0;

  function clearTimers() {
    timers.forEach(function (timer) {
      window.clearTimeout(timer);
    });
    timers = [];
  }

  /* 把时长回写到 CSS，保证背景对焦、描边与笔尖用同一节奏 */
  function syncDurations() {
    var rootStyle = document.documentElement.style;

    rootStyle.setProperty('--bg-duration', BG_DURATION / 1000 + 's');
    rootStyle.setProperty('--write-duration', WRITE_DURATION / 1000 + 's');
  }

  /* 用真实路径长度驱动描边，避开 pathLength 的兼容性问题 */
  function measureInk() {
    if (!ink || typeof ink.getTotalLength !== 'function') {
      return;
    }

    inkLength = ink.getTotalLength();

    if (!(inkLength > 0)) {
      return;
    }

    ink.style.setProperty('--ink-len', inkLength);

    /* 长度一变，dashoffset 会产生过渡：offset 比 dasharray 大的瞬间会露出路径尾部，
       所以这里先关掉过渡、把偏移量瞬时对齐到新长度，再恢复过渡 */
    ink.style.transitionProperty = 'none';
    ink.style.strokeDashoffset = inkLength;
    void ink.getBoundingClientRect();
    ink.style.transitionProperty = '';
    ink.style.strokeDashoffset = '';
  }

  /* 笔尖：把 hello 的路径交给 CSS 的 offset-path，跟描边同步移动 */
  function prepareNib() {
    if (!nib) {
      return;
    }

    var pathData = ink && ink.getAttribute('d');
    var startRect;
    var endRect;
    var offset;

    if (!pathData) {
      nib.style.display = 'none';
      return;
    }

    nib.style.setProperty('--ink-path', 'path("' + pathData.replace(/\s+/g, ' ').trim() + '")');

    /* 实测 offset-path 是否真的生效：0% 与 100% 的位置不同才启用笔尖，
       否则会出现一个游离在路径原点的白点 */
    nib.style.offsetDistance = '0%';
    startRect = nib.getBoundingClientRect();
    nib.style.offsetDistance = '100%';
    endRect = nib.getBoundingClientRect();
    nib.style.offsetDistance = '';

    offset = Math.abs(startRect.left - endRect.left) + Math.abs(startRect.top - endRect.top);

    if (!(offset > 1)) {
      nib.style.display = 'none';
    }
  }

  function startWriting() {
    stage.classList.add('is-hello');
  }

  function showEnterLink() {
    enterLink.removeAttribute('tabindex');
  }

  function revealAll() {
    stage.classList.add('is-hello', 'is-welcome', 'is-enter');
    showEnterLink();
  }

  /* 复位时不播放「倒放」动画：先关掉过渡再改状态，最后恢复过渡 */
  function resetStage() {
    if (ink) {
      ink.style.transition = 'none';
      ink.style.strokeDashoffset = inkLength || '';
    }

    stage.classList.remove('is-hello', 'is-welcome', 'is-enter');
    enterLink.setAttribute('tabindex', '-1');

    if (ink) {
      /* 强制回流，让上面的瞬时复位先落地 */
      void ink.getBoundingClientRect();
      ink.style.transition = '';
      ink.style.strokeDashoffset = '';
    }
  }

  function play() {
    clearTimers();

    if (reducedMotion.matches) {
      revealAll();
      return;
    }

    timers.push(window.setTimeout(startWriting, TIMELINE.hello));

    timers.push(window.setTimeout(function () {
      stage.classList.add('is-welcome');
    }, TIMELINE.welcome));

    timers.push(window.setTimeout(function () {
      stage.classList.add('is-enter');
      showEnterLink();
    }, TIMELINE.enter));
  }

  /* 按钮出现后支持回车直接进入 */
  function onKeydown(event) {
    if (event.key !== 'Enter' || event.target === enterLink) {
      return;
    }

    if (!stage.classList.contains('is-enter')) {
      return;
    }

    event.preventDefault();
    enterLink.click();
  }

  /* 从浏览器历史返回（bfcache）时重播动画 */
  function onPageShow(event) {
    if (!event.persisted) {
      return;
    }

    resetStage();
    play();
  }

  function onPageHide() {
    clearTimers();
  }

  /* 用户中途改为减少动效时立即展示全部内容 */
  function onMotionChange(event) {
    if (event.matches) {
      clearTimers();
      revealAll();
    }
  }

  document.addEventListener('keydown', onKeydown);
  window.addEventListener('pageshow', onPageShow);
  window.addEventListener('pagehide', onPageHide);

  if (typeof reducedMotion.addEventListener === 'function') {
    reducedMotion.addEventListener('change', onMotionChange);
  } else if (typeof reducedMotion.addListener === 'function') {
    reducedMotion.addListener(onMotionChange);
  }

  syncDurations();
  measureInk();
  prepareNib();
  play();
}());
