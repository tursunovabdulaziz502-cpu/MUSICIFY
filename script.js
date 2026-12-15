const tracks = [
  { title: 'Midnight Drive', artist: 'Aria Vale', duration: 226, time: '3:46', liked: false },
  { title: 'Stay a Little Longer', artist: 'Juno Park', duration: 252, time: '4:12', liked: false },
  { title: 'Violet Hour', artist: 'Aria Vale', duration: 208, time: '3:28', liked: true },
  { title: 'The Way Back', artist: 'Milo Rivers', duration: 243, time: '4:03', liked: false },
  { title: 'Falling Into Place', artist: 'Luna Bay', duration: 215, time: '3:35', liked: true },
  { title: 'City Lights', artist: 'NOVA', duration: 238, time: '3:58', liked: false },
  { title: 'Soft Focus', artist: 'Aria Vale', duration: 261, time: '4:21', liked: true }
];

let currentIndex = 0;
let isPlaying = true;
let isShuffle = false;
let isRepeat = false;
let elapsed = 84;
let volume = 0.7;

const playPauseBtn = document.getElementById('playPauseBtn');
const likeBtn = document.getElementById('likeBtn');
const progressFill = document.getElementById('progressFill');
const currentTimeEl = document.getElementById('currentTime');
const queueDrawer = document.getElementById('queueDrawer');
const toastMsg = document.getElementById('toastMsg');

function showToast(text) {
  toastMsg.textContent = text;
  toastMsg.classList.add('show');
  clearTimeout(toastMsg.timer);
  toastMsg.timer = setTimeout(() => toastMsg.classList.remove('show'), 2200);
}

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function renderQueue() {
  const list = document.getElementById('queueList');
  list.innerHTML = tracks.map((t, i) => `
    <div class="queue-item ${i === currentIndex ? 'current' : ''}" data-q="${i}">
      <div><strong>${t.title}</strong><br><span>${t.artist}</span></div>
      <span>${t.time}</span>
    </div>
  `).join('');
  list.querySelectorAll('.queue-item').forEach(el => {
    el.addEventListener('click', () => loadTrack(Number(el.dataset.q), true));
  });
}

function loadTrack(index, autoPlay = true) {
  currentIndex = (index + tracks.length) % tracks.length;
  const track = tracks[currentIndex];
  elapsed = 0;
  document.getElementById('playerTitle').textContent = track.title;
  document.getElementById('playerArtist').textContent = track.artist;
  document.getElementById('playerDuration').textContent = track.time;
  likeBtn.innerHTML = `<i class="${track.liked ? 'fa-solid' : 'fa-regular'} fa-heart"></i>`;
  document.querySelectorAll('.track-row').forEach(row => {
    row.classList.toggle('active-track', Number(row.dataset.index) === currentIndex);
  });
  isPlaying = autoPlay;
  playPauseBtn.innerHTML = `<i class="fa-solid ${isPlaying ? 'fa-pause' : 'fa-play'}"></i>`;
  renderQueue();
}

setInterval(() => {
  if (!isPlaying) return;
  const track = tracks[currentIndex];
  elapsed++;
  if (elapsed >= track.duration) {
    if (isRepeat) elapsed = 0;
    else loadTrack(isShuffle ? Math.floor(Math.random() * tracks.length) : currentIndex + 1, true);
  }
  currentTimeEl.textContent = formatTime(elapsed);
  progressFill.style.width = `${(elapsed / track.duration) * 100}%`;
}, 1000);

document.querySelectorAll('.nav-item, .view-all').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const id = link.dataset.target;
    document.querySelectorAll('.page-section').forEach(s => s.classList.toggle('active', s.id === id));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.target === id));
  });
});

document.querySelectorAll('.play-trigger').forEach(el => {
  el.addEventListener('click', e => {
    if (e.target.closest('.row-more')) return;
    loadTrack(Number(el.dataset.index || 0), true);
  });
});

playPauseBtn.addEventListener('click', () => {
  isPlaying = !isPlaying;
  playPauseBtn.innerHTML = `<i class="fa-solid ${isPlaying ? 'fa-pause' : 'fa-play'}"></i>`;
});

document.getElementById('prevBtn').addEventListener('click', () => loadTrack(currentIndex - 1, true));
document.getElementById('nextBtn').addEventListener('click', () => {
  loadTrack(isShuffle ? Math.floor(Math.random() * tracks.length) : currentIndex + 1, true);
});

document.getElementById('shuffleBtn').addEventListener('click', e => {
  isShuffle = !isShuffle;
  e.currentTarget.classList.toggle('active-ctrl', isShuffle);
  showToast(isShuffle ? 'Shuffle On' : 'Shuffle Off');
});

document.getElementById('repeatBtn').addEventListener('click', e => {
  isRepeat = !isRepeat;
  e.currentTarget.classList.toggle('active-ctrl', isRepeat);
  showToast(isRepeat ? 'Repeat On' : 'Repeat Off');
});

likeBtn.addEventListener('click', () => {
  tracks[currentIndex].liked = !tracks[currentIndex].liked;
  likeBtn.innerHTML = `<i class="${tracks[currentIndex].liked ? 'fa-solid' : 'fa-regular'} fa-heart"></i>`;
  showToast(tracks[currentIndex].liked ? 'Added to Favorites' : 'Removed from Favorites');
});

document.getElementById('progressBar').addEventListener('click', e => {
  const rect = e.currentTarget.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  elapsed = Math.floor(ratio * tracks[currentIndex].duration);
  currentTimeEl.textContent = formatTime(elapsed);
  progressFill.style.width = `${ratio * 100}%`;
});

document.getElementById('volumeBar').addEventListener('click', e => {
  const rect = e.currentTarget.getBoundingClientRect();
  volume = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  document.getElementById('volumeFill').style.width = `${volume * 100}%`;
});

document.getElementById('muteBtn').addEventListener('click', e => {
  const muted = document.getElementById('volumeFill').style.width === '0%';
  document.getElementById('volumeFill').style.width = muted ? `${volume * 100}%` : '0%';
  e.currentTarget.innerHTML = `<i class="fa-solid ${muted ? 'fa-volume-high' : 'fa-volume-xmark'}"></i>`;
});

document.getElementById('queueBtn').addEventListener('click', () => queueDrawer.classList.toggle('open'));
document.getElementById('closeQueueBtn').addEventListener('click', () => queueDrawer.classList.remove('open'));
document.getElementById('notifBtn').addEventListener('click', () => showToast('No new notifications'));

document.getElementById('followBtn').addEventListener('click', e => {
  const following = e.currentTarget.classList.toggle('active-follow');
  e.currentTarget.textContent = following ? 'Following' : 'Follow';
  showToast(following ? 'Following artist' : 'Unfollowed artist');
});

document.getElementById('sortBtn').addEventListener('click', () => {
  const table = document.getElementById('libraryTable');
  const rows = Array.from(table.querySelectorAll('.track-row')).reverse();
  rows.forEach(r => table.appendChild(r));
  showToast('Sorted tracks');
});

document.querySelectorAll('.row-more').forEach(btn => {
  btn.addEventListener('click', e => {
    e.stopPropagation();
    showToast('Added to queue');
  });
});

document.querySelectorAll('.filter-pills').forEach(group => {
  group.querySelectorAll('.pill').forEach(pill => {
    pill.addEventListener('click', () => {
      group.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      const filter = pill.dataset.filter;
      const section = group.closest('.page-section');
      section.querySelectorAll('[data-cat]').forEach(item => {
        item.style.display = (filter === 'all' || item.dataset.cat === filter) ? '' : 'none';
      });
    });
  });
});

document.querySelectorAll('.artist-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.artist-card').forEach(c => c.classList.remove('selected-card'));
    card.classList.add('selected-card');
    document.getElementById('artistDetailName').textContent = card.dataset.name;
    document.getElementById('artistDetailListeners').textContent = card.dataset.listeners;
    document.getElementById('artistPlayBtn').dataset.index = card.dataset.index;
  });
});

document.querySelectorAll('.album-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.album-card').forEach(c => c.classList.remove('selected-card'));
    card.classList.add('selected-card');
    document.getElementById('albumDetailTitle').textContent = card.dataset.album;
    document.getElementById('albumDetailArtist').textContent = card.dataset.artist;
    document.getElementById('albumDetailMeta').innerHTML = card.dataset.meta;
    document.getElementById('albumPlayBtn').dataset.index = card.dataset.index;
  });
});

document.getElementById('searchInput').addEventListener('input', e => {
  const q = e.target.value.toLowerCase();
  document.querySelectorAll('.music-card, .track-row').forEach(item => {
    item.style.display = item.textContent.toLowerCase().includes(q) ? '' : 'none';
  });
});

renderQueue();