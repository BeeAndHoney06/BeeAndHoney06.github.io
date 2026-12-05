/* ============================================================================
   YukitaRiko · 玻璃音乐播放器
   音频文件放在根目录 music/，新增歌曲时在 playlist 中加入一项即可。
   ============================================================================ */

(function () {
  'use strict';

  var audio = document.getElementById('music-audio');
  var title = document.getElementById('music-title');
  var trackSelect = document.getElementById('music-track');
  var progress = document.getElementById('music-progress');
  var currentTime = document.getElementById('music-current-time');
  var duration = document.getElementById('music-duration');
  var playButton = document.getElementById('music-play');
  var previousButton = document.getElementById('music-previous');
  var nextButton = document.getElementById('music-next');

  if (!audio || !trackSelect) {
    return;
  }

  var playlist = [
    { title: '周杰伦 - 青花瓷', source: '../music/周杰伦-青花瓷.mp3' }
  ];
  var currentIndex = 0;

  function formatTime(value) {
    if (!isFinite(value)) {
      return '0:00';
    }
    var minutes = Math.floor(value / 60);
    var seconds = Math.floor(value % 60);
    return minutes + ':' + (seconds < 10 ? '0' : '') + seconds;
  }

  function updatePlayButton() {
    var isPlaying = !audio.paused;
    playButton.textContent = isPlaying ? 'Ⅱ' : '▶';
    playButton.setAttribute('aria-label', isPlaying ? '暂停' : '播放');
    playButton.setAttribute('title', isPlaying ? '暂停' : '播放');
  }

  function loadTrack(index, shouldPlay) {
    currentIndex = (index + playlist.length) % playlist.length;
    var track = playlist[currentIndex];
    audio.src = track.source;
    title.textContent = track.title;
    trackSelect.value = String(currentIndex);
    progress.value = 0;
    progress.max = 0;
    currentTime.textContent = '0:00';
    duration.textContent = '0:00';
    updatePlayButton();

    if (shouldPlay) {
      audio.play().catch(function () {
        updatePlayButton();
      });
    }
  }

  playlist.forEach(function (track, index) {
    var option = document.createElement('option');
    option.value = String(index);
    option.textContent = track.title;
    trackSelect.appendChild(option);
  });

  playButton.addEventListener('click', function () {
    if (audio.paused) {
      audio.play().catch(function () {
        updatePlayButton();
      });
    } else {
      audio.pause();
    }
  });

  previousButton.addEventListener('click', function () {
    loadTrack(currentIndex - 1, true);
  });

  nextButton.addEventListener('click', function () {
    loadTrack(currentIndex + 1, true);
  });

  trackSelect.addEventListener('change', function () {
    loadTrack(Number(trackSelect.value), true);
  });

  progress.addEventListener('input', function () {
    if (audio.duration) {
      audio.currentTime = Number(progress.value);
    }
  });

  audio.addEventListener('loadedmetadata', function () {
    progress.max = audio.duration;
    duration.textContent = formatTime(audio.duration);
  });

  audio.addEventListener('timeupdate', function () {
    progress.value = audio.currentTime;
    currentTime.textContent = formatTime(audio.currentTime);
  });

  audio.addEventListener('play', updatePlayButton);
  audio.addEventListener('pause', updatePlayButton);
  audio.addEventListener('ended', function () {
    loadTrack(currentIndex + 1, true);
  });

  loadTrack(0, false);
}());