/* ============================================================
   SPOTIFY CLONE — SCRIPT
   ============================================================ */

// ── Song Database ──────────────────────────────────────────
const songs = [
  { id: 0, name: "Warriyo - Mortals",          artist: "NCS Release",      album: "Best of NCS",  date: "May 1, 2024",  duration: "3:50", file: "songs/1.mp3",  cover: "covers/1.jpg"  },
  { id: 1, name: "Cielo",                       artist: "Huma-Huma",        album: "Best of NCS",  date: "May 1, 2024",  duration: "3:22", file: "songs/2.mp3",  cover: "covers/2.jpg"  },
  { id: 2, name: "DEAF KEV - Invincible",       artist: "NCS Release",      album: "Best of NCS",  date: "May 2, 2024",  duration: "4:10", file: "songs/3.mp3",  cover: "covers/3.jpg"  },
  { id: 3, name: "Different Heaven - My Heart", artist: "EH!DE",            album: "Best of NCS",  date: "May 2, 2024",  duration: "3:45", file: "songs/4.mp3",  cover: "covers/4.jpg"  },
  { id: 4, name: "Janji - Heroes Tonight",      artist: "feat. Johnning",   album: "Best of NCS",  date: "May 3, 2024",  duration: "3:28", file: "songs/5.mp3",  cover: "covers/5.jpg"  },
  { id: 5, name: "Rabba",                       artist: "Salam-e-Ishq",     album: "Salam-e-Ishq", date: "May 3, 2024",  duration: "4:05", file: "songs/6.mp3",  cover: "covers/6.jpg"  },
  { id: 6, name: "Sakhiyaan",                   artist: "Salam-e-Ishq",     album: "Salam-e-Ishq", date: "May 4, 2024",  duration: "3:55", file: "songs/7.mp3",  cover: "covers/7.jpg"  },
  { id: 7, name: "Bhula Dena",                  artist: "Salam-e-Ishq",     album: "Salam-e-Ishq", date: "May 4, 2024",  duration: "4:20", file: "songs/8.mp3",  cover: "covers/8.jpg"  },
  { id: 8, name: "Tumhari Kasam",               artist: "Salam-e-Ishq",     album: "Salam-e-Ishq", date: "May 5, 2024",  duration: "3:38", file: "songs/9.mp3",  cover: "covers/9.jpg"  },
  { id: 9, name: "Na Jaana",                    artist: "Salam-e-Ishq",     album: "Salam-e-Ishq", date: "May 5, 2024",  duration: "4:00", file: "songs/10.mp3", cover: "covers/10.jpg" },
];

// ── State ──────────────────────────────────────────────────
let currentIndex = 0;
let isPlaying    = false;
let isShuffle    = false;
let repeatMode   = 0; // 0=off 1=all 2=one
let isMuted      = false;
let prevVolume   = 0.7;

const audio = new Audio();
audio.volume = 0.7;

// ── DOM refs ───────────────────────────────────────────────
const masterPlay    = document.getElementById('masterPlay');
const masterPlayIcon= masterPlay.querySelector('i');
const progressBar   = document.getElementById('myProgressBar');
const seekFill      = document.getElementById('seekFill');
const currentTimeEl = document.getElementById('currentTime');
const totalTimeEl   = document.getElementById('totalTime');
const masterSongName= document.getElementById('masterSongName');
const masterArtist  = document.getElementById('masterArtist');
const playerCover   = document.getElementById('playerCover');
const volumeBar     = document.getElementById('volumeBar');
const volFill       = document.getElementById('volFill');
const muteBtn       = document.getElementById('muteBtn');
const shuffleBtn    = document.getElementById('shuffleBtn');
const repeatBtn     = document.getElementById('repeatBtn');
const heroPlay      = document.getElementById('heroPlay');
const nowPlayingBtn = document.getElementById('nowPlayingBtn');
const appEl         = document.querySelector('.app');
const closePanel    = document.getElementById('closePanel');
const npCover       = document.getElementById('npCover');
const npTitle       = document.getElementById('npTitle');
const npArtist      = document.getElementById('npArtist');
const tracklistBody = document.getElementById('tracklistBody');
const cardGrid      = document.getElementById('cardGrid');

// ── Build Track List ───────────────────────────────────────
function buildTracklist() {
  tracklistBody.innerHTML = '';
  songs.forEach((song, i) => {
    const row = document.createElement('div');
    row.className = 'track-row';
    row.dataset.index = i;
    row.innerHTML = `
      <div class="track-num">
        <span class="num-text">${i + 1}</span>
        <i class="fas fa-play play-icon"></i>
      </div>
      <div class="track-info">
        <img class="track-cover" src="${song.cover}" alt="${song.name}" />
        <div class="track-text">
          <div class="track-name">${song.name}</div>
          <div class="track-artist">${song.artist}</div>
        </div>
      </div>
      <div class="track-album">${song.album}</div>
      <div class="track-date">${song.date}</div>
      <div class="track-duration">
        <i class="far fa-heart track-heart"></i>
        <span>${song.duration}</span>
      </div>
    `;
    row.addEventListener('click', (e) => {
      if (e.target.closest('.track-heart')) {
        e.target.closest('.track-heart').classList.toggle('fas');
        e.target.closest('.track-heart').classList.toggle('far');
        return;
      }
      playSong(i);
    });
    tracklistBody.appendChild(row);
  });
}

// ── Build Card Grid ────────────────────────────────────────
function buildCards() {
  cardGrid.innerHTML = '';
  songs.forEach((song, i) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="card__cover-wrap">
        <img class="card__cover" src="${song.cover}" alt="${song.name}" />
        <button class="card__play"><i class="fas fa-play"></i></button>
      </div>
      <div class="card__title">${song.name}</div>
      <div class="card__sub">${song.artist}</div>
    `;
    card.querySelector('.card__play').addEventListener('click', (e) => {
      e.stopPropagation();
      playSong(i);
    });
    card.addEventListener('click', () => playSong(i));
    cardGrid.appendChild(card);
  });
}

// ── Core: Play a song ──────────────────────────────────────
function playSong(index) {
  currentIndex = index;
  const song = songs[index];

  audio.src = song.file;
  audio.play();
  isPlaying = true;

  updatePlayerUI();
  updateTracklistHighlight();
}

function updatePlayerUI() {
  const song = songs[currentIndex];

  // Bottom bar
  masterSongName.textContent = song.name;
  masterArtist.textContent   = song.artist;
  playerCover.src            = song.cover;

  // Play/pause icon
  masterPlayIcon.className = isPlaying ? 'fas fa-pause' : 'fas fa-play';

  // Hero button
  heroPlay.innerHTML = isPlaying
    ? '<i class="fas fa-pause"></i>'
    : '<i class="fas fa-play"></i>';

  // Now playing panel
  npCover.src          = song.cover;
  npTitle.textContent  = song.name;
  npArtist.textContent = song.artist;
}

function updateTracklistHighlight() {
  document.querySelectorAll('.track-row').forEach((row, i) => {
    row.classList.toggle('active', i === currentIndex);
    row.classList.toggle('playing', i === currentIndex && isPlaying);
  });
}

// ── Play / Pause toggle ────────────────────────────────────
function togglePlay() {
  if (audio.src === '' || audio.src === window.location.href) {
    playSong(currentIndex);
    return;
  }
  if (isPlaying) {
    audio.pause();
    isPlaying = false;
  } else {
    audio.play();
    isPlaying = true;
  }
  updatePlayerUI();
  updateTracklistHighlight();
}

masterPlay.addEventListener('click', togglePlay);
heroPlay.addEventListener('click', togglePlay);

// ── Next / Previous ────────────────────────────────────────
function nextSong() {
  if (isShuffle) {
    let r;
    do { r = Math.floor(Math.random() * songs.length); } while (r === currentIndex && songs.length > 1);
    playSong(r);
  } else {
    playSong((currentIndex + 1) % songs.length);
  }
}

function prevSong() {
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }
  playSong((currentIndex - 1 + songs.length) % songs.length);
}

document.getElementById('next').addEventListener('click', nextSong);
document.getElementById('previous').addEventListener('click', prevSong);

// ── Audio events ───────────────────────────────────────────
audio.addEventListener('timeupdate', () => {
  if (!audio.duration) return;
  const pct = (audio.currentTime / audio.duration) * 100;
  progressBar.value = pct;
  seekFill.style.width = pct + '%';
  currentTimeEl.textContent = formatTime(audio.currentTime);
});

audio.addEventListener('loadedmetadata', () => {
  totalTimeEl.textContent = formatTime(audio.duration);
});

audio.addEventListener('ended', () => {
  if (repeatMode === 2) {
    audio.currentTime = 0;
    audio.play();
  } else if (repeatMode === 1) {
    nextSong();
  } else {
    if (currentIndex < songs.length - 1) {
      nextSong();
    } else {
      isPlaying = false;
      updatePlayerUI();
      updateTracklistHighlight();
    }
  }
});

// ── Seekbar ────────────────────────────────────────────────
progressBar.addEventListener('input', () => {
  if (!audio.duration) return;
  audio.currentTime = (progressBar.value / 100) * audio.duration;
  seekFill.style.width = progressBar.value + '%';
});

// ── Volume ─────────────────────────────────────────────────
volumeBar.addEventListener('input', () => {
  const v = volumeBar.value / 100;
  audio.volume = v;
  isMuted = v === 0;
  volFill.style.width = volumeBar.value + '%';
  updateVolumeIcon();
});

muteBtn.addEventListener('click', () => {
  isMuted = !isMuted;
  if (isMuted) {
    prevVolume = audio.volume;
    audio.volume = 0;
    volumeBar.value = 0;
    volFill.style.width = '0%';
  } else {
    audio.volume = prevVolume || 0.7;
    volumeBar.value = audio.volume * 100;
    volFill.style.width = (audio.volume * 100) + '%';
  }
  updateVolumeIcon();
});

function updateVolumeIcon() {
  const icon = muteBtn.querySelector('i');
  if (isMuted || audio.volume === 0) {
    icon.className = 'fas fa-volume-mute';
  } else if (audio.volume < 0.5) {
    icon.className = 'fas fa-volume-down';
  } else {
    icon.className = 'fas fa-volume-up';
  }
}

// ── Shuffle ────────────────────────────────────────────────
shuffleBtn.addEventListener('click', () => {
  isShuffle = !isShuffle;
  shuffleBtn.classList.toggle('active', isShuffle);
});

// ── Repeat ────────────────────────────────────────────────
repeatBtn.addEventListener('click', () => {
  repeatMode = (repeatMode + 1) % 3;
  const icon = repeatBtn.querySelector('i');
  repeatBtn.classList.toggle('active', repeatMode > 0);
  if (repeatMode === 2) {
    icon.className = 'fas fa-redo';
    repeatBtn.title = 'Repeat One';
    repeatBtn.style.position = 'relative';
    // small "1" badge
    let badge = repeatBtn.querySelector('.repeat-badge');
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'repeat-badge';
      badge.style.cssText = 'position:absolute;top:-4px;right:-4px;font-size:9px;background:var(--green);color:#000;border-radius:50%;width:14px;height:14px;display:flex;align-items:center;justify-content:center;font-weight:700;';
      badge.textContent = '1';
      repeatBtn.appendChild(badge);
    }
  } else {
    const badge = repeatBtn.querySelector('.repeat-badge');
    if (badge) badge.remove();
    icon.className = 'fas fa-redo';
    repeatBtn.title = repeatMode === 1 ? 'Repeat All' : 'Repeat Off';
  }
});

// ── Now Playing Panel ──────────────────────────────────────
nowPlayingBtn.addEventListener('click', () => {
  appEl.classList.toggle('panel-open');
  nowPlayingBtn.classList.toggle('active', appEl.classList.contains('panel-open'));
});
closePanel.addEventListener('click', () => {
  appEl.classList.remove('panel-open');
  nowPlayingBtn.classList.remove('active');
});

// ── Keyboard shortcuts ─────────────────────────────────────
document.addEventListener('keydown', (e) => {
  const tag = document.activeElement.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
  if (e.code === 'ArrowRight') nextSong();
  if (e.code === 'ArrowLeft')  prevSong();
  if (e.code === 'KeyM')       muteBtn.click();
});

// ── Helpers ────────────────────────────────────────────────
function formatTime(secs) {
  if (isNaN(secs)) return '0:00';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

// ── Init ───────────────────────────────────────────────────
buildTracklist();
buildCards();

// Pre-load first song metadata without auto-playing
audio.src = songs[0].file;
audio.load();
audio.addEventListener('loadedmetadata', () => {
  totalTimeEl.textContent = formatTime(audio.duration);
}, { once: true });
