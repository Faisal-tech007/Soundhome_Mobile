import type { Ad, AudioFile, Play, Song, SoundHomeApi } from '@/api/types';

export type AudioStatus = { position: number; duration: number; playing: boolean; finished: boolean; failed: boolean };

/** The sound itself. The real one is in audio-output.ts; tests use a fake. */
export interface AudioOutput {
  load(file: AudioFile, info: { title: string; artist: string }): void;
  play(): void;
  pause(): void;
  seek(seconds: number): void;
  stop(): void;
  onStatus(listener: (status: AudioStatus) => void): void;
}

export type PlayerState = {
  /** What the player shows. While an ad plays, this is the song that comes after it. */
  song: Song | null;
  ad: Ad | null;
  playing: boolean;
  failed: boolean;
  position: number;
  duration: number;
};

const closed: PlayerState = { song: null, ad: null, playing: false, failed: false, position: 0, duration: 0 };

const REPORT_EVERY_SECONDS = 15;

/** Runs the queue, ads and play reports. Knows nothing about screens. */
export class PlayerEngine {
  private state = closed;
  private queue: Song[] = [];
  private play: Play | null = null;
  private reportedAt = 0;
  /** Ad sound already heard in full. A short jingle repeats until the ad's time is up. */
  private adSecondsDone = 0;
  /** Goes up on every new request, so a slow answer to an old one is ignored. */
  private request = 0;
  /** True once the loaded file is really playing. Late messages about the previous file arrive before that. */
  private started = false;
  private listeners = new Set<() => void>();

  constructor(
    private output: AudioOutput,
    private api: Pick<SoundHomeApi, 'startPlay' | 'reportProgress' | 'completeAd'>,
    /** Played when an ad brings no sound of its own. A silent app is put to sleep once the phone locks. */
    private jingle: AudioFile,
  ) {
    output.onStatus((status) => this.receive(status));
  }

  getState = () => this.state;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };

  /** Plays a song from a list, or pauses and resumes it if it is already the current one. */
  playFrom(list: Song[], song: Song) {
    if (song.locked) return;
    this.queue = list.filter((s) => !s.locked);
    if (this.state.ad) this.set({ song });
    else if (this.state.song?.id === song.id) this.toggle();
    else void this.start(song);
  }

  toggle() {
    const { song, playing, failed } = this.state;
    if (!song) return;
    if (failed) return void this.start(song);
    if (playing) {
      this.output.pause();
      this.report();
    } else {
      this.output.play();
    }
    this.set({ playing: !playing });
  }

  next() {
    this.step(1);
  }

  /** Goes back to the start of the song first, then to the one before. */
  previous() {
    if (this.state.position > 3) this.seek(0);
    else this.step(-1);
  }

  seek(seconds: number) {
    if (!this.state.song || this.state.ad) return;
    const position = Math.max(0, Math.min(seconds, this.state.duration));
    this.output.seek(position);
    this.reportedAt = position;
    this.set({ position });
  }

  /** The X button: stops the sound and closes the player. */
  close() {
    this.report();
    this.request++;
    this.play = null;
    this.output.stop();
    this.set(closed);
  }

  private step(by: number) {
    const { song, ad } = this.state;
    if (!song || ad || this.queue.length === 0) return;
    const at = this.queue.findIndex((s) => s.id === song.id);
    void this.start(this.queue[(at + by + this.queue.length) % this.queue.length]);
  }

  private async start(song: Song) {
    this.report();
    const request = ++this.request;
    this.play = null;
    this.started = false;
    this.output.pause();
    this.set({ song, ad: null, playing: true, failed: false, position: 0, duration: song.durationSeconds });
    try {
      const { play, ad } = await this.api.startPlay(song.id);
      if (request !== this.request) return;
      if (ad) {
        this.adSecondsDone = 0;
        this.set({ ad, duration: ad.seconds });
        this.output.load(ad.audioUrl ?? this.jingle, { title: ad.show?.name ?? 'SoundHome Premium', artist: 'Ad' });
      } else {
        this.play = play;
        this.reportedAt = 0;
        this.output.load(play.streamUrl, { title: song.title, artist: song.artist.name });
      }
      // The listener may have pressed pause while we waited.
      if (this.state.playing) this.output.play();
    } catch {
      if (request === this.request) this.set({ playing: false, failed: true });
    }
  }

  private receive(status: AudioStatus) {
    const { song, ad } = this.state;
    if (!song || (!ad && !this.play)) return;
    if (status.failed) {
      if (ad) void this.finishAd(ad);
      else this.set({ playing: false, failed: true });
      return;
    }
    if (!this.started) {
      if (!status.playing || status.finished) return;
      this.started = true;
    }
    if (ad) return this.receiveAd(ad, status);
    if (status.finished) {
      this.set({ position: this.state.duration });
      this.step(1);
      return;
    }
    this.set({
      playing: status.playing,
      position: status.position,
      duration: status.duration > 0 ? status.duration : this.state.duration,
    });
    if (status.position - this.reportedAt >= REPORT_EVERY_SECONDS) this.report();
  }

  private receiveAd(ad: Ad, status: AudioStatus) {
    if (status.finished) this.adSecondsDone += status.duration;
    const heard = this.adSecondsDone + (status.finished ? 0 : status.position);
    if (heard >= ad.seconds - 0.1) return void this.finishAd(ad);
    if (status.finished) {
      this.output.seek(0);
      this.output.play();
    }
    this.set({ position: heard, playing: status.playing || status.finished });
  }

  private async finishAd(ad: Ad) {
    const request = ++this.request;
    this.started = false;
    this.output.pause();
    try {
      await this.api.completeAd(ad.id);
    } catch {
      // Asking for the song below tells us whether the server still wants an ad.
    }
    if (request === this.request && this.state.song) await this.start(this.state.song);
  }

  private report() {
    if (!this.play) return;
    this.reportedAt = this.state.position;
    // A lost report is not worth stopping the music for.
    this.api.reportProgress(this.play.id, this.state.position).catch(() => {});
  }

  private set(change: Partial<PlayerState>) {
    this.state = { ...this.state, ...change };
    this.listeners.forEach((listener) => listener());
  }
}
