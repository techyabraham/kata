function kataApp() {
  return {
    apiBase: `${window.location.origin}/api/v1`,
    token: localStorage.getItem('kata_token') || '',
    stateSummary: 'Unknown',
    playlistStatus: '',
    syncStatus: '',
    logs: '',
    videos: [],
    operations: [],

    init() {
      this.refreshStatus();
      this.loadVideos();
      this.loadOperations();
    },

    saveToken() {
      localStorage.setItem('kata_token', this.token);
      this.refreshStatus();
      this.loadVideos();
      this.loadOperations();
    },

    authHeaders() {
      return { Authorization: `Bearer ${this.token}` };
    },

    async api(path, options = {}) {
      const res = await fetch(`${this.apiBase}${path}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {}),
          ...this.authHeaders()
        }
      });
      return res.json();
    },

    async refreshStatus() {
      const data = await this.api('/status');
      if (data.ok) {
        const s = data.stream.show;
        this.stateSummary = `${s.activeState} / ${s.subState} (PID ${s.execMainPid})`;
      } else {
        this.stateSummary = 'Unauthorized or unavailable';
      }
    },

    async startStream() {
      const data = await this.api('/stream/start', { method: 'POST' });
      this.playlistStatus = `Start requested: ${data.operationId || 'n/a'}`;
      this.loadOperations();
    },

    async stopStream() {
      const data = await this.api('/stream/stop', { method: 'POST' });
      this.playlistStatus = `Stop requested: ${data.operationId || 'n/a'}`;
      this.loadOperations();
    },

    async restartStream() {
      const data = await this.api('/stream/restart', { method: 'POST' });
      this.playlistStatus = `Restart requested: ${data.operationId || 'n/a'}`;
      this.loadOperations();
    },

    async buildPlaylist() {
      const data = await this.api('/playlists/main/build', { method: 'POST' });
      this.playlistStatus = `Playlist build queued: ${data.operationId || 'n/a'}`;
      this.loadOperations();
    },

    async loadVideos() {
      const data = await this.api('/videos');
      this.videos = data.items || [];
    },

    async syncGDrive() {
      const data = await this.api('/integrations/gdrive/sync', { method: 'POST' });
      this.syncStatus = `Sync queued: ${data.operationId || 'n/a'}`;
      this.loadOperations();
    },

    async loadLogs() {
      const data = await this.api('/logs/stream');
      this.logs = data.data?.raw || '';
    },

    async loadOperations() {
      const data = await this.api('/operations');
      this.operations = data.items || [];
    },

    formatBytes(bytes) {
      if (!bytes) return '0 B';
      const sizes = ['B', 'KB', 'MB', 'GB'];
      const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), sizes.length - 1);
      return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
    }
  };
}