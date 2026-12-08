import numpy as np
import wave

SAMPLE_RATE = 48000

def create_smooth_whoosh(duration=0.32):
    """Subtle, cinematic, soft transition whoosh."""
    n = int(SAMPLE_RATE * duration)
    t = np.linspace(0, duration, n, endpoint=False)
    noise = np.random.uniform(-1, 1, n)
    # Gaussian bell curve envelope
    env = np.exp(-((t - duration * 0.45) ** 2) / (2 * (duration * 0.16) ** 2))
    # Gentle low-pass filtering
    filtered = np.zeros(n)
    alpha = 0.12
    for i in range(1, n):
        filtered[i] = filtered[i-1] * (1 - alpha) + noise[i] * alpha
    filtered = filtered - np.mean(filtered)
    
    # Soft low air body
    freq = np.linspace(150, 380, n)
    phase = 2 * np.pi * np.cumsum(freq) / SAMPLE_RATE
    air = np.sin(phase) * env * 0.25
    
    sig = (filtered * env * 0.75 + air)
    sig = sig / (np.max(np.abs(sig)) + 1e-6)
    return sig * 0.25

def create_pop(duration=0.08, f_start=850, f_end=160):
    t = np.linspace(0, duration, int(SAMPLE_RATE * duration), endpoint=False)
    freq = f_start * ((f_end / f_start) ** (t / duration))
    phase = 2 * np.pi * np.cumsum(freq) / SAMPLE_RATE
    env = np.exp(-t * 40)
    sig = np.sin(phase) * env
    sig = sig / (np.max(np.abs(sig)) + 1e-6)
    return sig * 0.35

def create_chime(duration=0.75):
    t = np.linspace(0, duration, int(SAMPLE_RATE * duration), endpoint=False)
    freqs = [1046.5, 1318.5, 1567.9, 2093.0]
    weights = [0.4, 0.3, 0.2, 0.1]
    sig = np.zeros_like(t)
    for f, w in zip(freqs, weights):
        env = np.exp(-t * (4 + f / 500))
        sig += w * np.sin(2 * np.pi * f * t) * env
    sig = sig / (np.max(np.abs(sig)) + 1e-6)
    return sig * 0.35

def create_hit(duration=0.35):
    t = np.linspace(0, duration, int(SAMPLE_RATE * duration), endpoint=False)
    freq = 100 * np.exp(-t * 12)
    phase = 2 * np.pi * np.cumsum(freq) / SAMPLE_RATE
    sub = np.sin(phase) * np.exp(-t * 9)
    click = np.random.uniform(-1, 1, len(t)) * np.exp(-t * 60)
    sig = sub * 0.75 + click * 0.25
    sig = sig / (np.max(np.abs(sig)) + 1e-6)
    return sig * 0.32

def create_riser(duration=0.55):
    t = np.linspace(0, duration, int(SAMPLE_RATE * duration), endpoint=False)
    freq = 180 * ((1000 / 180) ** (t / duration))
    phase = 2 * np.pi * np.cumsum(freq) / SAMPLE_RATE
    env = (t / duration) ** 2
    noise = np.random.uniform(-1, 1, len(t)) * env * 0.20
    sig = (np.sin(phase) * env * 0.8 + noise)
    sig = sig / (np.max(np.abs(sig)) + 1e-6)
    return sig * 0.28

# Total duration: 129.9 seconds
total_samples = int(SAMPLE_RATE * 129.9)
sfx_bed = np.zeros((total_samples, 2), dtype=np.float32)

def add_sfx(sound, at_sec, pan=0.0, vol=1.0):
    start = int(at_sec * SAMPLE_RATE)
    end = start + len(sound)
    if start >= total_samples:
        return
    if end > total_samples:
        sound = sound[:total_samples - start]
        end = total_samples
    left_gain = vol * (1.0 - max(0.0, pan))
    right_gain = vol * (1.0 + min(0.0, pan))
    sfx_bed[start:end, 0] += sound * left_gain
    sfx_bed[start:end, 1] += sound * right_gain

# Clean, sparse cues with proper silences during speech:
cues = [
    # 1.10s: Smooth transition to Gold Hook Scene ("3 lakh pugyo!")
    (create_smooth_whoosh(), 1.10, 0.0, 0.70),
    (create_chime(), 1.35, 0.0, 0.65),
    
    # 2.65s: Secondary surge burst ("30000 le badhyo!")
    (create_smooth_whoosh(), 2.65, 0.0, 0.75),
    (create_hit(), 2.70, 0.0, 0.70),
    
    # 5.05s: Smooth transition back to talking head
    (create_smooth_whoosh(), 5.05, 0.0, 0.65),
    
    # 15.30s: Series Opener transition
    (create_riser(), 14.80, 0.0, 0.60),
    (create_smooth_whoosh(), 15.30, 0.0, 0.75),
    (create_hit(), 15.35, 0.0, 0.75),
    
    # 18.18s: Smooth transition back to talking head
    (create_smooth_whoosh(), 18.18, 0.0, 0.65),
    
    # 19.95s: "90 SEC" enlarged centerized hero badge punch & chime
    (create_pop(), 19.94, 0.0, 0.70),
    (create_chime(), 19.96, 0.0, 0.60),
    
    # 22.90s: Chapter 01
    (create_smooth_whoosh(), 22.90, 0.0, 0.70),
    (create_hit(), 22.95, 0.0, 0.70),
    
    # 24.70s: Properties
    (create_smooth_whoosh(), 24.70, 0.0, 0.55),
    (create_pop(), 28.38, -0.1, 0.55),
    (create_pop(), 30.18, 0.0, 0.55),
    (create_pop(), 31.06, 0.1, 0.55),
    
    # 33.16s: Timeline
    (create_smooth_whoosh(), 33.16, 0.0, 0.65),
    (create_chime(), 33.70, 0.0, 0.65),
    
    # 39.58s: Not only
    (create_smooth_whoosh(), 39.58, 0.0, 0.60),
    
    # 41.64s: Global Demand
    (create_smooth_whoosh(), 41.64, 0.0, 0.70),
    (create_pop(), 44.38, 0.0, 0.55),
    (create_pop(), 46.54, 0.1, 0.55),
    
    # 51.78s: Central Bank Stats
    (create_smooth_whoosh(), 51.78, 0.0, 0.70),
    (create_chime(), 54.16, 0.0, 0.70),
    
    # 61.50s: Talking head ("Aba problem chai ke ho?")
    (create_smooth_whoosh(), 61.50, 0.0, 0.65),
    
    # 63.05s: Smooth transition to Supply Gap Scene (cuts dead pause cleanly!)
    (create_smooth_whoosh(), 63.05, 0.0, 0.70),
    (create_hit(), 63.10, 0.0, 0.65),
    
    # 67.82s: Mine Timeline
    (create_smooth_whoosh(), 67.82, 0.0, 0.70),
    (create_pop(), 70.68, -0.1, 0.55),
    (create_pop(), 71.60, 0.0, 0.55),
    (create_pop(), 72.40, 0.1, 0.55),
    
    # 73.80s: Supply response
    (create_smooth_whoosh(), 73.80, 0.0, 0.65),
    
    # 78.26s: Nepal Chapter
    (create_smooth_whoosh(), 78.26, 0.0, 0.70),
    
    # 83.02s: Import Chain
    (create_smooth_whoosh(), 83.02, 0.0, 0.65),
    (create_pop(), 86.10, -0.1, 0.55),
    (create_pop(), 90.10, 0.1, 0.55),
    
    # 93.78s: Duty Doubled
    (create_smooth_whoosh(), 93.78, 0.0, 0.70),
    (create_chime(), 96.54, 0.0, 0.70),
    
    # 100.78s: Price Divergence (Nepal vs Global)
    (create_smooth_whoosh(), 100.78, 0.0, 0.70),
    (create_pop(), 102.50, 0.0, 0.55),
    
    # 107.03s: Talking head recap & 3 Key Factors
    (create_smooth_whoosh(), 107.03, 0.0, 0.65),
    (create_pop(), 108.30, -0.1, 0.60),  # Scarcity
    (create_pop(), 110.50, 0.0, 0.60),   # Global Demand
    (create_pop(), 112.20, 0.1, 0.60),   # Supply & Duty
    (create_chime(), 113.80, 0.0, 0.75), # 3 Lakh Equation result
    
    # 118.50s: Next Episode 02 Teaser Scene
    (create_smooth_whoosh(), 118.50, 0.0, 0.70),
    (create_chime(), 119.20, 0.0, 0.65),
    
    # 125.70s: Return to smiling speaker & Radiant Golden FOLLOW CTA trigger
    (create_smooth_whoosh(), 125.70, 0.0, 0.65),
    (create_chime(), 125.96, 0.0, 0.80),
    (create_pop(), 126.00, 0.0, 0.75)
]

for snd, at_t, p, v in cues:
    add_sfx(snd, at_t, p, v)

# Peak limiter
max_val = np.max(np.abs(sfx_bed))
if max_val > 0.75:
    sfx_bed = sfx_bed * (0.75 / max_val)

int_sfx = (sfx_bed * 32767).astype(np.int16)
with wave.open('projects/video_001/work/sfx_bed.wav', 'wb') as f:
    f.setnchannels(2)
    f.setsampwidth(2)
    f.setframerate(SAMPLE_RATE)
    f.writeframes(int_sfx.tobytes())

print(f"Generated clean smooth SFX bed with {len(cues)} cues and proper silences!")
