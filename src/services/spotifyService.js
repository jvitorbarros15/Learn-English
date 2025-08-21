// Simple Spotify API Service
const SPOTIFY_CLIENT_ID = process.env.REACT_APP_SPOTIFY_CLIENT_ID;
const SPOTIFY_CLIENT_SECRET = process.env.REACT_APP_SPOTIFY_CLIENT_SECRET;
const REDIRECT_URI = process.env.REACT_APP_SPOTIFY_REDIRECT_URI || 'http://127.0.0.1:3000/auth/spotify/callback';

// Spotify API endpoints
const SPOTIFY_AUTH_URL = 'https://accounts.spotify.com/authorize';
const SPOTIFY_TOKEN_URL = 'https://accounts.spotify.com/api/token';
const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';

// Simple scopes - just what we need
const SCOPES = ['user-read-private', 'playlist-read-private'].join(' ');

class SpotifyService {
  constructor() {
    this.accessToken = null;
    this.tokenExpiry = null;
  }

  // Generate authorization URL
  getAuthUrl() {
    const params = new URLSearchParams({
      client_id: SPOTIFY_CLIENT_ID,
      response_type: 'code',
      redirect_uri: REDIRECT_URI,
      scope: SCOPES,
      state: this.generateRandomString(16)
    });

    return `${SPOTIFY_AUTH_URL}?${params.toString()}`;
  }

  // Exchange authorization code for access token
  async getAccessToken(code) {
    try {
      if (!SPOTIFY_CLIENT_ID || !SPOTIFY_CLIENT_SECRET) {
        throw new Error('Spotify credentials not found. Check your .env file.');
      }
      
      const response = await fetch(SPOTIFY_TOKEN_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': `Basic ${btoa(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`)}`
        },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          code: code,
          redirect_uri: REDIRECT_URI
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to get access token: ${response.status} ${errorText}`);
      }

      const data = await response.json();
      
      this.accessToken = data.access_token;
      this.tokenExpiry = Date.now() + (data.expires_in * 1000);

      // Store token in localStorage
      localStorage.setItem('spotify_access_token', this.accessToken);
      localStorage.setItem('spotify_token_expiry', this.tokenExpiry);

      return this.accessToken;
    } catch (error) {
      console.error('Error getting access token:', error);
      throw error;
    }
  }

  // Get stored access token
  async getValidAccessToken() {
    const storedToken = localStorage.getItem('spotify_access_token');
    const storedExpiry = localStorage.getItem('spotify_token_expiry');

    if (storedToken && storedExpiry && Date.now() < storedExpiry) {
      this.accessToken = storedToken;
      this.tokenExpiry = storedExpiry;
      return storedToken;
    }

    throw new Error('Access token expired or not found');
  }

  // Get songs from a specific playlist - simplified
  async getPlaylistSongs(playlistId, limit = 20) {
    try {
      const token = await this.getValidAccessToken();
      console.log('Token obtained:', token ? 'Yes' : 'No');
      
      const response = await fetch(
        `${SPOTIFY_API_BASE}/playlists/${playlistId}/tracks?limit=${limit}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error(`Playlist failed: ${response.status}`);
      }

      const data = await response.json();
      console.log(`Playlist ${playlistId}: ${data.items?.length || 0} items found`);
      
      if (data.items && data.items.length > 0) {
        const tracks = data.items.map(item => item.track).filter(track => track);
        console.log(`Playlist ${playlistId}: ${tracks.length} valid tracks`);
        
        const formattedSongs = this.formatSongs(tracks);
        console.log(`Formatted songs: ${formattedSongs.length}`);
        
        return formattedSongs;
      }
      
      return [];
      
    } catch (error) {
      console.error('Error getting playlist songs:', error);
      throw error;
    }
  }

  // Format songs from Spotify API response
  formatSongs(tracks) {
    return tracks
      .filter(track => track && track.id && track.name)
      .map(track => this.formatSong(track));
  }

  // Format individual song
  formatSong(track) {
    return {
      id: track.id,
      title: track.name,
      artist: track.artists.map(artist => artist.name).join(', '),
      album: track.album.name,
      previewUrl: track.preview_url, // Include preview URL when available
      imageUrl: track.album.images[0]?.url || null,
      duration: track.duration_ms,
      externalUrl: track.external_urls.spotify,
      lyrics: this.generateMockLyrics(track.name)
    };
  }

  // Generate simple mock lyrics
  generateMockLyrics(songTitle) {
    return {
      original: "This is a sample lyric line\nTo help you learn English\nThrough music and fun\nKeep practicing every day",
      translated: "Esta é uma linha de letra de exemplo\nPara te ajudar a aprender inglês\nAtravés da música e diversão\nContinue praticando todos os dias",
      blanks: [
        { word: "sample", translation: "exemplo" },
        { word: "help", translation: "ajudar" },
        { word: "learn", translation: "aprender" }
      ]
    };
  }

  // Generate random string for state parameter
  generateRandomString(length) {
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let text = '';
    for (let i = 0; i < length; i++) {
      text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
  }

  // Check if user is authenticated
  isAuthenticated() {
    const token = localStorage.getItem('spotify_access_token');
    const expiry = parseInt(localStorage.getItem('spotify_token_expiry'));
    
    if (!token || !expiry) {
      return false;
    }
    
    if (Date.now() >= expiry) {
      this.logout();
      return false;
    }
    
    return true;
  }

  // Logout (clear tokens)
  logout() {
    localStorage.removeItem('spotify_access_token');
    localStorage.removeItem('spotify_token_expiry');
    this.accessToken = null;
    this.tokenExpiry = null;
    console.log('Spotify tokens cleared');
  }
}

export default new SpotifyService();
