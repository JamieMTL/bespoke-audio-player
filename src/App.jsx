import React, {
  useState,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useCallback,
} from 'react';

// ============================================================================
// LIVE CONFIGURATION
// ============================================================================
const APP_TITLE = 'Bespoke Audio Player';
const GOOGLE_CLIENT_ID =
  '840329514248-277ar664d46lnhb0gk5blr4ebmv75red.apps.googleusercontent.com';
const DRIVE_API_KEY = 'AIzaSyAO34cfGB6Z1ohPXFI52Omq84MPDE1dASs';
const GAS_URL =
  'https://script.google.com/macros/s/AKfycbxhjTLHB31YXUwO7AOFHdwlMLBjru66CWATy7NppvteyM1VgDvlPONFZid2fyLbgirC/exec';
const SESSION_TOKEN_KEY = 'bap_google_id_token';
const LIBRARY_CACHE_KEY = 'bap_library_cache_v1';

// ============================================================================
// MATERIAL SYMBOLS (INLINE SVG ICONS)
// ============================================================================
const Icon = ({ name, className = 'w-5 h-5' }) => {
  const paths = {
    search: (
      <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
    ),
    library_music: (
      <path d="M20 2H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 5h-3v5.5a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1 2.5-2.5c.57 0 1.08.19 1.5.51V5h4v2zM4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6z" />
    ),
    auto_awesome: (
      <path d="M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5zM19 15l-1.25 2.75L15 19l2.75 1.25L19 23l1.25-2.75L23 19l-2.75-1.25L19 15z" />
    ),
    playlist_play: (
      <path d="M3 10h11v2H3v-2zm0-4h11v2H3V6zm0 8h7v2H3v-2zm13-1v8l6-4-6-4z" />
    ),
    playlist_add: (
      <path d="M14 10H3v2h11v-2zm0-4H3v2h11V6zm4 8v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zM3 16h7v-2H3v2z" />
    ),
    play_arrow: <path d="M8 5v14l11-7z" />,
    pause: <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />,
    skip_next: <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />,
    skip_previous: <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />,
    shuffle: (
      <path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z" />
    ),
    repeat: (
      <path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z" />
    ),
    repeat_one: (
      <path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zm-4-2V9h-1l-2 1v1h1.5v4H13z" />
    ),
    volume_up: (
      <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
    ),
    volume_off: (
      <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
    ),
    edit: (
      <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 0 0 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
    ),
    delete: (
      <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
    ),
    add: <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />,
    close: (
      <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
    ),
    check: <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />,
    movie: (
      <path d="M18 4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4h-4z" />
    ),
    music_note: (
      <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
    ),
    folder: (
      <path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" />
    ),
    lyrics: (
      <path d="M14 9c0-2.04 1.24-3.79 3-4.57V4c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v16l4-4h9c1.1 0 2-.9 2-2v-.43c-1.76-.78-3-2.53-3-4.57zm-8 2H4V9h2v2zm4 0H8V9h2v2zm0-4H4V5h6v2zm10 1.66V11c0 1.66-1.34 3-3 3s-3-1.34-3-3 1.34-3 3-3c.35 0 .69.07 1 .18V4h4v2h-2v2.66z" />
    ),
    arrow_upward: (
      <path d="M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z" />
    ),
    arrow_downward: (
      <path d="M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z" />
    ),
    public: (
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
    ),
    lock: (
      <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" />
    ),
    cleaning_services: (
      <path d="M16 11h-1V3c0-1.1-.9-2-2-2h-2c-1.1 0-2 .9-2 2v8H8c-2.76 0-5 2.24-5 5v7h18v-7c0-2.76-2.24-5-5-5zm3 10h-2v-3c0-.55-.45-1-1-1s-1 .45-1 1v3h-2v-3c0-.55-.45-1-1-1s-1 .45-1 1v3H9v-3c0-.55-.45-1-1-1s-1 .45-1 1v3H5v-5c0-1.65 1.35-3 3-3h8c1.65 0 3 1.35 3 3v5z" />
    ),
    logout: (
      <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z" />
    ),
    refresh: (
      <path d="M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z" />
    ),
    arrow_drop_down: <path d="M7 10l5 5 5-5z" />,
    filter_list: <path d="M10 18h4v-2h-4v2zM3 6v2h18V6H3zm3 7h12v-2H6v2z" />,
    subdirectory_arrow_right: (
      <path d="M19 15l-6 6-1.42-1.42L15.17 16H4V4h2v10h9.17l-3.59-3.58L13 9l6 6z" />
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      {paths[name] || paths.music_note}
    </svg>
  );
};

// ============================================================================
// HELPERS
// ============================================================================
const driveMediaUrl = (fileId) =>
  `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
    fileId
  )}?alt=media&key=${encodeURIComponent(DRIVE_API_KEY)}`;

const driveThumbnailUrl = (fileId, width = 200) =>
  `https://drive.google.com/thumbnail?id=${encodeURIComponent(
    fileId
  )}&sz=w${width}`;

let cachedFallbackArtworkUrl = null;
const getFallbackArtworkUrl = () => {
  if (cachedFallbackArtworkUrl !== null) return cachedFallbackArtworkUrl;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      cachedFallbackArtworkUrl = '';
      return '';
    }
    ctx.fillStyle = '#C4EED0';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#95D5B2';
    ctx.beginPath();
    ctx.arc(210, 46, 72, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#146C2E';
    ctx.beginPath();
    ctx.arc(104, 178, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(118, 66, 14, 112);
    ctx.fillRect(118, 66, 56, 22);
    cachedFallbackArtworkUrl = canvas.toDataURL('image/png');
    return cachedFallbackArtworkUrl;
  } catch {
    cachedFallbackArtworkUrl = '';
    return '';
  }
};

const formatTime = (sec) => {
  if (!sec || !Number.isFinite(sec)) return '0:00';
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem < 10 ? '0' : ''}${rem}`;
};

const getSongTitle = (song) =>
  song.displayTitle?.trim() ? song.displayTitle.trim() : song.filename;

const getGenreLabel = (song) =>
  song.folderPath && song.folderPath.length > 0
    ? song.folderPath.join(' / ')
    : 'Uncategorized';

const decodeJwtPayload = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      '='
    );
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
};

const isTokenFresh = (token) => {
  const payload = decodeJwtPayload(token);
  return Boolean(payload && Number(payload.exp || 0) * 1000 > Date.now() + 60000);
};

const decodeTokenEmail = (token) => {
  const payload = decodeJwtPayload(token);
  return String(payload?.email || '').trim().toLowerCase();
};

const loadLibraryCache = (expectedEmail) => {
  if (!expectedEmail) return null;
  try {
    const raw = localStorage.getItem(LIBRARY_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      !parsed.user ||
      String(parsed.email || '').trim().toLowerCase() !== expectedEmail
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
};

const saveLibraryCache = (data) => {
  try {
    localStorage.setItem(
      LIBRARY_CACHE_KEY,
      JSON.stringify({ ...data, cachedAt: Date.now() })
    );
  } catch {
    // Ignore storage quota or private browsing errors
  }
};

const daysSinceToday = (dateStr) => {
  if (!dateStr) return 0;
  const then = new Date(`${dateStr}T00:00:00Z`);
  const now = new Date();
  return Math.max(0, Math.floor((now.getTime() - then.getTime()) / 86400000));
};

const renderFormattedLine = (line) => {
  const tokens = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-[#0D3B1E]">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('*') && token.endsWith('*')) {
      return (
        <em key={idx} className="italic text-[#2C5E3B]">
          {token.slice(1, -1)}
        </em>
      );
    }
    return <span key={idx}>{token}</span>;
  });
};

function buildGenreTree(songs) {
  const rootMap = new Map();
  let uncategorizedCount = 0;

  songs.forEach((song) => {
    const path = song.folderPath || [];
    if (path.length === 0) {
      uncategorizedCount += 1;
      return;
    }
    const parentName = path[0];
    if (!rootMap.has(parentName)) {
      rootMap.set(parentName, {
        name: parentName,
        totalCount: 0,
        children: new Map(),
      });
    }
    const parentNode = rootMap.get(parentName);
    parentNode.totalCount += 1;

    if (path.length > 1) {
      const childLabel = path.slice(1).join(' / ');
      parentNode.children.set(
        childLabel,
        (parentNode.children.get(childLabel) || 0) + 1
      );
    }
  });

  const parents = Array.from(rootMap.values())
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((p) => ({
      name: p.name,
      totalCount: p.totalCount,
      children: Array.from(p.children.entries())
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([name, count]) => ({ name, count })),
    }));

  return { parents, uncategorizedCount };
}

// ============================================================================
// MAIN APPLICATION
// ============================================================================
export default function App() {
  // Auth & Session State
  const [idToken, setIdToken] = useState(() => {
    const saved = sessionStorage.getItem(SESSION_TOKEN_KEY);
    if (saved && isTokenFresh(saved)) return saved;
    sessionStorage.removeItem(SESSION_TOKEN_KEY);
    return null;
  });

  const initialCacheRef = useRef(undefined);
  if (initialCacheRef.current === undefined) {
    initialCacheRef.current = idToken
      ? loadLibraryCache(decodeTokenEmail(idToken))
      : null;
  }
  const initialCache = initialCacheRef.current;

  const [currentUser, setCurrentUser] = useState(
    () => initialCache?.user || null
  );
  const [loadingSession, setLoadingSession] = useState(false);
  const [authError, setAuthError] = useState('');

  // Library & Database State
  const [songs, setSongs] = useState(() => initialCache?.songs || []);
  const [playlists, setPlaylists] = useState(
    () => initialCache?.playlists || []
  );
  const [adminUsers, setAdminUsers] = useState(
    () => initialCache?.adminUsers || []
  );
  const [gcInfo, setGcInfo] = useState(() => initialCache?.gcInfo || null);
  const [refreshing, setRefreshing] = useState(false);

  // Navigation & Filter State
  const [activeNav, setActiveNav] = useState('all'); // 'all' | 'featured' | 'mine'
  const [selectedPlaylistId, setSelectedPlaylistId] = useState(null);
  // selectedPath: [] (All) | ['Uncategorized'] | [parent] | [parent, child]
  const [selectedPath, setSelectedPath] = useState([]);
  const [genreDropdownOpen, setGenreDropdownOpen] = useState(false);
  const [genreSearch, setGenreSearch] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Playback State
  const [currentSongId, setCurrentSongId] = useState(
    () => initialCache?.songs?.[0]?.id || null
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState('off'); // 'off' | 'all' | 'one'
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [failedPhotoIds, setFailedPhotoIds] = useState({});
  const [mobileShowLyrics, setMobileShowLyrics] = useState(false);

  // Modals & Snackbar State
  const [adminEditSong, setAdminEditSong] = useState(null);
  const [savingMetadata, setSavingMetadata] = useState(false);
  const [addToPlaylistSong, setAddToPlaylistSong] = useState(null);
  const [playlistModal, setPlaylistModal] = useState(null);
  const [gcModalOpen, setGcModalOpen] = useState(false);
  const [snackbar, setSnackbar] = useState(null);

  const audioRef = useRef(null);
  const videoRef = useRef(null);
  const shouldAutoPlayRef = useRef(false);
  const googleBtnRef = useRef(null);
  const genreDropdownRef = useRef(null);
  const mediaActionsRef = useRef({});

  const isAdmin = Boolean(currentUser?.isAdmin);

  const showToast = useCallback((message) => {
    setSnackbar({ id: Date.now(), message });
  }, []);

  const markPhotoFailed = useCallback((songId) => {
    setFailedPhotoIds((prev) =>
      prev[songId] ? prev : { ...prev, [songId]: true }
    );
  }, []);

  useEffect(() => {
    if (!snackbar) return;
    const t = setTimeout(() => setSnackbar(null), 3500);
    return () => clearTimeout(t);
  }, [snackbar]);

  // Keep client-side instant-boot cache synchronized
  useEffect(() => {
    if (!currentUser?.email) return;
    saveLibraryCache({
      email: currentUser.email,
      user: currentUser,
      songs,
      playlists,
      adminUsers,
      gcInfo,
    });
  }, [currentUser, songs, playlists, adminUsers, gcInfo]);

  // Close genre dropdown on outside click (desktop)
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        genreDropdownRef.current &&
        !genreDropdownRef.current.contains(e.target)
      ) {
        setGenreDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // --------------------------------------------------------------------------
  // GATEKEEPER API HELPER (Uses text/plain to avoid Apps Script CORS preflight)
  // --------------------------------------------------------------------------
  const callGatekeeper = useCallback(
    async (action, payload = {}, overrideToken = null) => {
      const tokenToUse = overrideToken || idToken;
      const res = await fetch(GAS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action, idToken: tokenToUse, ...payload }),
      });

      const data = await res.json();
      if (!data.ok) {
        if (
          data.error &&
          data.error.toLowerCase().includes('unauthorized')
        ) {
          sessionStorage.removeItem(SESSION_TOKEN_KEY);
          setIdToken(null);
          setCurrentUser(null);
          setAuthError('Your Google session expired. Please sign in again.');
        }
        throw new Error(data.error || 'Request failed');
      }
      return data;
    },
    [idToken]
  );

  // --------------------------------------------------------------------------
  // INITIALIZE SESSION (INSTANT CACHE HYDRATION + BACKGROUND SERVER SYNC)
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!idToken) return;
    let cancelled = false;

    const cached = loadLibraryCache(decodeTokenEmail(idToken));
    if (cached) {
      setCurrentUser((prev) => prev || cached.user);
      setSongs((prev) => (prev.length > 0 ? prev : cached.songs || []));
      setPlaylists((prev) =>
        prev.length > 0 ? prev : cached.playlists || []
      );
      setAdminUsers((prev) =>
        prev.length > 0 ? prev : cached.adminUsers || []
      );
      setGcInfo((prev) => prev || cached.gcInfo || null);
      if (cached.songs && cached.songs.length > 0) {
        setCurrentSongId((prev) => prev || cached.songs[0].id);
      }
      setLoadingSession(false);
    } else {
      setLoadingSession(true);
    }

    const loadSession = async () => {
      setAuthError('');
      if (cached) setRefreshing(true);
      try {
        const data = await callGatekeeper('init', {}, idToken);
        if (cancelled) return;
        setCurrentUser(data.user);
        setSongs(data.songs || []);
        setPlaylists(data.playlists || []);
        setAdminUsers(data.adminUsers || []);
        setGcInfo(data.gcResult || null);
        if (data.songs && data.songs.length > 0) {
          setCurrentSongId((prev) =>
            prev && data.songs.some((s) => s.id === prev)
              ? prev
              : data.songs[0].id
          );
        }
      } catch (err) {
        if (!cancelled && !cached) {
          setAuthError(err.message || 'Unable to connect to the database.');
        } else if (!cancelled && cached) {
          showToast(err.message || 'Unable to sync latest library updates.');
        }
      } finally {
        if (!cancelled) {
          setLoadingSession(false);
          setRefreshing(false);
        }
      }
    };

    loadSession();
    return () => {
      cancelled = true;
    };
  }, [idToken, callGatekeeper, showToast]);

  // --------------------------------------------------------------------------
  // RENDER GOOGLE SIGN-IN BUTTON WHEN SIGNED OUT
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (idToken) return;
    let cancelled = false;

    const initGoogleButton = () => {
      if (cancelled || !googleBtnRef.current) return false;
      if (!window.google?.accounts?.id) return false;

      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response) => {
          if (response?.credential) {
            sessionStorage.setItem(SESSION_TOKEN_KEY, response.credential);
            setAuthError('');
            setIdToken(response.credential);
          }
        },
      });

      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'filled_blue',
        size: 'large',
        shape: 'pill',
        text: 'signin_with',
        width: 280,
      });
      return true;
    };

    if (!initGoogleButton()) {
      const interval = setInterval(() => {
        if (initGoogleButton()) clearInterval(interval);
      }, 150);
      return () => {
        cancelled = true;
        clearInterval(interval);
      };
    }

    return () => {
      cancelled = true;
    };
  }, [idToken]);

  const handleSignOut = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute('src');
      audioRef.current.dataset.songId = '';
      audioRef.current.load();
    }
    if (videoRef.current) {
      videoRef.current.pause();
    }
    window.google?.accounts?.id?.disableAutoSelect();
    sessionStorage.removeItem(SESSION_TOKEN_KEY);
    localStorage.removeItem(LIBRARY_CACHE_KEY);
    setIdToken(null);
    setCurrentUser(null);
    setSongs([]);
    setPlaylists([]);
    setAdminUsers([]);
    setGcInfo(null);
    setIsPlaying(false);
    setCurrentSongId(null);
  };

  // --------------------------------------------------------------------------
  // HIERARCHICAL GENRE TREE (MODE 1) & SEARCH FILTERING
  // --------------------------------------------------------------------------
  const genreTree = useMemo(() => buildGenreTree(songs), [songs]);

  const activeParentName =
    selectedPath.length > 0 ? selectedPath[0] : null;
  const activeChildName =
    selectedPath.length > 1 ? selectedPath[1] : null;

  const activeParentNode = useMemo(() => {
    if (!activeParentName || activeParentName === 'Uncategorized') {
      return null;
    }
    return genreTree.parents.find((p) => p.name === activeParentName) || null;
  }, [genreTree, activeParentName]);

  const filteredTreeParents = useMemo(() => {
    const q = genreSearch.trim().toLowerCase();
    if (!q) return genreTree.parents;
    return genreTree.parents
      .map((p) => {
        const parentMatches = p.name.toLowerCase().includes(q);
        const matchingChildren = p.children.filter((c) =>
          c.name.toLowerCase().includes(q)
        );
        if (parentMatches) return p;
        if (matchingChildren.length > 0) {
          return { ...p, children: matchingChildren };
        }
        return null;
      })
      .filter(Boolean);
  }, [genreTree, genreSearch]);

  const selectGenrePath = (path) => {
    setSelectedPath(path);
    setGenreDropdownOpen(false);
    setGenreSearch('');
  };

  const getDropdownChipLabel = () => {
    if (selectedPath.length === 0) {
      return `Genre: All (${songs.length})`;
    }
    if (selectedPath.length === 1) {
      return selectedPath[0];
    }
    return `${selectedPath[0]} › ${selectedPath[1]}`;
  };

  const filteredAllSongs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return songs.filter((song) => {
      const path = song.folderPath || [];
      if (selectedPath.length === 1) {
        if (selectedPath[0] === 'Uncategorized') {
          if (path.length > 0) return false;
        } else if (path[0] !== selectedPath[0]) {
          return false;
        }
      } else if (selectedPath.length === 2) {
        const childLabel = path.slice(1).join(' / ');
        if (path[0] !== selectedPath[0] || childLabel !== selectedPath[1]) {
          return false;
        }
      }

      if (!q) return true;
      const haystack = [
        song.displayTitle,
        song.filename,
        song.artist,
        getGenreLabel(song),
        song.lyrics,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [songs, selectedPath, searchQuery]);

  const featuredPlaylists = useMemo(
    () => playlists.filter((p) => p.isFeatured),
    [playlists]
  );

  const myPlaylists = useMemo(
    () =>
      playlists.filter(
        (p) =>
          currentUser &&
          p.ownerEmail?.toLowerCase() === currentUser.email.toLowerCase()
      ),
    [playlists, currentUser]
  );

  const activePlaylist = useMemo(
    () => playlists.find((p) => p.id === selectedPlaylistId) || null,
    [playlists, selectedPlaylistId]
  );

  const displayedSongs = useMemo(() => {
    if (activeNav === 'all' || !activePlaylist) {
      return filteredAllSongs;
    }
    const q = searchQuery.trim().toLowerCase();
    return activePlaylist.songIds
      .map((id) => songs.find((s) => s.id === id))
      .filter(Boolean)
      .filter((song) => {
        if (!q) return true;
        return [
          song.displayTitle,
          song.filename,
          song.artist,
          getGenreLabel(song),
          song.lyrics,
        ]
          .join(' ')
          .toLowerCase()
          .includes(q);
      });
  }, [activeNav, activePlaylist, filteredAllSongs, songs, searchQuery]);

  const currentSong = useMemo(() => {
    if (songs.length === 0) return null;
    return songs.find((s) => s.id === currentSongId) || songs[0];
  }, [songs, currentSongId]);

  const canEditActivePlaylist =
    Boolean(activePlaylist) &&
    Boolean(currentUser) &&
    (activePlaylist.ownerEmail.toLowerCase() ===
      currentUser.email.toLowerCase() ||
      isAdmin);

  // --------------------------------------------------------------------------
  // REAL AUDIO / VIDEO PLAYBACK ENGINE + MEDIA SESSION API
  // --------------------------------------------------------------------------
  const getActiveMediaEl = useCallback(
    () => (currentSong?.type === 'mp4' ? videoRef.current : audioRef.current),
    [currentSong?.type]
  );

  const syncMediaPositionState = useCallback((el) => {
    if (
      !('mediaSession' in navigator) ||
      typeof navigator.mediaSession.setPositionState !== 'function' ||
      !el
    ) {
      return;
    }
    const dur = el.duration;
    if (!Number.isFinite(dur) || dur <= 0) return;
    const pos = Math.min(Math.max(0, el.currentTime || 0), dur);
    const rate =
      Number.isFinite(el.playbackRate) && el.playbackRate > 0
        ? el.playbackRate
        : 1;
    try {
      navigator.mediaSession.setPositionState({
        duration: dur,
        playbackRate: rate,
        position: pos,
      });
    } catch {
      // Ignore unsupported states
    }
  }, []);

  useEffect(() => {
    [audioRef.current, videoRef.current].forEach((el) => {
      if (!el) return;
      el.muted = isMuted;
      el.volume = isMuted ? 0 : volume;
    });
  }, [volume, isMuted, currentSong?.id, currentSong?.type]);

  // Keep a single persistent <audio> element synchronized for .mp3 tracks
  // (avoids remounting DOM nodes so Android Chrome preserves background playback)
  useLayoutEffect(() => {
    const audioEl = audioRef.current;
    if (!audioEl) return;

    if (!currentSong || currentSong.type !== 'mp3') {
      if (audioEl.getAttribute('src')) {
        audioEl.pause();
        audioEl.removeAttribute('src');
        audioEl.dataset.songId = '';
        audioEl.load();
      }
      return;
    }

    if (audioEl.dataset.songId !== currentSong.id) {
      audioEl.dataset.songId = currentSong.id;
      audioEl.src = driveMediaUrl(currentSong.id);
      if (shouldAutoPlayRef.current) {
        shouldAutoPlayRef.current = false;
        audioEl.play().catch((err) => {
          if (err?.name !== 'AbortError') {
            showToast('Unable to start playback. Check Drive file sharing.');
          }
        });
      }
    }
  }, [currentSong?.id, currentSong?.type, showToast]);

  const activateSong = useCallback(
    (song, autoPlay = true) => {
      if (!song) return;
      shouldAutoPlayRef.current = autoPlay;
      setCurrentTime(0);
      setDuration(0);
      setCurrentSongId(song.id);

      if ('mediaSession' in navigator) {
        try {
          navigator.mediaSession.setPositionState();
        } catch {}
      }

      if (song.type === 'mp3') {
        if (videoRef.current && !videoRef.current.paused) {
          videoRef.current.pause();
        }
        const audioEl = audioRef.current;
        if (audioEl) {
          audioEl.dataset.songId = song.id;
          audioEl.src = driveMediaUrl(song.id);
          audioEl.muted = isMuted;
          audioEl.volume = isMuted ? 0 : volume;
          if (autoPlay) {
            shouldAutoPlayRef.current = false;
            if ('mediaSession' in navigator) {
              navigator.mediaSession.playbackState = 'playing';
            }
            const playPromise = audioEl.play();
            if (playPromise && typeof playPromise.catch === 'function') {
              playPromise.catch((err) => {
                if (err?.name !== 'AbortError') {
                  showToast(
                    'Unable to start playback. Check Drive file sharing.'
                  );
                }
              });
            }
          }
        }
      } else {
        const audioEl = audioRef.current;
        if (audioEl) {
          audioEl.pause();
          audioEl.removeAttribute('src');
          audioEl.dataset.songId = '';
          audioEl.load();
        }
      }
    },
    [isMuted, volume, showToast]
  );

  const togglePlayPause = useCallback(() => {
    const el = getActiveMediaEl();
    if (!el || !currentSong) return;
    if (el.paused) {
      el.play().catch((err) => {
        if (err?.name !== 'AbortError') {
          showToast('Unable to start playback. Check Drive file sharing.');
        }
      });
    } else {
      el.pause();
    }
  }, [getActiveMediaEl, currentSong, showToast]);

  const handleSelectSong = useCallback(
    (song) => {
      if (!song) return;
      if (currentSong && song.id === currentSong.id) {
        togglePlayPause();
        return;
      }
      activateSong(song, true);
    },
    [currentSong, togglePlayPause, activateSong]
  );

  const handleNext = useCallback(
    (fromEnded = false) => {
      const queue = displayedSongs.length > 0 ? displayedSongs : songs;
      if (queue.length === 0 || !currentSong) return;

      if (fromEnded && repeatMode === 'one') {
        const el = getActiveMediaEl();
        if (el) {
          el.currentTime = 0;
          el.play().catch(() => {});
        }
        return;
      }

      if (shuffle && queue.length > 1) {
        const candidates = queue.filter((s) => s.id !== currentSong.id);
        const randomSong =
          candidates[Math.floor(Math.random() * candidates.length)];
        activateSong(randomSong, true);
        return;
      }

      const idx = queue.findIndex((s) => s.id === currentSong.id);
      const nextIdx = idx + 1;
      if (nextIdx < queue.length) {
        activateSong(queue[nextIdx], true);
      } else if (repeatMode === 'all') {
        activateSong(queue[0], true);
      } else {
        setIsPlaying(false);
        if ('mediaSession' in navigator) {
          navigator.mediaSession.playbackState = 'paused';
        }
      }
    },
    [
      displayedSongs,
      songs,
      currentSong,
      repeatMode,
      shuffle,
      getActiveMediaEl,
      activateSong,
    ]
  );

  const handlePrev = useCallback(() => {
    const el = getActiveMediaEl();
    if (el && el.currentTime > 4) {
      el.currentTime = 0;
      setCurrentTime(0);
      syncMediaPositionState(el);
      return;
    }
    const queue = displayedSongs.length > 0 ? displayedSongs : songs;
    if (queue.length === 0 || !currentSong) return;
    const idx = queue.findIndex((s) => s.id === currentSong.id);
    const prevIdx = idx <= 0 ? queue.length - 1 : idx - 1;
    activateSong(queue[prevIdx], true);
  }, [
    getActiveMediaEl,
    syncMediaPositionState,
    displayedSongs,
    songs,
    currentSong,
    activateSong,
  ]);

  const handleMediaLoaded = (e) => {
    const el = e.currentTarget;
    el.muted = isMuted;
    el.volume = isMuted ? 0 : volume;
    setDuration(el.duration || 0);
    syncMediaPositionState(el);
    if (shouldAutoPlayRef.current) {
      shouldAutoPlayRef.current = false;
      el.play().catch(() => {});
    }
  };

  // Sync Media Session Metadata (title, artist, album, - photo artwork)
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;

    if (!currentSong) {
      try {
        navigator.mediaSession.metadata = null;
        navigator.mediaSession.playbackState = 'none';
      } catch {}
      return;
    }

    if ('MediaMetadata' in window) {
      const photoUrl =
        currentSong.type === 'mp3' &&
        currentSong.photoFileId &&
        !failedPhotoIds[currentSong.id]
          ? driveThumbnailUrl(currentSong.photoFileId, 512)
          : '';
      const fallbackUrl = !photoUrl ? getFallbackArtworkUrl() : '';

      const artwork = photoUrl
        ? [{ src: photoUrl }]
        : fallbackUrl
        ? [{ src: fallbackUrl, sizes: '256x256', type: 'image/png' }]
        : [];

      try {
        navigator.mediaSession.metadata = new window.MediaMetadata({
          title: getSongTitle(currentSong),
          artist: currentSong.artist?.trim() || getGenreLabel(currentSong),
          album: activePlaylist ? activePlaylist.name : APP_TITLE,
          artwork,
        });
      } catch {
        // Ignore browsers without full MediaMetadata support
      }
    }
  }, [currentSong, activePlaylist?.name, failedPhotoIds]);

  // Sync Media Session Playback State
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.playbackState = !currentSong
        ? 'none'
        : isPlaying
        ? 'playing'
        : 'paused';
    } catch {}
  }, [currentSong?.id, isPlaying]);

  // Keep latest handlers in ref so lock-screen controls never go stale or flicker
  mediaActionsRef.current = {
    play: () => {
      const el = getActiveMediaEl();
      if (!el || !currentSong) return;
      el.play().catch((err) => {
        if (err?.name !== 'AbortError') {
          showToast('Unable to start playback. Check Drive file sharing.');
        }
      });
    },
    pause: () => {
      const el = getActiveMediaEl();
      if (!el) return;
      el.pause();
    },
    prev: () => handlePrev(),
    next: () => handleNext(false),
    seekTo: (details) => {
      const el = getActiveMediaEl();
      if (!el || typeof details?.seekTime !== 'number') return;
      const maxDur = Number.isFinite(el.duration)
        ? el.duration
        : details.seekTime;
      const targetTime = Math.max(0, Math.min(details.seekTime, maxDur));
      if (details.fastSeek && typeof el.fastSeek === 'function') {
        el.fastSeek(targetTime);
      } else {
        el.currentTime = targetTime;
      }
      setCurrentTime(targetTime);
      syncMediaPositionState(el);
    },
    seekBackward: (details) => {
      const el = getActiveMediaEl();
      if (!el) return;
      const offset = details?.seekOffset || 10;
      const targetTime = Math.max(0, (el.currentTime || 0) - offset);
      el.currentTime = targetTime;
      setCurrentTime(targetTime);
      syncMediaPositionState(el);
    },
    seekForward: (details) => {
      const el = getActiveMediaEl();
      if (!el) return;
      const offset = details?.seekOffset || 10;
      const maxDur = Number.isFinite(el.duration)
        ? el.duration
        : (el.currentTime || 0) + offset;
      const targetTime = Math.min(maxDur, (el.currentTime || 0) + offset);
      el.currentTime = targetTime;
      setCurrentTime(targetTime);
      syncMediaPositionState(el);
    },
    stop: () => {
      const el = getActiveMediaEl();
      if (!el) return;
      el.pause();
      el.currentTime = 0;
      setCurrentTime(0);
      setIsPlaying(false);
    },
  };

  // Register Media Session Action Handlers for lock-screen / notification controls
  useEffect(() => {
    if (!('mediaSession' in navigator) || !currentUser) return;
    const actions = [
      ['play', (d) => mediaActionsRef.current.play?.(d)],
      ['pause', (d) => mediaActionsRef.current.pause?.(d)],
      ['previoustrack', (d) => mediaActionsRef.current.prev?.(d)],
      ['nexttrack', (d) => mediaActionsRef.current.next?.(d)],
      ['seekto', (d) => mediaActionsRef.current.seekTo?.(d)],
      ['seekbackward', (d) => mediaActionsRef.current.seekBackward?.(d)],
      ['seekforward', (d) => mediaActionsRef.current.seekForward?.(d)],
      ['stop', (d) => mediaActionsRef.current.stop?.(d)],
    ];

    actions.forEach(([action, handler]) => {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // Ignore unsupported action types on specific browsers
      }
    });

    return () => {
      actions.forEach(([action]) => {
        try {
          navigator.mediaSession.setActionHandler(action, null);
        } catch {}
      });
      try {
        navigator.mediaSession.metadata = null;
        navigator.mediaSession.playbackState = 'none';
      } catch {}
    };
  }, [Boolean(currentUser)]);

  // --------------------------------------------------------------------------
  // ACTIONS PERSISTED TO APPS SCRIPT GATEKEEPER
  // --------------------------------------------------------------------------
  const handleRefreshLibrary = async () => {
    setRefreshing(true);
    try {
      const data = await callGatekeeper('refreshLibrary');
      setSongs(data.songs || []);
      setFailedPhotoIds({});
      showToast(`Library synced (${(data.songs || []).length} tracks found)`);
    } catch (err) {
      showToast(err.message);
    } finally {
      setRefreshing(false);
    }
  };

  const handleSaveMetadata = async (updated) => {
    setSavingMetadata(true);
    try {
      await callGatekeeper('saveSongMetadata', { song: updated });
      setSongs((prev) =>
        prev.map((s) => (s.id === updated.id ? { ...s, ...updated } : s))
      );
      setAdminEditSong(null);
      showToast('Saved track metadata & lyrics');
    } catch (err) {
      showToast(err.message);
    } finally {
      setSavingMetadata(false);
    }
  };

  const handleToggleFeatured = async (playlistId) => {
    if (!isAdmin) return;
    const prevList = playlists;
    setPlaylists((prev) =>
      prev.map((pl) =>
        pl.id === playlistId ? { ...pl, isFeatured: !pl.isFeatured } : pl
      )
    );
    try {
      const res = await callGatekeeper('toggleFeatured', { playlistId });
      showToast(
        res.isFeatured
          ? 'Shared with everyone in Featured Playlists'
          : 'Removed from Featured Playlists'
      );
    } catch (err) {
      setPlaylists(prevList);
      showToast(err.message);
    }
  };

  const handleSavePlaylistModal = async (name) => {
    const trimmed = name.trim();
    if (!trimmed) return;

    try {
      if (playlistModal.mode === 'create') {
        const res = await callGatekeeper('createPlaylist', { name: trimmed });
        setPlaylists((prev) => [res.playlist, ...prev]);
        setActiveNav('mine');
        setSelectedPlaylistId(res.playlist.id);
        showToast(`Created playlist "${trimmed}"`);
      } else if (playlistModal.mode === 'rename' && playlistModal.playlist) {
        const plId = playlistModal.playlist.id;
        await callGatekeeper('renamePlaylist', {
          playlistId: plId,
          name: trimmed,
        });
        setPlaylists((prev) =>
          prev.map((p) => (p.id === plId ? { ...p, name: trimmed } : p))
        );
        showToast(`Renamed playlist to "${trimmed}"`);
      }
      setPlaylistModal(null);
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDeletePlaylist = async (pl) => {
    const prevList = playlists;
    setPlaylists((prev) => prev.filter((p) => p.id !== pl.id));
    if (selectedPlaylistId === pl.id) setSelectedPlaylistId(null);
    try {
      await callGatekeeper('deletePlaylist', { playlistId: pl.id });
      showToast(`Deleted "${pl.name}"`);
    } catch (err) {
      setPlaylists(prevList);
      showToast(err.message);
    }
  };

  const persistPlaylistSongs = async (playlistId, nextSongIds, toastMsg) => {
    const prevList = playlists;
    setPlaylists((prev) =>
      prev.map((p) =>
        p.id === playlistId ? { ...p, songIds: nextSongIds } : p
      )
    );
    try {
      await callGatekeeper('updatePlaylistSongs', {
        playlistId,
        songIds: nextSongIds,
      });
      if (toastMsg) showToast(toastMsg);
    } catch (err) {
      setPlaylists(prevList);
      showToast(err.message);
    }
  };

  const handleAddSongToPlaylist = (playlistId, songId) => {
    const pl = playlists.find((p) => p.id === playlistId);
    if (!pl || pl.songIds.includes(songId)) return;
    setAddToPlaylistSong(null);
    persistPlaylistSongs(
      playlistId,
      [...pl.songIds, songId],
      `Added to "${pl.name}"`
    );
  };

  const handleReorderTrack = (playlistId, index, direction) => {
    const pl = playlists.find((p) => p.id === playlistId);
    if (!pl) return;
    const nextIds = [...pl.songIds];
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= nextIds.length) return;
    [nextIds[index], nextIds[targetIdx]] = [nextIds[targetIdx], nextIds[index]];
    persistPlaylistSongs(playlistId, nextIds);
  };

  const handleRemoveTrackFromPlaylist = (playlistId, songId) => {
    const pl = playlists.find((p) => p.id === playlistId);
    if (!pl) return;
    persistPlaylistSongs(
      playlistId,
      pl.songIds.filter((id) => id !== songId),
      'Removed track from playlist'
    );
  };

  const handleRunGcNow = async () => {
    try {
      const res = await callGatekeeper('runGcNow');
      setGcInfo(res.gcResult);
      setAdminUsers(res.adminUsers || []);
      showToast(
        res.gcResult.removedCount > 0
          ? `Removed ${res.gcResult.removedCount} inactive account(s) (>60 days)`
          : '60-Day GC check complete: 0 inactive accounts found'
      );
    } catch (err) {
      showToast(err.message);
    }
  };

  // --------------------------------------------------------------------------
  // SIGN-IN SCREEN
  // --------------------------------------------------------------------------
  if (!idToken) {
    return (
      <div className="min-h-screen bg-[#F7FBF2] text-[#181D18] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-[28px] border border-[#DDE5D9] shadow-sm p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#C4EED0] text-[#072711] flex items-center justify-center mx-auto mb-5">
            <Icon name="library_music" className="w-9 h-9" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">{APP_TITLE}</h1>
          <p className="text-sm text-[#414940] mt-2 leading-relaxed">
            Sign in with your Google account to listen to music, view lyrics,
            and sync your personal playlists across devices.
          </p>

          {authError && (
            <div className="mt-4 p-3 rounded-2xl bg-[#FFDAD6] text-[#BA1A1A] text-xs font-medium">
              {authError}
            </div>
          )}

          <div className="mt-7 flex justify-center min-h-[44px]">
            <div ref={googleBtnRef} />
          </div>

          <p className="text-xs text-[#6B7369] mt-6">
            <a
              href="./privacy.html"
              className="underline hover:text-[#146C2E]"
            >
              Privacy Policy
            </a>{' '}
            • Inactive listener accounts are automatically removed after 60
            days.
          </p>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // LOADING SESSION SCREEN
  // --------------------------------------------------------------------------
  if (loadingSession || !currentUser) {
    return (
      <div className="min-h-screen bg-[#F7FBF2] text-[#181D18] flex flex-col items-center justify-center p-4 gap-4">
        <div className="w-14 h-14 rounded-2xl bg-[#C4EED0] text-[#072711] flex items-center justify-center animate-pulse">
          <Icon name="library_music" className="w-8 h-8" />
        </div>
        {authError ? (
          <div className="max-w-md text-center space-y-3">
            <p className="text-sm text-[#BA1A1A] font-medium">{authError}</p>
            <button
              onClick={handleSignOut}
              className="px-5 py-2.5 rounded-full bg-[#146C2E] text-white text-sm font-medium cursor-pointer"
            >
              Return to Sign In
            </button>
          </div>
        ) : (
          <p className="text-sm text-[#414940] font-medium">
            Loading your Shared Drive library &amp; playlists...
          </p>
        )}
      </div>
    );
  }

  const showPhoto =
    currentSong &&
    currentSong.type === 'mp3' &&
    currentSong.photoFileId &&
    !failedPhotoIds[currentSong.id];

  // --------------------------------------------------------------------------
  // MAIN MATERIAL DESIGN 3 PLAYER
  // --------------------------------------------------------------------------
  return (
    <div className="h-screen flex flex-col bg-[#F7FBF2] text-[#181D18] overflow-hidden select-none">
      {/* PERSISTENT BACKGROUND AUDIO ELEMENT FOR .MP3 TRACKS */}
      <audio
        ref={audioRef}
        preload="auto"
        onLoadedMetadata={handleMediaLoaded}
        onTimeUpdate={(e) => {
          if (currentSong?.type === 'mp3') {
            setCurrentTime(e.currentTarget.currentTime || 0);
          }
        }}
        onPlay={(e) => {
          if (currentSong?.type !== 'mp3') return;
          setIsPlaying(true);
          if ('mediaSession' in navigator) {
            navigator.mediaSession.playbackState = 'playing';
          }
          syncMediaPositionState(e.currentTarget);
        }}
        onPause={(e) => {
          if (currentSong?.type !== 'mp3') return;
          setIsPlaying(false);
          if ('mediaSession' in navigator) {
            navigator.mediaSession.playbackState = 'paused';
          }
          syncMediaPositionState(e.currentTarget);
        }}
        onSeeked={(e) => {
          if (currentSong?.type === 'mp3') {
            syncMediaPositionState(e.currentTarget);
          }
        }}
        onRateChange={(e) => {
          if (currentSong?.type === 'mp3') {
            syncMediaPositionState(e.currentTarget);
          }
        }}
        onEnded={() => {
          if (currentSong?.type === 'mp3') {
            handleNext(true);
          }
        }}
        onError={(e) => {
          if (
            currentSong?.type === 'mp3' &&
            e.currentTarget.getAttribute('src')
          ) {
            showToast('Unable to stream this audio file from Google Drive.');
          }
        }}
      />

      {/* MAIN ROW */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* DESKTOP LEFT NAVIGATION DRAWER */}
        <aside className="hidden md:flex flex-col w-68 shrink-0 bg-[#F1F6EC] border-r border-[#DDE5D9] p-3">
          {/* Brand */}
          <div className="flex items-center gap-3 px-3 py-2.5 mb-3">
            <div className="w-10 h-10 rounded-2xl bg-[#146C2E] text-white flex items-center justify-center shadow-sm">
              <Icon name="library_music" className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-[15px] leading-tight truncate">
                {APP_TITLE}
              </div>
              <div className="text-[11px] text-[#414940] flex items-center gap-1 mt-0.5">
                <Icon name="folder" className="w-3 h-3 text-[#146C2E]" />
                <span className="truncate">Shared Drive Music</span>
              </div>
            </div>
          </div>

          {/* Primary M3 Nav */}
          <nav className="space-y-1">
            {[
              { id: 'all', label: 'All Music', icon: 'library_music' },
              {
                id: 'featured',
                label: 'Featured Playlists',
                icon: 'auto_awesome',
              },
              { id: 'mine', label: 'My Playlists', icon: 'playlist_play' },
            ].map((item) => {
              const active = activeNav === item.id && !selectedPlaylistId;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveNav(item.id);
                    setSelectedPlaylistId(null);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-full text-sm font-medium transition cursor-pointer ${
                    active
                      ? 'bg-[#C4EED0] text-[#072711]'
                      : 'text-[#414940] hover:bg-[#E5ECE0]'
                  }`}
                >
                  <Icon name={item.icon} className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Synced Playlists Quick List */}
          <div className="mt-5 pt-4 border-t border-[#DDE5D9] flex-1 overflow-y-auto px-1">
            <div className="flex items-center justify-between px-2 mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5B6359]">
                Playlists
              </span>
              <button
                onClick={() => setPlaylistModal({ mode: 'create' })}
                title="Create new private playlist"
                className="p-1 rounded-full hover:bg-[#DDE5D9] text-[#146C2E] cursor-pointer"
              >
                <Icon name="add" className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-0.5">
              {[...featuredPlaylists, ...myPlaylists]
                .filter(
                  (pl, idx, arr) =>
                    arr.findIndex((x) => x.id === pl.id) === idx
                )
                .map((pl) => {
                  const isOpen = selectedPlaylistId === pl.id;
                  return (
                    <button
                      key={pl.id}
                      onClick={() => {
                        setActiveNav(pl.isFeatured ? 'featured' : 'mine');
                        setSelectedPlaylistId(pl.id);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-full text-xs text-left transition cursor-pointer ${
                        isOpen
                          ? 'bg-[#D3E8D4] text-[#072711] font-semibold'
                          : 'text-[#414940] hover:bg-[#E5ECE0]'
                      }`}
                    >
                      <Icon
                        name={pl.isFeatured ? 'public' : 'lock'}
                        className="w-3.5 h-3.5 shrink-0 text-[#146C2E]"
                      />
                      <span className="truncate flex-1">{pl.name}</span>
                      <span className="text-[10px] opacity-70">
                        {pl.songIds.length}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Account Card */}
          <div className="mt-3 pt-3 border-t border-[#DDE5D9]">
            <div className="bg-white rounded-2xl p-3 border border-[#DDE5D9]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#146C2E] text-white flex items-center justify-center text-xs font-semibold shrink-0">
                  {currentUser.displayName
                    .split(' ')
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold truncate">
                    {currentUser.displayName}
                  </div>
                  <div className="mt-0.5">
                    <span
                      className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-medium ${
                        isAdmin
                          ? 'bg-[#C4EED0] text-[#072711]'
                          : 'bg-[#EBF1E6] text-[#414940]'
                      }`}
                    >
                      {currentUser.role}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-2.5 flex items-center gap-1.5">
                {isAdmin && (
                  <button
                    onClick={() => setGcModalOpen(true)}
                    className="flex-1 py-1.5 px-2.5 rounded-full bg-[#EBF1E6] hover:bg-[#DDE5D9] text-[11px] font-medium text-[#181D18] flex items-center justify-center gap-1 cursor-pointer transition"
                  >
                    <Icon name="cleaning_services" className="w-3.5 h-3.5" />
                    Users &amp; 60d GC
                  </button>
                )}
                <button
                  onClick={handleSignOut}
                  title="Sign out"
                  className={`${
                    isAdmin ? '' : 'flex-1 justify-center gap-1.5 px-3'
                  } p-1.5 rounded-full bg-[#EBF1E6] hover:bg-[#FFDAD6] hover:text-[#BA1A1A] text-[#414940] text-[11px] font-medium flex items-center cursor-pointer transition`}
                >
                  <Icon name="logout" className="w-3.5 h-3.5" />
                  {!isAdmin && <span>Sign out</span>}
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* CENTER WORKSPACE */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* TOP BAR */}
          <header className="px-4 md:px-6 pt-3 pb-2 flex items-center gap-3 shrink-0">
            <div className="md:hidden w-9 h-9 rounded-xl bg-[#146C2E] text-white flex items-center justify-center shrink-0">
              <Icon name="library_music" className="w-5 h-5" />
            </div>

            {/* Pill Search Bar */}
            <div className="flex-1 max-w-2xl bg-[#EBF1E6] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#146C2E] rounded-full px-4 py-2.5 flex items-center gap-3 transition border border-transparent focus-within:border-[#146C2E]">
              <Icon name="search" className="w-5 h-5 text-[#414940] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search song titles, artists, genres, or full lyrics..."
                className="w-full bg-transparent text-sm text-[#181D18] placeholder-[#5B6359] focus:outline-none select-text"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="p-0.5 rounded-full hover:bg-[#DDE5D9] text-[#414940] cursor-pointer"
                >
                  <Icon name="close" className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              onClick={handleRefreshLibrary}
              disabled={refreshing}
              title="Scan Shared Drive folder for newly uploaded tracks"
              className="p-2.5 rounded-full bg-[#EBF1E6] hover:bg-[#D3E8D4] text-[#146C2E] cursor-pointer transition shrink-0"
            >
              <Icon
                name="refresh"
                className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`}
              />
            </button>

            {isAdmin && (
              <button
                onClick={() => setGcModalOpen(true)}
                className="md:hidden p-2.5 rounded-full bg-[#EBF1E6] text-[#146C2E] cursor-pointer shrink-0"
                title="Users & 60-Day GC"
              >
                <Icon name="cleaning_services" className="w-5 h-5" />
              </button>
            )}

            <button
              onClick={handleSignOut}
              className="md:hidden p-2.5 rounded-full bg-[#EBF1E6] text-[#414940] cursor-pointer shrink-0"
              title="Sign out"
            >
              <Icon name="logout" className="w-5 h-5" />
            </button>
          </header>

          {/* MAIN SCROLLABLE AREA */}
          <main className="flex-1 overflow-y-auto px-4 md:px-6 pb-6">
            {/* PLAYLIST DIRECTORY */}
            {(activeNav === 'featured' || activeNav === 'mine') &&
            !selectedPlaylistId ? (
              <div className="mt-2">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h1 className="text-xl font-semibold tracking-tight">
                      {activeNav === 'featured'
                        ? 'Featured Playlists'
                        : 'My Private Playlists'}
                    </h1>
                    <p className="text-xs text-[#414940] mt-0.5">
                      {activeNav === 'featured'
                        ? 'Curated mixes shared with everyone.'
                        : 'Synced across all your devices.'}
                    </p>
                  </div>
                  {activeNav === 'mine' && (
                    <button
                      onClick={() => setPlaylistModal({ mode: 'create' })}
                      className="px-4 py-2.5 rounded-full bg-[#146C2E] hover:bg-[#0F5624] text-white text-sm font-medium flex items-center gap-1.5 shadow-sm transition cursor-pointer"
                    >
                      <Icon name="add" className="w-4 h-4" />
                      New Playlist
                    </button>
                  )}
                </div>

                {(activeNav === 'featured' ? featuredPlaylists : myPlaylists)
                  .length === 0 ? (
                  <div className="bg-white rounded-[24px] border border-[#DDE5D9] p-10 text-center text-sm text-[#5B6359]">
                    {activeNav === 'featured'
                      ? 'No featured playlists have been shared yet.'
                      : 'You have not created any playlists yet.'}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(activeNav === 'featured'
                      ? featuredPlaylists
                      : myPlaylists
                    ).map((pl) => {
                      const firstSong = songs.find(
                        (s) => s.id === pl.songIds[0]
                      );
                      return (
                        <div
                          key={pl.id}
                          onClick={() => setSelectedPlaylistId(pl.id)}
                          className="bg-white rounded-[24px] border border-[#DDE5D9] p-4 hover:shadow-md hover:border-[#9EC9A9] transition cursor-pointer flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div className="w-14 h-14 rounded-2xl bg-[#D3E8D4] text-[#072711] flex items-center justify-center overflow-hidden shrink-0">
                                {firstSong?.photoFileId &&
                                !failedPhotoIds[firstSong.id] ? (
                                  <img
                                    src={driveThumbnailUrl(
                                      firstSong.photoFileId,
                                      160
                                    )}
                                    alt=""
                                    loading="lazy"
                                    decoding="async"
                                    referrerPolicy="no-referrer"
                                    onError={() =>
                                      markPhotoFailed(firstSong.id)
                                    }
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <Icon
                                    name="playlist_play"
                                    className="w-7 h-7"
                                  />
                                )}
                              </div>
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium ${
                                  pl.isFeatured
                                    ? 'bg-[#C4EED0] text-[#072711]'
                                    : 'bg-[#EBF1E6] text-[#414940]'
                                }`}
                              >
                                <Icon
                                  name={pl.isFeatured ? 'public' : 'lock'}
                                  className="w-3 h-3"
                                />
                                {pl.isFeatured ? 'Featured' : 'Private'}
                              </span>
                            </div>
                            <h3 className="font-semibold text-base mt-3 leading-snug">
                              {pl.name}
                            </h3>
                            <p className="text-xs text-[#414940] mt-1">
                              {pl.songIds.length}{' '}
                              {pl.songIds.length === 1 ? 'track' : 'tracks'}
                            </p>
                          </div>

                          <div className="mt-4 pt-3 border-t border-[#EEF3EA] flex items-center justify-between">
                            <span className="text-xs font-medium text-[#146C2E]">
                              Open playlist →
                            </span>
                            {pl.songIds.length > 0 && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedPlaylistId(pl.id);
                                  const s = songs.find(
                                    (x) => x.id === pl.songIds[0]
                                  );
                                  if (s) handleSelectSong(s);
                                }}
                                className="w-9 h-9 rounded-full bg-[#146C2E] text-white flex items-center justify-center hover:bg-[#0F5624] cursor-pointer"
                              >
                                <Icon name="play_arrow" className="w-5 h-5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* MODE 1 GENRE FILTER: M3 DROPDOWN CHIP + CASCADING SUB-GENRES */}
                {activeNav === 'all' && !selectedPlaylistId && (
                  <div className="py-2 relative" ref={genreDropdownRef}>
                    {/* Tier 1: Compact M3 Dropdown Filter Chip */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => setGenreDropdownOpen((o) => !o)}
                        className={`inline-flex items-center gap-2 pl-3 pr-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer max-w-full ${
                          selectedPath.length > 0
                            ? 'bg-[#D3E8D4] border-[#146C2E]/35 text-[#072711]'
                            : 'bg-white border-[#C1C9BE] text-[#181D18] hover:bg-[#EBF1E6]'
                        }`}
                      >
                        <Icon
                          name={
                            selectedPath.length > 0 ? 'check' : 'filter_list'
                          }
                          className="w-4 h-4 text-[#146C2E] shrink-0"
                        />
                        <span className="truncate">
                          {getDropdownChipLabel()}
                        </span>
                        <Icon
                          name="arrow_drop_down"
                          className="w-5 h-5 shrink-0"
                        />
                      </button>

                      {selectedPath.length > 0 && (
                        <button
                          onClick={() => selectGenrePath([])}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EBF1E6] hover:bg-[#DDE5D9] text-xs font-medium text-[#414940] cursor-pointer transition"
                        >
                          <Icon name="close" className="w-3.5 h-3.5" />
                          <span>Reset</span>
                        </button>
                      )}
                    </div>

                    {/* Tier 2: Cascading Sub-Genre Chips (Indented Hierarchy) */}
                    {activeParentNode &&
                      activeParentNode.children.length > 0 && (
                        <div className="mt-2 ml-3 pl-3 border-l-2 border-[#146C2E]/35 flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2D6A4F] mr-1">
                            <Icon
                              name="subdirectory_arrow_right"
                              className="w-3.5 h-3.5"
                            />
                            Sub-genres:
                          </span>

                          <button
                            onClick={() =>
                              selectGenrePath([activeParentNode.name])
                            }
                            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer ${
                              !activeChildName
                                ? 'bg-[#146C2E] text-white shadow-xs'
                                : 'bg-[#EBF1E6] hover:bg-[#D3E8D4] text-[#263327]'
                            }`}
                          >
                            {!activeChildName && (
                              <Icon name="check" className="w-3 h-3" />
                            )}
                            <span>All ({activeParentNode.totalCount})</span>
                          </button>

                          {activeParentNode.children.map((child) => {
                            const isChildSelected =
                              activeChildName === child.name;
                            return (
                              <button
                                key={child.name}
                                onClick={() =>
                                  selectGenrePath([
                                    activeParentNode.name,
                                    child.name,
                                  ])
                                }
                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer max-w-full ${
                                  isChildSelected
                                    ? 'bg-[#146C2E] text-white shadow-xs'
                                    : 'bg-[#EBF1E6] hover:bg-[#D3E8D4] text-[#263327]'
                                }`}
                              >
                                {isChildSelected && (
                                  <Icon
                                    name="check"
                                    className="w-3 h-3 shrink-0"
                                  />
                                )}
                                <span className="truncate">{child.name}</span>
                                <span
                                  className={`text-[10px] shrink-0 ${
                                    isChildSelected
                                      ? 'text-[#C4EED0]'
                                      : 'text-[#5B6359]'
                                  }`}
                                >
                                  ({child.count})
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                    {/* M3 Menu Popover (Desktop) / Modal Bottom Sheet (Mobile) */}
                    {genreDropdownOpen && (
                      <div
                        className="fixed inset-0 z-50 bg-black/40 flex items-end md:block md:bg-transparent md:inset-auto md:absolute md:left-0 md:top-11 md:w-[460px] md:max-w-[calc(100vw-2rem)]"
                        onClick={(e) => {
                          if (e.target === e.currentTarget) {
                            setGenreDropdownOpen(false);
                          }
                        }}
                      >
                        <div className="w-full rounded-t-[28px] max-h-[75vh] p-4 md:rounded-2xl md:max-h-[420px] md:p-3 bg-white border border-[#DDE5D9] shadow-xl flex flex-col overflow-hidden">
                          <div className="flex items-center justify-between mb-2 px-1">
                            <span className="text-xs font-semibold text-[#181D18]">
                              Select Genre or Sub-Genre
                            </span>
                            <button
                              onClick={() => setGenreDropdownOpen(false)}
                              className="p-1 rounded-full hover:bg-[#EBF1E6] cursor-pointer"
                            >
                              <Icon name="close" className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="bg-[#F1F6EC] rounded-full px-3 py-1.5 flex items-center gap-2 mb-2 border border-[#DDE5D9]">
                            <Icon
                              name="search"
                              className="w-4 h-4 text-[#5B6359] shrink-0"
                            />
                            <input
                              type="text"
                              autoFocus
                              value={genreSearch}
                              onChange={(e) => setGenreSearch(e.target.value)}
                              placeholder="Type to filter genres..."
                              className="w-full bg-transparent text-xs focus:outline-none select-text"
                            />
                            {genreSearch && (
                              <button
                                onClick={() => setGenreSearch('')}
                                className="p-0.5 rounded-full hover:bg-[#DDE5D9] cursor-pointer"
                              >
                                <Icon name="close" className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          <div className="overflow-y-auto space-y-0.5 pr-1">
                            {!genreSearch.trim() && (
                              <button
                                onClick={() => selectGenrePath([])}
                                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium cursor-pointer transition ${
                                  selectedPath.length === 0
                                    ? 'bg-[#C4EED0] text-[#072711]'
                                    : 'hover:bg-[#F1F6EC] text-[#181D18]'
                                }`}
                              >
                                <span className="flex items-center gap-2">
                                  {selectedPath.length === 0 && (
                                    <Icon name="check" className="w-3.5 h-3.5" />
                                  )}
                                  All Music
                                </span>
                                <span className="text-[11px] opacity-70">
                                  {songs.length}
                                </span>
                              </button>
                            )}

                            {filteredTreeParents.map((parent) => {
                              const isParentActive =
                                activeParentName === parent.name &&
                                !activeChildName;
                              return (
                                <div key={parent.name} className="pt-0.5">
                                  <button
                                    onClick={() =>
                                      selectGenrePath([parent.name])
                                    }
                                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium text-left cursor-pointer transition ${
                                      isParentActive
                                        ? 'bg-[#C4EED0] text-[#072711]'
                                        : 'hover:bg-[#F1F6EC] text-[#181D18]'
                                    }`}
                                  >
                                    <span className="flex items-center gap-2 min-w-0">
                                      <Icon
                                        name={
                                          isParentActive ? 'check' : 'folder'
                                        }
                                        className="w-3.5 h-3.5 text-[#146C2E] shrink-0"
                                      />
                                      <span className="truncate">
                                        {parent.name}
                                      </span>
                                    </span>
                                    <span className="text-[11px] opacity-70 shrink-0">
                                      {parent.totalCount}
                                    </span>
                                  </button>

                                  {parent.children.length > 0 && (
                                    <div className="ml-5 pl-2.5 border-l-2 border-[#D3E8D4] my-0.5 space-y-0.5">
                                      {parent.children.map((child) => {
                                        const isChildActive =
                                          activeParentName === parent.name &&
                                          activeChildName === child.name;
                                        return (
                                          <button
                                            key={child.name}
                                            onClick={() =>
                                              selectGenrePath([
                                                parent.name,
                                                child.name,
                                              ])
                                            }
                                            className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[11px] text-left cursor-pointer transition ${
                                              isChildActive
                                                ? 'bg-[#146C2E] text-white font-medium'
                                                : 'hover:bg-[#F1F6EC] text-[#414940]'
                                            }`}
                                          >
                                            <span className="truncate">
                                              {child.name}
                                            </span>
                                            <span className="text-[10px] opacity-75 shrink-0">
                                              {child.count}
                                            </span>
                                          </button>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              );
                            })}

                            {genreTree.uncategorizedCount > 0 &&
                              !genreSearch.trim() && (
                                <button
                                  onClick={() =>
                                    selectGenrePath(['Uncategorized'])
                                  }
                                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium cursor-pointer transition ${
                                    activeParentName === 'Uncategorized'
                                      ? 'bg-[#C4EED0] text-[#072711]'
                                      : 'hover:bg-[#F1F6EC] text-[#181D18]'
                                  }`}
                                >
                                  <span>Uncategorized</span>
                                  <span className="text-[11px] opacity-70">
                                    {genreTree.uncategorizedCount}
                                  </span>
                                </button>
                              )}

                            {filteredTreeParents.length === 0 &&
                              genreSearch.trim() && (
                                <p className="py-6 text-center text-xs text-[#5B6359]">
                                  No genres match &ldquo;{genreSearch}&rdquo;.
                                </p>
                              )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* PLAYLIST DETAIL HEADER */}
                {activePlaylist && (
                  <div className="mt-2 mb-3 bg-[#EBF1E6] rounded-[24px] p-4 border border-[#DDE5D9] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setSelectedPlaylistId(null)}
                        className="px-3 py-1.5 rounded-full bg-white hover:bg-[#DDE5D9] text-xs font-medium text-[#181D18] cursor-pointer"
                      >
                        ← Back
                      </button>
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-lg font-semibold">
                            {activePlaylist.name}
                          </h2>
                          <span className="px-2 py-0.5 rounded-full bg-[#C4EED0] text-[#072711] text-[10px] font-medium">
                            {activePlaylist.isFeatured
                              ? 'Featured (Everyone)'
                              : 'Private'}
                          </span>
                        </div>
                        <p className="text-xs text-[#414940]">
                          {activePlaylist.songIds.length} tracks
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {isAdmin && (
                        <label className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#DDE5D9] text-xs font-medium cursor-pointer">
                          <input
                            type="checkbox"
                            checked={activePlaylist.isFeatured}
                            onChange={() =>
                              handleToggleFeatured(activePlaylist.id)
                            }
                            className="accent-[#146C2E] w-4 h-4 cursor-pointer"
                          />
                          <span>Share with everyone</span>
                        </label>
                      )}

                      {canEditActivePlaylist && (
                        <>
                          <button
                            onClick={() =>
                              setPlaylistModal({
                                mode: 'rename',
                                playlist: activePlaylist,
                              })
                            }
                            className="px-3 py-1.5 rounded-full bg-white hover:bg-[#DDE5D9] text-xs font-medium flex items-center gap-1 cursor-pointer"
                          >
                            <Icon name="edit" className="w-3.5 h-3.5" />
                            Rename
                          </button>
                          <button
                            onClick={() => handleDeletePlaylist(activePlaylist)}
                            className="px-3 py-1.5 rounded-full bg-[#FFDAD6] hover:bg-[#f7c5bf] text-[#BA1A1A] text-xs font-medium flex items-center gap-1 cursor-pointer"
                          >
                            <Icon name="delete" className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* UNIFIED MEDIA STAGE + LYRICS CARD */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 mt-2">
                  {/* LEFT COLUMN */}
                  <div className="xl:col-span-7 flex flex-col gap-4">
                    {/* UNIFIED MEDIA STAGE */}
                    <div className="bg-white rounded-[24px] border border-[#DDE5D9] shadow-sm overflow-hidden">
                      {!currentSong ? (
                        <div className="p-10 text-center text-sm text-[#5B6359]">
                          No `.mp3` or `.mp4` files were found in your Shared
                          Drive Music folder yet.
                        </div>
                      ) : currentSong.type === 'mp4' ? (
                        /* MP4 VIDEO STAGE */
                        <div className="bg-black">
                          <div className="relative aspect-video bg-black">
                            <video
                              key={currentSong.id}
                              ref={videoRef}
                              src={driveMediaUrl(currentSong.id)}
                              playsInline
                              preload="metadata"
                              onClick={togglePlayPause}
                              onLoadedMetadata={handleMediaLoaded}
                              onTimeUpdate={(e) =>
                                setCurrentTime(
                                  e.currentTarget.currentTime || 0
                                )
                              }
                              onPlay={(e) => {
                                setIsPlaying(true);
                                if ('mediaSession' in navigator) {
                                  navigator.mediaSession.playbackState =
                                    'playing';
                                }
                                syncMediaPositionState(e.currentTarget);
                              }}
                              onPause={(e) => {
                                setIsPlaying(false);
                                if ('mediaSession' in navigator) {
                                  navigator.mediaSession.playbackState =
                                    'paused';
                                }
                                syncMediaPositionState(e.currentTarget);
                              }}
                              onSeeked={(e) =>
                                syncMediaPositionState(e.currentTarget)
                              }
                              onRateChange={(e) =>
                                syncMediaPositionState(e.currentTarget)
                              }
                              onEnded={() => handleNext(true)}
                              onError={() =>
                                showToast(
                                  'Unable to stream this video from Google Drive.'
                                )
                              }
                              className="w-full h-full object-contain cursor-pointer"
                            />
                          </div>
                          <div className="bg-[#0B2D18] text-white px-5 py-3 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <div className="text-sm sm:text-base font-semibold truncate">
                                {getSongTitle(currentSong)}
                              </div>
                              <div className="text-xs text-[#C4EED0] truncate">
                                {currentSong.artist
                                  ? `${currentSong.artist} • `
                                  : ''}
                                {getGenreLabel(currentSong)}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                onClick={() => setAddToPlaylistSong(currentSong)}
                                className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-medium flex items-center gap-1 cursor-pointer"
                              >
                                <Icon
                                  name="playlist_add"
                                  className="w-4 h-4"
                                />
                                Add
                              </button>
                              {isAdmin && (
                                <button
                                  onClick={() =>
                                    setAdminEditSong({ ...currentSong })
                                  }
                                  className="px-3 py-1.5 rounded-full bg-[#C4EED0] text-[#072711] text-xs font-medium flex items-center gap-1 cursor-pointer"
                                >
                                  <Icon name="edit" className="w-3.5 h-3.5" />
                                  Edit
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ) : (
                        /* MP3 STAGE (COMPANION "- photo" OR STYLIZED TEXT CARD FALLBACK) */
                        <>
                          {showPhoto ? (
                            <div className="p-5 bg-gradient-to-br from-[#F1F6EC] to-white flex flex-col sm:flex-row items-center gap-5">
                              <img
                                src={driveThumbnailUrl(
                                  currentSong.photoFileId,
                                  600
                                )}
                                alt={getSongTitle(currentSong)}
                                decoding="async"
                                referrerPolicy="no-referrer"
                                onError={() => markPhotoFailed(currentSong.id)}
                                className="w-40 h-40 sm:w-44 sm:h-44 rounded-[20px] object-cover shadow-md border border-[#DDE5D9] shrink-0"
                              />
                              <div className="flex-1 min-w-0 text-center sm:text-left">
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#C4EED0] text-[#072711] text-[11px] font-medium mb-2">
                                  <Icon name="folder" className="w-3 h-3" />
                                  {getGenreLabel(currentSong)}
                                </div>
                                <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#181D18] break-words">
                                  {getSongTitle(currentSong)}
                                </h2>
                                {currentSong.artist && (
                                  <p className="text-sm text-[#414940] mt-1">
                                    {currentSong.artist}
                                  </p>
                                )}

                                <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                                  <button
                                    onClick={togglePlayPause}
                                    className="px-5 py-2 rounded-full bg-[#146C2E] hover:bg-[#0F5624] text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer transition"
                                  >
                                    <Icon
                                      name={isPlaying ? 'pause' : 'play_arrow'}
                                      className="w-4 h-4"
                                    />
                                    {isPlaying ? 'Pause' : 'Play Track'}
                                  </button>
                                  <button
                                    onClick={() =>
                                      setAddToPlaylistSong(currentSong)
                                    }
                                    className="px-3.5 py-2 rounded-full bg-[#EBF1E6] hover:bg-[#DDE5D9] text-xs font-medium flex items-center gap-1 cursor-pointer transition"
                                  >
                                    <Icon
                                      name="playlist_add"
                                      className="w-4 h-4"
                                    />
                                    Add to Playlist
                                  </button>
                                  {isAdmin && (
                                    <button
                                      onClick={() =>
                                        setAdminEditSong({ ...currentSong })
                                      }
                                      className="px-3.5 py-2 rounded-full bg-[#EBF1E6] hover:bg-[#D3E8D4] text-xs font-medium flex items-center gap-1 cursor-pointer transition"
                                    >
                                      <Icon
                                        name="edit"
                                        className="w-3.5 h-3.5"
                                      />
                                      Admin Edit
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          ) : (
                            /* STYLIZED MATERIAL TEXT CARD FALLBACK */
                            <div className="p-6 bg-gradient-to-br from-[#D8F3DC] via-[#EBF5EB] to-[#F7FBF2] relative overflow-hidden">
                              <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-[#95D5B2]/35 pointer-events-none" />
                              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="min-w-0">
                                  <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#146C2E] text-white text-[11px] font-medium mb-2">
                                    <Icon
                                      name="music_note"
                                      className="w-3 h-3"
                                    />
                                    {getGenreLabel(currentSong)}
                                  </div>
                                  <h2 className="text-2xl font-bold tracking-tight text-[#072711] break-words">
                                    {getSongTitle(currentSong)}
                                  </h2>
                                  {currentSong.artist && (
                                    <p className="text-sm text-[#2D6A4F] mt-1 font-medium">
                                      {currentSong.artist}
                                    </p>
                                  )}
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  <button
                                    onClick={togglePlayPause}
                                    className="w-12 h-12 rounded-full bg-[#146C2E] hover:bg-[#0F5624] text-white flex items-center justify-center shadow-md cursor-pointer transition"
                                  >
                                    <Icon
                                      name={isPlaying ? 'pause' : 'play_arrow'}
                                      className="w-6 h-6"
                                    />
                                  </button>
                                  <button
                                    onClick={() =>
                                      setAddToPlaylistSong(currentSong)
                                    }
                                    title="Add to playlist"
                                    className="p-2.5 rounded-full bg-white/90 hover:bg-white text-[#181D18] shadow-sm cursor-pointer transition"
                                  >
                                    <Icon
                                      name="playlist_add"
                                      className="w-5 h-5"
                                    />
                                  </button>
                                  {isAdmin && (
                                    <button
                                      onClick={() =>
                                        setAdminEditSong({ ...currentSong })
                                      }
                                      className="px-3.5 py-2.5 rounded-full bg-white/90 hover:bg-white text-xs font-medium flex items-center gap-1.5 shadow-sm cursor-pointer transition"
                                    >
                                      <Icon
                                        name="edit"
                                        className="w-3.5 h-3.5"
                                      />
                                      Edit
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    {/* MOBILE LYRICS TOGGLE */}
                    {currentSong && (
                      <button
                        onClick={() => setMobileShowLyrics((v) => !v)}
                        className="xl:hidden w-full py-2.5 px-4 rounded-2xl bg-[#EBF1E6] text-xs font-semibold text-[#072711] flex items-center justify-between cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <Icon
                            name="lyrics"
                            className="w-4 h-4 text-[#146C2E]"
                          />
                          {mobileShowLyrics
                            ? 'Hide Lyrics Card'
                            : 'View Full Lyrics'}
                        </span>
                        <span>{mobileShowLyrics ? '▲' : '▼'}</span>
                      </button>
                    )}

                    {/* TRACK LIST */}
                    <div className="bg-white rounded-[24px] border border-[#DDE5D9] p-4">
                      <div className="flex items-center justify-between px-2 mb-3 gap-2">
                        <h3 className="text-sm font-semibold text-[#181D18] shrink-0">
                          {activePlaylist
                            ? `Playlist Tracks (${displayedSongs.length})`
                            : `Library (${displayedSongs.length} ${
                                displayedSongs.length === 1 ? 'track' : 'tracks'
                              })`}
                        </h3>
                        {selectedPath.length > 0 && !activePlaylist && (
                          <span className="text-[11px] text-[#146C2E] font-medium truncate">
                            {selectedPath.join(' › ')}
                          </span>
                        )}
                      </div>

                      {displayedSongs.length === 0 ? (
                        <div className="text-center py-10 text-sm text-[#5B6359]">
                          No tracks match your current filter or search.
                        </div>
                      ) : (
                        <div className="space-y-1">
                          {displayedSongs.map((song, idx) => {
                            const isCurrent =
                              currentSong && song.id === currentSong.id;
                            const rowHasPhoto =
                              song.photoFileId && !failedPhotoIds[song.id];
                            return (
                              <div
                                key={song.id}
                                onClick={() => handleSelectSong(song)}
                                className={`group flex items-center gap-3 p-2.5 rounded-2xl transition cursor-pointer ${
                                  isCurrent
                                    ? 'bg-[#D3E8D4]/75 text-[#072711]'
                                    : 'hover:bg-[#F1F6EC]'
                                }`}
                              >
                                <div className="w-11 h-11 rounded-xl bg-[#EBF1E6] flex items-center justify-center overflow-hidden shrink-0 relative">
                                  {rowHasPhoto ? (
                                    <img
                                      src={driveThumbnailUrl(
                                        song.photoFileId,
                                        160
                                      )}
                                      alt=""
                                      loading="lazy"
                                      decoding="async"
                                      referrerPolicy="no-referrer"
                                      onError={() => markPhotoFailed(song.id)}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <Icon
                                      name={
                                        song.type === 'mp4'
                                          ? 'movie'
                                          : 'music_note'
                                      }
                                      className="w-5 h-5 text-[#146C2E]"
                                    />
                                  )}
                                  {isCurrent && (
                                    <div className="absolute inset-0 bg-[#146C2E]/75 text-white flex items-center justify-center">
                                      <Icon
                                        name={isPlaying ? 'pause' : 'play_arrow'}
                                        className="w-5 h-5"
                                      />
                                    </div>
                                  )}
                                </div>

                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`text-sm truncate ${
                                        isCurrent
                                          ? 'font-semibold'
                                          : 'font-medium'
                                      }`}
                                    >
                                      {getSongTitle(song)}
                                    </span>
                                    {song.type === 'mp4' && (
                                      <span className="px-1.5 py-0.5 rounded bg-[#EBF1E6] text-[#146C2E] text-[10px] font-semibold">
                                        MP4
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-xs text-[#414940] truncate flex items-center gap-1.5 mt-0.5">
                                    {song.artist && (
                                      <span>{song.artist} •</span>
                                    )}
                                    <span className="text-[#2D6A4F]">
                                      {getGenreLabel(song)}
                                    </span>
                                  </div>
                                </div>

                                <div
                                  className="flex items-center gap-1 shrink-0"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {canEditActivePlaylist && activePlaylist && (
                                    <>
                                      <button
                                        onClick={() =>
                                          handleReorderTrack(
                                            activePlaylist.id,
                                            idx,
                                            -1
                                          )
                                        }
                                        disabled={idx === 0}
                                        title="Move up"
                                        className="p-1.5 rounded-full hover:bg-[#DDE5D9] disabled:opacity-30 cursor-pointer"
                                      >
                                        <Icon
                                          name="arrow_upward"
                                          className="w-4 h-4"
                                        />
                                      </button>
                                      <button
                                        onClick={() =>
                                          handleReorderTrack(
                                            activePlaylist.id,
                                            idx,
                                            1
                                          )
                                        }
                                        disabled={
                                          idx === displayedSongs.length - 1
                                        }
                                        title="Move down"
                                        className="p-1.5 rounded-full hover:bg-[#DDE5D9] disabled:opacity-30 cursor-pointer"
                                      >
                                        <Icon
                                          name="arrow_downward"
                                          className="w-4 h-4"
                                        />
                                      </button>
                                      <button
                                        onClick={() =>
                                          handleRemoveTrackFromPlaylist(
                                            activePlaylist.id,
                                            song.id
                                          )
                                        }
                                        title="Remove from playlist"
                                        className="p-1.5 rounded-full hover:bg-[#FFDAD6] hover:text-[#BA1A1A] cursor-pointer"
                                      >
                                        <Icon
                                          name="close"
                                          className="w-4 h-4"
                                        />
                                      </button>
                                    </>
                                  )}

                                  <button
                                    onClick={() => setAddToPlaylistSong(song)}
                                    title="Add to playlist"
                                    className="p-1.5 rounded-full hover:bg-[#DDE5D9] text-[#414940] cursor-pointer"
                                  >
                                    <Icon
                                      name="playlist_add"
                                      className="w-4 h-4"
                                    />
                                  </button>

                                  {isAdmin && (
                                    <button
                                      onClick={() =>
                                        setAdminEditSong({ ...song })
                                      }
                                      title="Edit Metadata & Lyrics"
                                      className="p-1.5 rounded-full hover:bg-[#C4EED0] text-[#146C2E] cursor-pointer"
                                    >
                                      <Icon name="edit" className="w-4 h-4" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* RIGHT COLUMN: STATIC RICH-TEXT LYRICS CARD */}
                  <div
                    className={`xl:col-span-5 ${
                      mobileShowLyrics ? 'block' : 'hidden xl:block'
                    }`}
                  >
                    <div className="bg-[#F1F6EC] rounded-[24px] border border-[#DDE5D9] p-5 flex flex-col xl:sticky xl:top-0 xl:max-h-[calc(100vh-195px)]">
                      <div className="flex items-center justify-between pb-3 border-b border-[#DDE5D9] shrink-0">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-[#C4EED0] text-[#072711] flex items-center justify-center shrink-0">
                            <Icon name="lyrics" className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-sm font-semibold">Lyrics</h3>
                            <p className="text-[11px] text-[#414940] truncate">
                              {currentSong ? getSongTitle(currentSong) : ''}
                            </p>
                          </div>
                        </div>

                        {isAdmin && currentSong && (
                          <button
                            onClick={() =>
                              setAdminEditSong({ ...currentSong })
                            }
                            className="px-3 py-1.5 rounded-full bg-white hover:bg-[#D3E8D4] border border-[#DDE5D9] text-xs font-medium text-[#146C2E] flex items-center gap-1 cursor-pointer transition shrink-0"
                          >
                            <Icon name="edit" className="w-3.5 h-3.5" />
                            Edit Lyrics
                          </button>
                        )}
                      </div>

                      <div className="mt-4 overflow-y-auto pr-2 flex-1 select-text">
                        {currentSong?.lyrics?.trim() ? (
                          <div className="space-y-4 text-[15px] leading-relaxed text-[#181D18]">
                            {currentSong.lyrics
                              .split(/\n\s*\n/)
                              .map((stanza, sIdx) => (
                                <p key={sIdx} className="whitespace-pre-line">
                                  {stanza.split('\n').map((line, lIdx, arr) => (
                                    <React.Fragment key={lIdx}>
                                      {renderFormattedLine(line)}
                                      {lIdx < arr.length - 1 && <br />}
                                    </React.Fragment>
                                  ))}
                                </p>
                              ))}
                          </div>
                        ) : (
                          <div className="py-12 text-center">
                            <p className="text-sm text-[#5B6359]">
                              No lyrics have been added for this track yet.
                            </p>
                            {isAdmin && currentSong && (
                              <button
                                onClick={() =>
                                  setAdminEditSong({ ...currentSong })
                                }
                                className="mt-3 px-4 py-2 rounded-full bg-[#146C2E] text-white text-xs font-medium cursor-pointer"
                              >
                                + Add Title &amp; Lyrics
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </main>
        </div>
      </div>

      {/* PERSISTENT BOTTOM PLAYBACK BAR */}
      <footer className="shrink-0 bg-[#EBF1E6] border-t border-[#D6DFD2] px-4 py-2.5 z-20">
        <div className="max-w-5xl mx-auto flex items-center gap-2.5 mb-1.5">
          <span className="text-[11px] font-mono text-[#414940] w-9 text-right">
            {formatTime(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={Math.min(currentTime, duration || 100)}
            disabled={!currentSong || !duration}
            onChange={(e) => {
              const t = Number(e.target.value);
              setCurrentTime(t);
              const el = getActiveMediaEl();
              if (el) {
                el.currentTime = t;
                syncMediaPositionState(el);
              }
            }}
            aria-label="Seek progress"
            className="flex-1 accent-[#146C2E] h-1.5 bg-[#C4EED0] rounded-lg cursor-pointer"
          />
          <span className="text-[11px] font-mono text-[#414940] w-9">
            {formatTime(duration)}
          </span>
        </div>

        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0 w-1/3">
            <div className="w-10 h-10 rounded-xl bg-[#C4EED0] text-[#072711] flex items-center justify-center overflow-hidden shrink-0">
              {showPhoto ? (
                <img
                  src={driveThumbnailUrl(currentSong.photoFileId, 160)}
                  alt=""
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => markPhotoFailed(currentSong.id)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Icon
                  name={currentSong?.type === 'mp4' ? 'movie' : 'music_note'}
                  className="w-5 h-5"
                />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-semibold truncate">
                {currentSong ? getSongTitle(currentSong) : 'No track selected'}
              </div>
              <div className="text-[11px] text-[#414940] truncate">
                {currentSong
                  ? currentSong.artist || getGenreLabel(currentSong)
                  : ''}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3">
            <button
              onClick={() => setShuffle((s) => !s)}
              title="Shuffle"
              className={`p-2 rounded-full transition cursor-pointer ${
                shuffle
                  ? 'bg-[#C4EED0] text-[#072711]'
                  : 'text-[#414940] hover:bg-[#DDE5D9]'
              }`}
            >
              <Icon name="shuffle" className="w-4 h-4" />
            </button>

            <button
              onClick={handlePrev}
              title="Previous track"
              className="p-2 rounded-full text-[#181D18] hover:bg-[#DDE5D9] transition cursor-pointer"
            >
              <Icon name="skip_previous" className="w-5 h-5" />
            </button>

            <button
              onClick={togglePlayPause}
              disabled={!currentSong}
              title={isPlaying ? 'Pause' : 'Play'}
              className="w-11 h-11 rounded-full bg-[#146C2E] hover:bg-[#0F5624] disabled:opacity-50 text-white flex items-center justify-center shadow-sm transition cursor-pointer"
            >
              <Icon
                name={isPlaying ? 'pause' : 'play_arrow'}
                className="w-6 h-6"
              />
            </button>

            <button
              onClick={() => handleNext(false)}
              title="Next track"
              className="p-2 rounded-full text-[#181D18] hover:bg-[#DDE5D9] transition cursor-pointer"
            >
              <Icon name="skip_next" className="w-5 h-5" />
            </button>

            <button
              onClick={() =>
                setRepeatMode((m) =>
                  m === 'off' ? 'all' : m === 'all' ? 'one' : 'off'
                )
              }
              title={`Repeat: ${repeatMode}`}
              className={`p-2 rounded-full transition cursor-pointer ${
                repeatMode !== 'off'
                  ? 'bg-[#C4EED0] text-[#072711]'
                  : 'text-[#414940] hover:bg-[#DDE5D9]'
              }`}
            >
              <Icon
                name={repeatMode === 'one' ? 'repeat_one' : 'repeat'}
                className="w-4 h-4"
              />
            </button>
          </div>

          <div className="hidden sm:flex items-center justify-end gap-2 w-1/3">
            <button
              onClick={() => setIsMuted((m) => !m)}
              className="p-1.5 rounded-full hover:bg-[#DDE5D9] text-[#414940] cursor-pointer"
            >
              <Icon
                name={isMuted || volume === 0 ? 'volume_off' : 'volume_up'}
                className="w-5 h-5"
              />
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                setIsMuted(false);
                setVolume(Number(e.target.value));
              }}
              aria-label="Volume"
              className="w-24 accent-[#146C2E] h-1.5 bg-[#C4EED0] rounded-lg cursor-pointer"
            />
          </div>
        </div>
      </footer>

      {/* MOBILE BOTTOM NAVIGATION */}
      <nav className="flex md:hidden shrink-0 bg-[#F1F6EC] border-t border-[#DDE5D9] justify-around py-1.5">
        {[
          { id: 'all', label: 'All Music', icon: 'library_music' },
          { id: 'featured', label: 'Featured', icon: 'auto_awesome' },
          { id: 'mine', label: 'My Playlists', icon: 'playlist_play' },
        ].map((item) => {
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveNav(item.id);
                setSelectedPlaylistId(null);
              }}
              className="flex flex-col items-center gap-0.5 px-4 py-1 cursor-pointer"
            >
              <div
                className={`px-4 py-1 rounded-full transition ${
                  active ? 'bg-[#C4EED0] text-[#072711]' : 'text-[#414940]'
                }`}
              >
                <Icon name={item.icon} className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-medium text-[#181D18]">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* MODAL 1: ADMIN METADATA & LYRICS EDITOR */}
      {adminEditSong && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#F7FBF2] rounded-[28px] max-w-lg w-full p-6 border border-[#DDE5D9] shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold">
                  Edit Track Metadata &amp; Lyrics
                </h3>
                <p className="text-xs text-[#414940]">
                  Drive File: {adminEditSong.filename}
                </p>
              </div>
              <button
                onClick={() => setAdminEditSong(null)}
                className="p-2 rounded-full hover:bg-[#E5ECE0] cursor-pointer"
              >
                <Icon name="close" className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#414940] mb-1">
                  Display Song Title
                </label>
                <input
                  type="text"
                  value={adminEditSong.displayTitle}
                  onChange={(e) =>
                    setAdminEditSong({
                      ...adminEditSong,
                      displayTitle: e.target.value,
                    })
                  }
                  placeholder={adminEditSong.filename}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#C1C9BE] focus:outline-none focus:border-[#146C2E] text-sm select-text"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#414940] mb-1">
                  Artist (Optional)
                </label>
                <input
                  type="text"
                  value={adminEditSong.artist}
                  onChange={(e) =>
                    setAdminEditSong({
                      ...adminEditSong,
                      artist: e.target.value,
                    })
                  }
                  placeholder="Leave blank if none"
                  className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#C1C9BE] focus:outline-none focus:border-[#146C2E] text-sm select-text"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-[#414940]">
                    Static Rich-Text Lyrics
                  </label>
                  <span className="text-[11px] text-[#5B6359]">
                    Supports **bold** and *italic*
                  </span>
                </div>
                <textarea
                  rows={8}
                  value={adminEditSong.lyrics}
                  onChange={(e) =>
                    setAdminEditSong({
                      ...adminEditSong,
                      lyrics: e.target.value,
                    })
                  }
                  placeholder="Paste lyrics with line breaks and stanza spacing..."
                  className="w-full px-4 py-3 rounded-2xl bg-white border border-[#C1C9BE] focus:outline-none focus:border-[#146C2E] text-sm leading-relaxed select-text"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                onClick={() => setAdminEditSong(null)}
                className="px-4 py-2 rounded-full text-sm font-medium text-[#414940] hover:bg-[#E5ECE0] cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={savingMetadata}
                onClick={() => handleSaveMetadata(adminEditSong)}
                className="px-5 py-2 rounded-full bg-[#146C2E] hover:bg-[#0F5624] disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
              >
                {savingMetadata ? 'Saving...' : 'Save to Sheet'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD TO PLAYLIST */}
      {addToPlaylistSong && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#F7FBF2] rounded-[28px] max-w-sm w-full p-6 border border-[#DDE5D9] shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-semibold">Add to Playlist</h3>
              <button
                onClick={() => setAddToPlaylistSong(null)}
                className="p-1.5 rounded-full hover:bg-[#E5ECE0] cursor-pointer"
              >
                <Icon name="close" className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#414940] mb-4 truncate">
              Track: <strong>{getSongTitle(addToPlaylistSong)}</strong>
            </p>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {myPlaylists.length === 0 ? (
                <p className="text-xs text-[#5B6359] py-4 text-center">
                  You don’t have any private playlists yet.
                </p>
              ) : (
                myPlaylists.map((pl) => {
                  const alreadyIn = pl.songIds.includes(addToPlaylistSong.id);
                  return (
                    <button
                      key={pl.id}
                      disabled={alreadyIn}
                      onClick={() =>
                        handleAddSongToPlaylist(pl.id, addToPlaylistSong.id)
                      }
                      className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-white hover:bg-[#D3E8D4] border border-[#DDE5D9] text-sm font-medium disabled:opacity-50 cursor-pointer transition"
                    >
                      <span className="truncate">{pl.name}</span>
                      <span className="text-xs text-[#146C2E]">
                        {alreadyIn ? 'Added ✓' : '+ Add'}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <button
              onClick={() => {
                setAddToPlaylistSong(null);
                setPlaylistModal({ mode: 'create' });
              }}
              className="mt-4 w-full py-2.5 rounded-full bg-[#EBF1E6] hover:bg-[#DDE5D9] text-xs font-semibold text-[#146C2E] cursor-pointer"
            >
              + Create New Playlist
            </button>
          </div>
        </div>
      )}

      {/* MODAL 3: CREATE / RENAME PLAYLIST */}
      {playlistModal && (
        <PlaylistNameModal
          mode={playlistModal.mode}
          initialName={playlistModal.playlist?.name || ''}
          onClose={() => setPlaylistModal(null)}
          onSave={handleSavePlaylistModal}
        />
      )}

      {/* MODAL 4: ADMIN USERS & 60-DAY GARBAGE COLLECTOR */}
      {gcModalOpen && isAdmin && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#F7FBF2] rounded-[28px] max-w-2xl w-full p-6 border border-[#DDE5D9] shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-lg font-semibold">
                  Users &amp; 60-Day Garbage Collector
                </h3>
                <p className="text-xs text-[#414940]">
                  Last daily GC run: {gcInfo?.lastRunDate || 'Pending'}
                </p>
              </div>
              <button
                onClick={() => setGcModalOpen(false)}
                className="p-2 rounded-full hover:bg-[#E5ECE0] cursor-pointer"
              >
                <Icon name="close" className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-[#DDE5D9] overflow-hidden mt-3">
              <div className="px-4 py-2.5 bg-[#EBF1E6] border-b border-[#DDE5D9] flex items-center justify-between">
                <span className="text-xs font-semibold">
                  Registered Users ({adminUsers.length})
                </span>
                <button
                  onClick={handleRunGcNow}
                  className="px-3 py-1 rounded-full bg-[#146C2E] hover:bg-[#0F5624] text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  <Icon name="cleaning_services" className="w-3.5 h-3.5" />
                  Run 60-Day GC Now
                </button>
              </div>

              <div className="divide-y divide-[#EEF3EA] text-xs max-h-72 overflow-y-auto">
                {adminUsers.map((u) => {
                  const isProt = u.role.toLowerCase().includes('protected');
                  const age = daysSinceToday(u.lastActiveDate);
                  const expired = !isProt && age > 60;
                  return (
                    <div
                      key={u.email}
                      className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2"
                    >
                      <div>
                        <div className="font-medium text-[#181D18]">
                          {u.displayName}{' '}
                          <span className="text-[#5B6359]">({u.email})</span>
                        </div>
                        <div className="text-[11px] text-[#5B6359]">
                          Last Active: {u.lastActiveDate} ({age} day(s) ago)
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                          isProt
                            ? 'bg-[#C4EED0] text-[#072711]'
                            : expired
                            ? 'bg-[#FFDAD6] text-[#BA1A1A]'
                            : 'bg-[#EBF1E6] text-[#414940]'
                        }`}
                      >
                        {isProt
                          ? 'Protected (Exempt)'
                          : expired
                          ? 'Expired (>60d)'
                          : 'Active Listener'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SNACKBAR */}
      {snackbar && (
        <div className="fixed bottom-24 md:bottom-20 left-1/2 -translate-x-1/2 z-50 bg-[#181D18] text-[#F7FBF2] px-5 py-3 rounded-full shadow-lg text-xs sm:text-sm font-medium flex items-center gap-2 whitespace-nowrap">
          <Icon name="check" className="w-4 h-4 text-[#B7F397]" />
          <span>{snackbar.message}</span>
        </div>
      )}
    </div>
  );
}

function PlaylistNameModal({ mode, initialName, onClose, onSave }) {
  const [name, setName] = useState(initialName);
  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#F7FBF2] rounded-[28px] max-w-sm w-full p-6 border border-[#DDE5D9] shadow-xl">
        <h3 className="text-lg font-semibold mb-3">
          {mode === 'create' ? 'New Private Playlist' : 'Rename Playlist'}
        </h3>
        <input
          type="text"
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && onSave(name)}
          placeholder="e.g., Study Mix"
          className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#C1C9BE] focus:outline-none focus:border-[#146C2E] text-sm select-text"
        />
        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-full text-sm text-[#414940] hover:bg-[#E5ECE0] cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={() => onSave(name)}
            className="px-5 py-2 rounded-full bg-[#146C2E] hover:bg-[#0F5624] text-white text-sm font-medium cursor-pointer"
          >
            {mode === 'create' ? 'Create' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
