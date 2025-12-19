/* ===================== GLOBAL STATE ===================== */
const AppState = {
    songs: [],
    playlists: [],
    favorites: [],
    currentPlaylist: 'all',
    currentSongIndex: -1,
    isPlaying: false
};

/* ===================== DOM ===================== */
const el = {
    audio: document.getElementById('audioPlayer'),
    fileInput: document.getElementById('fileInput'),
    songList: document.getElementById('songList'),
    playBtn: document.getElementById('playPauseBtn'),
    prevBtn: document.getElementById('prevBtn'),
    nextBtn: document.getElementById('nextBtn'),
    seek: document.getElementById('seekBar'),
    volume: document.getElementById('volumeBar'),
    currentTime: document.getElementById('currentTime'),
    duration: document.getElementById('duration'),
    title: document.getElementById('currentSongTitle'),
    artist: document.getElementById('currentSongArtist'),
    playlistTitle: document.getElementById('currentPlaylistTitle'),
    songCount: document.getElementById('songCount'),
    modal: document.getElementById('playlistModal'),
    playlistName: document.getElementById('playlistNameInput'),
    createPlaylistBtn: document.getElementById('createPlaylistBtn'),
    confirmPlaylistBtn: document.getElementById('confirmPlaylistBtn'),
    cancelPlaylistBtn: document.getElementById('cancelPlaylistBtn'),
    customPlaylists: document.getElementById('customPlaylists')
};

/* ===================== INIT ===================== */
document.addEventListener('DOMContentLoaded', () => {
    el.audio.volume = 0.7;
    loadStorage();
    bindEvents();
    renderSongs();
});

/* ===================== STORAGE ===================== */
function saveStorage() {
    localStorage.setItem('musicPlayer', JSON.stringify({
        playlists: AppState.playlists,
        favorites: AppState.favorites
    }));
}

function loadStorage() {
    const data = JSON.parse(localStorage.getItem('musicPlayer'));
    if (!data) return;
    AppState.playlists = data.playlists || [];
    AppState.favorites = data.favorites || [];
    renderPlaylists();
}

/* ===================== EVENTS ===================== */
function bindEvents() {
    el.fileInput.addEventListener('change', loadFiles);
    el.playBtn.addEventListener('click', togglePlay);
    el.prevBtn.addEventListener('click', prevSong);
    el.nextBtn.addEventListener('click', nextSong);
    el.seek.addEventListener('input', seekAudio);
    el.volume.addEventListener('input', () => el.audio.volume = el.volume.value / 100);
    el.audio.addEventListener('timeupdate', updateProgress);
    el.audio.addEventListener('ended', nextSong);

    el.createPlaylistBtn.onclick = () => el.modal.classList.add('active');
    el.cancelPlaylistBtn.onclick = () => el.modal.classList.remove('active');
    el.confirmPlaylistBtn.onclick = createPlaylist;
}

/* ===================== FILE LOADING ===================== */
function loadFiles(e) {
    [...e.target.files].forEach(file => {
        if (!file.type.startsWith('audio')) return;

        AppState.songs.push({
            id: Date.now() + Math.random(),
            name: file.name.replace(/\.[^/.]+$/, ''),
            url: URL.createObjectURL(file),
            duration: 0
        });
    });
    renderSongs();
    e.target.value = '';
}

/* ===================== PLAYER ===================== */
function playSong(index) {
    const list = getSongs();
    if (!list[index]) return;

    AppState.currentSongIndex = index;
    el.audio.src = list[index].url;

    el.audio.play().catch(() => {});
    AppState.isPlaying = true;

    el.title.textContent = list[index].name;
    el.artist.textContent = 'Unknown Artist';
    updatePlayBtn();
    renderSongs();
}

function togglePlay() {
    if (AppState.currentSongIndex === -1) playSong(0);
    else if (AppState.isPlaying) {
        el.audio.pause();
        AppState.isPlaying = false;
    } else {
        el.audio.play().catch(() => {});
        AppState.isPlaying = true;
    }
    updatePlayBtn();
}

function nextSong() {
    const list = getSongs();
    if (!list.length) return;
    playSong((AppState.currentSongIndex + 1) % list.length);
}

function prevSong() {
    const list = getSongs();
    if (!list.length) return;
    playSong((AppState.currentSongIndex - 1 + list.length) % list.length);
}

/* ===================== UI ===================== */
function renderSongs() {
    const list = getSongs();
    el.songCount.textContent = `${list.length} songs`;
    el.songList.innerHTML = '';

    if (!list.length) {
        el.songList.innerHTML = `<div class="empty-state">No songs added</div>`;
        return;
    }

    list.forEach((song, i) => {
        const div = document.createElement('div');
        div.className = `song-item ${i === AppState.currentSongIndex ? 'playing' : ''}`;
        div.innerHTML = `<div>${song.name}</div>`;
        div.onclick = () => playSong(i);
        el.songList.appendChild(div);
    });
}

function updateProgress() {
    el.seek.value = (el.audio.currentTime / el.audio.duration) * 100 || 0;
    el.currentTime.textContent = format(el.audio.currentTime);
    el.duration.textContent = format(el.audio.duration);
}

function seekAudio() {
    el.audio.currentTime = (el.seek.value / 100) * el.audio.duration;
}

function updatePlayBtn() {
    el.playBtn.textContent = AppState.isPlaying ? '⏸' : '▶';
}

/* ===================== PLAYLISTS ===================== */
function createPlaylist() {
    const name = el.playlistName.value.trim();
    if (!name) return;

    AppState.playlists.push({ id: Date.now(), name, songs: [] });
    saveStorage();
    renderPlaylists();
    el.modal.classList.remove('active');
}

function renderPlaylists() {
    el.customPlaylists.innerHTML = '';
    AppState.playlists.forEach(p => {
        const d = document.createElement('div');
        d.className = 'playlist-item';
        d.textContent = p.name;
        d.onclick = () => switchPlaylist(p.id);
        el.customPlaylists.appendChild(d);
    });
}

function switchPlaylist(id) {
    AppState.currentPlaylist = id;
    AppState.currentSongIndex = -1;
    renderSongs();
}

/* ===================== HELPERS ===================== */
function getSongs() {
    if (AppState.currentPlaylist === 'all') return AppState.songs;
    return AppState.songs;
}

function format(s) {
    if (!s) return '0:00';
    return `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`;
}
