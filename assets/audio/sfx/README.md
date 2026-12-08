# SFX library

Every cue needs a visible cause on that frame. All files are levelled to a −3.1 dBFS peak;
`reel.py mix` sets the level per type. `type` is the name used in `work/sfx.json`.

| type | File | Cause |
|---|---|---|
| whoosh | `whoosh_smooth.wav` | cut, wipe, scene change |
| pop | `pop_clean.wav` | word, badge or line appears |
| chime | `chime_accent.wav` | gold, price or positive reveal |
| hit | `hit_impact.wav` | hard reveal, title |
| riser | `riser_tension.wav` | 0.55 s build into a reveal |
| riser_short | `riser_short.wav` | 2.6 s build |
| riser_long | `riser_long.wav` | 5 s build |
| tick | `lock_tick.wav` | needle / pin locks on a level |
| thud | `stamp_thud.wav` | stamp slams in |
| sub | `camera_sub_punch.wav` | camera punch-in on a key word |
| tap | `button_tap.wav` | button press (FOLLOW) |
| snap | `snap.wav` | quick snap / card flip |
| glitch | `glitch_cut.wav` | glitch cut |
| gate | `gate_lock.wav` | gate / lock closes |
| counter | `counter_ticks_1s.wav` | number counting up (1 s) |
| counter_long | `counter_ticks_1_6s.wav` | number counting up (1.6 s) |
| sting | `brand_sting.wav` | 2 s brand sting |
| series_sting | `intro_series_sting.wav` | 5.4 s NEPSE Files film sting |
| heartbeat | `heartbeat.wav` | one soft lub-dub (0.75 s); a heart visibly beats |
| crack | `crack.wav` | brittle crack; something visibly splits (plaque cap) |
| scan_sweep | `scan_sweep.wav` | 1.7 s airy rising sweep; an X-ray / scan band crosses the frame |
| dive_whoosh | `dive_whoosh.wav` | 2 s deep whoosh + sub drop; camera dives into the body / organ |
| flow_bed | `flow_bed.wav` | 12 s underwater blood-flow ambience with pulse; camera is inside a vessel (chain cues 11 s apart) |
| monitor_beep | `monitor_beep.wav` | soft ECG monitor beep; an ECG spike draws |
| flatline | `flatline.wav` | 2.2 s monitor tone; ECG line goes flat |
| balloon_hiss | `balloon_hiss.wav` | 2 s rising pressure hiss; a balloon inflates |
| stent_click | `stent_click.wav` | metallic click-lock; a stent / mesh locks open |
| sticky_tick | `sticky_tick.wav` | tiny organic tick; a cell / platelet sticks |
| flow_rush | `flow_rush.wav` | 1.8 s opening rush; blocked flow is released |
| clot_thud | `clot_thud.wav` | muffled thud; a clot seals the vessel |
| dial_102 | `dial_102.wav` | DTMF 1-0-2; the 102 dial pad is pressed |
| end_chime | `end_chime.wav` | warm 3 s bell; end card / name lockup lands |
| horn | `horn.wav` | in-house two-tone car horn 0.55 s (ffmpeg sine 415+523 Hz, bit-crushed); traffic gags |
| whistle | `whistle.wav` | traffic-police pea whistle, two blasts (0.9 s); police raises a hand / blows |
| scooter_peep | `scooter_peep.wav` | thin scooter "peep-peep" (0.45 s); a scooter or bike honks |
| traffic_bed | `traffic_bed.wav` | 12 s Kathmandu jam ambience: engine rumble + distant horns; scene is a busy road (chain cues 11 s apart, `dur` to cut) |
| ghanti | `ghanti.wav` | small temple bell, 3.2 s ring; a bell, a home or puja moment, warm end card |
| scratch | `scratch.wav` | comedy record scratch (0.42 s); the frame freezes on a gag ("caught!") |

Licence: all in-house (`whoosh`…`riser` project-supplied, the rest synthesised). Rules: no cue
under plain talking-head speech, no loud hit over a key word, no shower in the last 20 s.
