import {
    AMBIANCE_MUSIC_VOLUME,
    AUDIO_PATHS,
    AUDIO_VOLUMES
} from './MySceneConfig.js';

export const SceneAudioMixin = {
    initAudio() {
        this.sounds = {};

        for (const [name, path] of Object.entries(AUDIO_PATHS)) {
            const audio = new Audio(path);
            audio.preload = 'auto';
            audio.volume = AUDIO_VOLUMES[name] ?? 0.35;
            audio.loop = name === 'ambiance';
            this.sounds[name] = audio;
        }
    },

    unlockAudio() {
        if (this.audioUnlocked || !this.sounds) return;

        this.audioUnlocked = true;
        for (const audio of Object.values(this.sounds)) {
            audio.load();
            audio.muted = true;
            audio.play()
                .then(() => {
                    audio.pause();
                    audio.currentTime = 0;
                    audio.muted = false;
                })
                .catch(() => {
                    audio.muted = false;
                });
        }

        this.updateAmbianceMusic();
    },

    playSound(name, cooldownMs = 0) {
        if (!this.audioUnlocked || !this.sounds?.[name]) return;

        const now = performance.now();
        if (cooldownMs > 0 && now - (this.lastSoundTimes[name] || 0) < cooldownMs) return;

        this.lastSoundTimes[name] = now;
        const audio = this.sounds[name];
        audio.pause();
        audio.currentTime = 0;
        audio.play().catch(() => {});
    },

    stopSound(name) {
        const audio = this.sounds?.[name];
        if (!audio) return;

        audio.pause();
        audio.currentTime = 0;
    },

    updateAmbianceMusic() {
        const audio = this.sounds?.ambiance;
        if (!audio) return;

        audio.volume = AMBIANCE_MUSIC_VOLUME;

        if (
            this.ambianceMusicEnabled &&
            this.audioUnlocked &&
            this.gameStarted &&
            !this.gameOver &&
            !this.gameWon
        ) {
            audio.play().catch(() => {});
        } else {
            audio.pause();
        }
    }
};
