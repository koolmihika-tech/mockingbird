import Constants from "expo-constants";
import { Platform } from "react-native";

// lrclib.net — free; registering the app only raises the rate limits
// Provides plain lyrics and synced (timestamped) lyrics
const BASE_URL = "https://lrclib.net/api";

// lrclib requires every client to identify itself with its name, version and a
// homepage or email (https://lrclib.net/docs).
const CONTACT = ""; // a public homepage or email address
const CLIENT = `Mockingbird v${Constants.expoConfig?.version ?? "1"}${CONTACT && ` (${CONTACT})`}`;
// The "App ID" of a client-side application from https://lrclib.net/developers.
// It is public, so it can live here. Never put an lrclib API key in the app: that
// is a secret for servers. lrclib rejects wrong IDs with a 401, so leave this
// empty rather than guess.
const APP_ID: string = "Vt0I2bVWWsjoiXjzQUZ53-TaxndEu63fjYektA4IdW8";
// Browsers don't reliably let a page set User-Agent, so web uses lrclib's alternative.
const HEADERS: Record<string, string> = {
  [Platform.OS === "web" ? "Lrclib-Client" : "User-Agent"]: CLIENT,
  ...(APP_ID ? { "Lrclib-App-Id": APP_ID } : {}),
};

export interface LrclibTrack {
  id: number;
  trackName: string;
  artistName: string;
  albumName: string;
  duration: number; // seconds
  plainLyrics: string | null;   // plain text lyrics
  syncedLyrics: string | null;  // LRC format with timestamps e.g. [00:12.34] Line...
}

// Search for lyrics by track + artist name
export async function searchLyrics(
  trackName: string,
  artistName: string
): Promise<LrclibTrack[]> {
  const params = new URLSearchParams({ track_name: trackName, artist_name: artistName });
  const res = await fetch(`${BASE_URL}/search?${params}`, { headers: HEADERS });

  if (!res.ok) throw new Error(`lrclib error: ${res.status}`);

  const json = await res.json();
  return json as LrclibTrack[];
}

// Get lyrics for an exact match (best used after getting artist/track from Genius)
export async function getLyrics(
  trackName: string,
  artistName: string,
  albumName?: string,
  duration?: number
): Promise<LrclibTrack | null> {
  const params = new URLSearchParams({ track_name: trackName, artist_name: artistName });
  if (albumName) params.set("album_name", albumName);
  if (duration) params.set("duration", String(duration));

  const res = await fetch(`${BASE_URL}/get?${params}`, { headers: HEADERS });

  if (res.status === 404) return null; // no match found
  if (!res.ok) throw new Error(`lrclib error: ${res.status}`);

  return (await res.json()) as LrclibTrack;
}

// Parse synced lyrics string into an array of { time (seconds), text } objects
// Useful for highlighting the current line during playback
export function parseSyncedLyrics(lrc: string): { time: number; text: string }[] {
  return lrc
    .split("\n")
    .map((line) => {
      const match = line.match(/^\[(\d+):(\d+\.\d+)\](.*)/);
      if (!match) return null;
      const minutes = parseInt(match[1]);
      const seconds = parseFloat(match[2]);
      return { time: minutes * 60 + seconds, text: match[3].trim() };
    })
    .filter(Boolean) as { time: number; text: string }[];
}

/** A song's pinned lyrics record, or a name match if it has none. */
export async function getSongLyrics(song: { name: string; artist: string; lyricsId?: number }): Promise<LrclibTrack | null> {
  if (song.lyricsId) {
    const res = await fetch(`${BASE_URL}/get/${song.lyricsId}`, { headers: HEADERS });
    if (res.ok) return (await res.json()) as LrclibTrack;
  }
  return getLyrics(song.name, song.artist);
}
