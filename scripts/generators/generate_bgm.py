import numpy as np
import scipy.signal as signal
import wave

SAMPLE_RATE = 44100
DURATION = 129.90
NUM_SAMPLES = int(SAMPLE_RATE * DURATION)
t = np.linspace(0, DURATION, NUM_SAMPLES, endpoint=False)

# 112 BPM financial documentary groove
BPM = 112.0
BEAT = 60.0 / BPM
BAR = BEAT * 4.0

# Chord frequencies (Hz) for Dm -> Bb -> F -> C
# Dm9: D3, F3, A3, C4, E4
# Bbmaj7: Bb2, D3, F3, A3, C4
# Fmaj7: F2, C3, E3, A3, C4
# C: C3, G3, C4, E4, G4

CHORDS = [
    # Dm9
    ([146.83, 174.61, 220.00, 261.63, 329.63], 73.42),
    # Bbmaj7
    ([116.54, 146.83, 174.61, 220.00, 261.63], 58.27),
    # Fmaj7
    ([87.31, 130.81, 164.81, 220.00, 261.63], 87.31),
    # Cadd9
    ([130.81, 196.00, 261.63, 293.66, 329.63], 65.41),
]

left = np.zeros(NUM_SAMPLES, dtype=np.float32)
right = np.zeros(NUM_SAMPLES, dtype=np.float32)

# Synthesize chords & bass
num_bars = int(np.ceil(DURATION / BAR))

for bar_idx in range(num_bars):
    chord_idx = bar_idx % len(CHORDS)
    chord_freqs, bass_freq = CHORDS[chord_idx]
    bar_start_t = bar_idx * BAR
    bar_start_sample = int(bar_start_t * SAMPLE_RATE)
    bar_end_sample = min(int((bar_start_t + BAR) * SAMPLE_RATE), NUM_SAMPLES)
    bar_len = bar_end_sample - bar_start_sample
    if bar_len <= 0:
        break

    tb = np.linspace(0, bar_len / SAMPLE_RATE, bar_len, endpoint=False)
    
    # Pad envelope: gentle attack and release
    pad_env = np.sin(np.pi * np.clip(tb / (BAR * 0.98), 0, 1)) ** 0.6

    # 1. Warm lush pad (multiple detuned sines)
    pad_sig = np.zeros(bar_len, dtype=np.float32)
    for f in chord_freqs:
        # fundamental + warm 2nd harmonic
        pad_sig += 0.22 * np.sin(2 * np.pi * f * tb)
        pad_sig += 0.12 * np.sin(2 * np.pi * (f * 1.002) * tb + 0.3)
        pad_sig += 0.08 * np.sin(2 * np.pi * (f * 2.0) * tb + 0.6)
    pad_sig *= pad_env

    # 2. Warm sub-bass note (pulsing on 8th notes)
    bass_sig = np.zeros(bar_len, dtype=np.float32)
    for beat_i in range(8):
        beat_t0 = beat_i * (BEAT / 2.0)
        beat_s0 = int(beat_t0 * SAMPLE_RATE)
        beat_s1 = min(int((beat_t0 + BEAT / 2.0) * SAMPLE_RATE), bar_len)
        if beat_s1 > beat_s0:
            sub_t = tb[beat_s0:beat_s1] - beat_t0
            # Bass envelope
            b_env = np.exp(-sub_t * 6.5) * (0.8 if beat_i % 2 == 0 else 0.45)
            # Bass wave (sine + warm triangle)
            b_wave = np.sin(2 * np.pi * bass_freq * sub_t) + 0.3 * np.sin(2 * np.pi * (bass_freq * 2) * sub_t)
            bass_sig[beat_s0:beat_s1] += (b_wave * b_env).astype(np.float32)

    # 3. Soft rhythmic high tick / percussion pulse (subtle clockwork feel)
    tick_sig_l = np.zeros(bar_len, dtype=np.float32)
    tick_sig_r = np.zeros(bar_len, dtype=np.float32)
    for tick_i in range(16):
        tick_t0 = tick_i * (BEAT / 4.0)
        tick_s0 = int(tick_t0 * SAMPLE_RATE)
        tick_s1 = min(int((tick_t0 + 0.04) * SAMPLE_RATE), bar_len)
        if tick_s1 > tick_s0:
            st = tb[tick_s0:tick_s1] - tick_t0
            t_env = np.exp(-st * 110.0)
            noise = np.random.uniform(-1, 1, len(st))
            weight = 0.12 if tick_i % 4 == 2 else 0.06
            pan = 0.3 if tick_i % 2 == 0 else -0.3
            tick_sig_l[tick_s0:tick_s1] += (noise * t_env * weight * (1 - pan)).astype(np.float32)
            tick_sig_r[tick_s0:tick_s1] += (noise * t_env * weight * (1 + pan)).astype(np.float32)

    # Add to main buffer with stereo spread
    left[bar_start_sample:bar_end_sample] += pad_sig * 0.95 + bass_sig * 0.45 + tick_sig_l
    right[bar_start_sample:bar_end_sample] += pad_sig * 0.95 + bass_sig * 0.45 + tick_sig_r

# Filter pad/chords with a gentle low-pass filter at 1200 Hz to keep speech super clean
sos = signal.butter(4, 1200, 'lowpass', fs=SAMPLE_RATE, output='sos')
left = signal.sosfilt(sos, left)
right = signal.sosfilt(sos, right)

# Apply master fade in (first 1.5s) and fade out (last 2.0s)
fade_in = np.clip(t / 1.5, 0, 1)
fade_out = np.clip((DURATION - t) / 2.0, 0, 1)
master_env = fade_in * fade_out

left *= master_env
right *= master_env

# Normalize peak to -12 dBFS (0.25) so it starts as a comfortable background level
peak = max(np.max(np.abs(left)), np.max(np.abs(right)))
if peak > 0:
    left = (left / peak) * 0.22
    right = (right / peak) * 0.22

# Convert to 16-bit PCM
left_i16 = (left * 32767).astype(np.int16)
right_i16 = (right * 32767).astype(np.int16)

stereo = np.empty((NUM_SAMPLES * 2,), dtype=np.int16)
stereo[0::2] = left_i16
stereo[1::2] = right_i16

with wave.open("projects/video_001/work/bgm_bed.wav", "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SAMPLE_RATE)
    wf.writeframes(stereo.tobytes())

print("Successfully generated background music bed: projects/video_001/work/bgm_bed.wav")
