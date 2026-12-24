# Summer Forest — Playable Slice 1

A family-friendly 3D browser adventure inspired by late-1990s PlayStation Spyro games. Built for Josh and his son to play together on PC with an Xbox controller, plus full keyboard and mouse fallback.

This slice is the Summer Forest homeland: stream, stone steps, ivy arch, courtyard, emerald-crystal dragon rescues, gems, two secrets, stone portals, Zoe the save fairy, cheat skins, and the classic gem-flight return-home sequence.

## Play

```bash
npm install
npm run dev
```

Open the local URL, click **Start Adventure**, and plug in an Xbox controller if you have one.

## Play without npm (Windows tablet / double-click)

```bash
npm install
npm run build:standalone
```

This writes `summer-forest-slice-1.html`, a single self-contained file with Three.js, game code, and CSS inlined. Double-click it in Chrome or Edge. No server, terminal, or extra files are required.

## Controls

### Xbox controller
- Left stick: move and steer
- Right stick or LB / RB: orbit the camera
- Right-stick click or idle follow: camera eases behind Spyro
- A: jump, then press again in the air to glide
- Y: hover lift at the end of a glide
- B or RT: charge
- X or LT: flame breath
- LB + RB or left-stick click: Sparx gem finder
- Start: pause
- Back: show or hide the controls legend

### Keyboard and mouse
- WASD or arrows: move
- Drag the mouse, or Q / E: camera
- Space: jump / glide
- R: hover
- Shift: charge
- F: flame
- Tab or C: Sparx gem finder
- H: controls legend
- M: mute
- T: PS1 retro flavor
- Esc or P: pause

## Slice goals
- Free Nestor, Delbin, and Tomas from emerald crystal
- Charge the cracked courtyard wall for a hidden gem stash
- Climb the ivy tower and catch the egg thief, or glide to the sky alcove egg
- Walk into Glimmer, Idol Springs, or Ocean Speedway for a preview chamber, then fly home through the gem-flight screen
- Pause to try Big Head, Flat, Emerald, and Gold Spyro

Progress saves when Zoe zaps Spyro on a thawed pedestal.
