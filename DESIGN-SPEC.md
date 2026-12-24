# Summer Forest Playable Slice — Design Specification

**Status:** Locked direction for the next build. Do not treat the current standalone HTML as the visual or audio target.

**Date:** December 24, 2026

**Scope:** Summer Forest 3D Playable Slice. This document locks the agreed look of Ripto, Gulp, the homeland, and Spyro, and the agreed sound of the homeworld. Game code is unchanged by this document.

---

## Design mandate

**The game must stay faithful to the original PlayStation *Spyro: Year of the Dragon* homeworld aesthetic and feel.**

This is the primary guiding principle. Every other decision in this spec serves it: Ripto and Gulp, the world elements, Spyro's look, and the music.

The environments, character proportions, color palettes, and overall presentation should evoke the original PlayStation 1 homeworlds the caller is nostalgic for. A later build is on-spec only when play feels like those homeworlds: the land, the characters' proportions, the colors, and the way the scene is presented.

The homeworlds this mandate points at are the original *Year of the Dragon* PlayStation homeworlds: **Sunrise Spring**, **Midday Gardens**, **Evening Lake**, and **Midnight Mountain**.

If a later choice about Ripto, the world, Spyro, or the music would pull the game away from that homeworld feel, that choice loses. The more specific notes below still apply, and they are read in service of this mandate.

**Sources used:**

- `docs/realm-structure-document.md` (Draft 2.1)
- `docs/voice-and-dialogue-guide.md`
- `docs/ps1-spyro-craft-details.md`
- The current playable build: `src/models.js`, `src/world.js`, `src/audio.js`, `src/ps1.js`, and `summer-forest-slice-1.html`
- The caller's direction on this slice: the villain is the agreed Ripto design (spoken earlier as "Riptor"), the world should match the Summer Forest shapes already written down, Spyro should look like the original Spyro character, and the music should be a soft ambient homeworld loop closer to piano and real instruments
- The caller's design mandate: stay faithful to the original PlayStation *Spyro: Year of the Dragon* homeworld aesthetic and feel, including environments, character proportions, color palettes, and overall presentation

**What this project does not currently contain:** no approved sketches, paintings, model sheets, or reference screenshots of Ripto, Gulp, Spyro, or the homeland. The only pictures in the workspace are screenshots of the current placeholder build, plus a simple favicon. Until reference art is added, the written notes below are the lock.

**Name lock:** the villain's name is **Ripto**, the original PlayStation *Spyro 2: Ripto's Rage!* name. "Riptor" is the same character.

---

## How to use this spec

Read the design mandate first. Sections 1 through 5 serve that mandate.

Sections 1 through 4 each have two parts:

1. **Agreed direction** — what the next build must match.
2. **Not this** — what the current placeholder build shows instead.

Section 6 lists the decisions the caller still needs to make before art and audio production.

A later build is on-spec only when the design mandate is visible and audible in play, and when the agreed direction in each section is visible and audible too, including with the PS1 retro toggle off. Turning retro mode off does not fix the placeholders.

---

## 1. Ripto and Gulp

Ripto and Gulp serve the design mandate. Their proportions, colors, and presentation should feel at home in an original PlayStation *Year of the Dragon* homeworld: readable, rounded, and cartoon-safe, with the same nostalgic homeworld presence as the land around them.

### Agreed direction

**Who they are**

- Ripto is the villain. He has come back through time for revenge, with **Gulp** at his side.
- He freezes the dragons' happiest memories in **emerald crystal**. Frost creeps inward from the outer edges of Summer Forest.
- Tone is cozy and hopeful. Ripto is a petty, loud, cartoon-grumpy tyrant. Gulp is a bumbling slapstick sidekick. Both are funny and never scary. Safe for a 3-year-old.

**Ripto's appearance and presence**

- Short and **toad-like**. A little guy with a Napoleon complex: vain, frustrated, short-tempered, and spiteful, played as a Saturday-morning-cartoon grouch.
- He wears a **cape** and carries a **scepter**. He is vain about both.
- He sniffs the air when checking for dragons.
- He looks grumpy and cartoon-menacing. He is never creepy, sinister, or nightmare-like.
- Family-friendly staging: cartoon tantrums and slapstick bonks. No on-screen harm beyond that.

**Gulp's appearance and presence**

- Large, simple-minded, and food-obsessed. Comic relief.
- Often gives Ripto a ride, which makes Ripto look taller.
- Communicates with grunts, gulps, chewing, and confused head tilts. No full sentences in this Spyro 2-style game.
- Gentle and silly. Never menacing.

**Where they appear**

- The homeland shows their curse: emerald crystals, creeping frost, and the iced-over path to the arena.
- The finale is **Ripto's Arena**, a frosty arena above the clouds, where Ripto and Gulp make their stand.
- Beating them melts the last of the ice and restores Summer Forest.

**Art target for both characters**

- Smooth, rounded late-1990s PlayStation shading, with the era's charming imperfections.
- Readable silhouettes at play distance: Ripto's short toad-like body, cape, and scepter; Gulp's large ride-beast body.

### Not this

The current standalone build has **no Ripto model and no Gulp model**.

- Ripto's name appears in dialogue, in the locked portal label "Ripto's Arena", and in the frost-sealed portal hint.
- There is no cape, no scepter, no toad-like body, no Gulp, and no boss scene.
- The arena portal is a simple stone-block arch with a pale disc and an ice chunk. Walking into it does not show Ripto or Gulp.
- The villain exists only as text.

---

## 2. World and environment

The world serves the design mandate. Summer Forest's stream, steps, ivy arch, castle, sky, and floating islands stay required, and they must be built so the homeland evokes an original PlayStation *Year of the Dragon* homeworld: the environment shapes, the color palette, and the overall presentation.

### Agreed direction

**Homeland:** Summer Forest, with its welcoming castle entrance. Original PlayStation Spyro names throughout.

**Arrival, in this order**

1. Spyro lands in a **sunlit grassy basin** beside a **gentle, clear stream** that runs down from the castle.
2. A short run along the stream leads to **wide, worn stone steps**.
3. The steps climb to a **grand stone archway draped in ivy**. Beyond it is the **castle courtyard**.
4. Above everything: a **dreamy pastel gradient sky**, peach and pink at the horizon, fading up into soft sky blue, with **hazy low-poly hills and floating islands** far away.

**Layout, warm heart at the center, frost at the rim**

- **Heart, the courtyard:** grand archway, Nestor freed from emerald crystal, the Gem Vault, and the Castle Keep doors.
- **Inner Garden Ring:** sunny lawns, flower beds, a fountain, and the stream. Portals for Glimmer, Idol Springs, and the optional Ocean Speedway.
- **Outer Wall Ring:** castle walls, towers, and a **moat fed by a small waterfall**. Portals for Hurricos, Colossus, and Sunny Beach, iced shut at first.
- **The Frozen Rim:** far castle walls, outer cliffs, and the skyline, where frost is thickest. High above the keep sits the portal to Ripto's Arena.
- **Retreat Pier** (after Ripto is beaten): a little dock on the moat with a sleeping portal boat to Dragon Shores.

**Look of the land**

- A large castle is the centerpiece, surrounded by a moat sourced from a waterfall.
- Smooth, rounded late-1990s PlayStation shading. Soft low-poly vistas. Long views: from the stream basin the player should see the keep, a high ledge, and the realm portals.
- Warm stone, rich greens, flowers, and flowing water in thawed areas.
- Portals are arches. The sky of each realm is visible through the arch. Iced-over portals stay frosted until unlocked.

**Frost look**

- Pale blue-white frost over the grass.
- Icicles on archways.
- Frozen streams and fountains.
- Snowflakes drifting.
- Colors washed toward icy blue.
- Ice is sparkly and wintry, more like a snow day than a threat.
- Freeing an emerald dragon sends a visible crack through the ice, a bright green shimmer, and a chime. A chunk of frost shatters and melts.

**Homeland counts written in the realm notes** (still listed as proposals in that draft; see Open questions)

- 400 homeland gems, including secret stashes.
- 4 crystallized homeland dragons: Nestor, Delbin, Tomas, Argus.
- 3 dragon eggs, all in secrets.

**Slice landmarks that must read as Summer Forest, even in a first playable**

- Stream, worn steps, ivy arch, courtyard, castle keep.
- Pastel sky with distant hills and floating islands.
- Emerald crystal dragons.
- Frost that reads as ice on the land, not only a pale ring on the grass.

### Not this

The current build uses the Summer Forest names and a rough path from stream to steps to arch to courtyard, then fills that path with untextured primitives.

- Ground is a flat green disc. The courtyard is a tan cylinder with a circle of square tiles.
- The stream is a flat blue plane with a few squashed rock spheres.
- Steps are plain boxes. The arch is two cylinders and a half-torus, with green balls stuck on for ivy.
- The castle keep is a stone cylinder with a pink cone roof and two cone-capped turrets. Outer towers are the same cylinder-and-cone kit.
- Trees are a brown cylinder under two green balls. Flowers are a thin stem and a colored ball.
- Distant "floating islands" are purple cones on short cylinders. Hills are flattened spheres. Clouds are stretched pale spheres.
- There is **no moat and no waterfall**.
- There is no modeled castle architecture, no textured stone, no textured grass, and no shadow casting.
- Materials are flat `MeshLambertMaterial` colors. Lighting is one hemisphere light and one directional light, plus peach fog.
- The sky shader does fade peach and pink into blue, which is the one sky note the build already attempts. The land under it still reads as toy blocks.
- Frost is a pale ring on the grass and a few ice cones. There are no icicles on the arch, no frozen stream or fountain, and no drifting snowflakes.
- Screenshots of this build show a gem counter topping out at **375** or **393**, **3** homeland dragons, and **2** eggs. The realm notes call for 400 gems, 4 homeland dragons, and 3 eggs.
- Portal preview rooms, such as Glimmer, are a flat teal disc inside a cyan sphere with octahedron crystals, not glowing crystal caverns.
- The PS1 retro toggle adds low resolution, dither, and vertex snap. With retro off, the same primitive shapes remain.

---

## 3. Spyro

Spyro serves the design mandate. His proportions, colors, and presentation should match the original PlayStation homeworld feel the caller is nostalgic for, including the *Year of the Dragon* homeworlds. He must read as the original Spyro character in that world.

### Agreed direction

**Who he is**

- The player character is **Spyro**, the original PlayStation dragon. Cheeky, confident, and eager.
- Sparx flies with him. Sparx's health colors stay classic: gold, then blue, then green, then gone. Losing Sparx stays gentle for a toddler.

**How he must look**

- The **original Spyro character look**: a small purple dragon a player can recognize as Spyro at a glance.
- Readable dragon anatomy, not a mascot blob:
  - a distinct head and snout
  - horns and crest
  - a neck, body, and limbs that read as a dragon
  - wing membranes that read as wings
  - a tail that reads as a tail
- Classic coloring as the default "Classic Spyro" look: purple body, warm belly and snout, warm wings, light horns. Exact paint values wait on the open questions below.
- Smooth, rounded late-1990s PlayStation shading, matching the homeland art target.
- Playful idle life when standing still, such as a tail chase, a yawn, or a look at Sparx, so standing still is fun for a toddler.
- Other homeland dragons, including Nestor, Delbin, Tomas, and Argus, should also read as dragons, each with his own look, rather than recolors of the same blob.

**Cheat-style skins already named in the notes**

These stay unlockable looks on top of the classic model, not a replacement for it:

- Big Head Spyro
- Flat Spyro
- Retro color swaps: emerald, gold, black, and blue
- Sunglasses Spyro

The current pause menu only offers Big Head, Flat, Emerald, Gold, and Classic. Black, blue, and sunglasses are still named in the realm notes.

### Not this

The current Spyro is a cluster of untextured primitives with solid colors.

- Body, belly, neck, skull, snout, and jaw are spheres.
- Horns and crest are cones. Eyes are white and dark spheres.
- Wings are flat orange shapes with a thin capsule bone.
- Legs are capsules with ball feet. The tail is a chain of beads.
- Default colors in the build are purple `0x7a4dff`, belly `0xffb347`, horns `0xffd36a`, and wings `0xff9a3c`. Those colors sit on the blob shapes; they do not make the model read as the original Spyro.
- From behind, in the courtyard, and during the gem flight, he reads as a purple ball with orange wings and cone horns.
- The favicon is the same simple purple-and-orange blob.
- Rescued dragons are the same recipe in green: sphere body, sphere head, cone horns, ball eyes.
- Big Head and Flat only scale or squash that same primitive model.
- There are no textures, no sculpted forms, and no original-Spyro silhouette.

---

## 4. Audio

The music serves the design mandate. The homeworld loop should support the same nostalgic PlayStation homeworld feel as the picture: soft, ambient, and closer to piano and real instruments, so the sound belongs with an original *Year of the Dragon* homeworld.

### Agreed direction

**Homeworld music**

- Summer Forest gets a **soft ambient homeworld loop**, in the spirit of the original Summer Forest theme, which the craft notes describe as relying on ambience.
- The sound is closer to **piano and real instruments** than to chip tones.
- The craft notes on Stewart Copeland's original scores: bright piano, real percussion, acoustic and rock color, and a warm homeworld atmosphere. For this slice, the locked target is the soft ambient homeworld loop, not a busy action cue.
- Frozen areas: the homeland theme plays quieter and slower, with a tinkly, muffled icy layer. Icy, glassy tones in frozen areas, warming back toward piano as the frost retreats.
- Thawed areas: the music swells back to its full warm melody.

**Sound effects that belong with that world**

- Gems: a bright, short "tink".
- Crystal break: a warm chime, not a harsh shatter.
- Portals: a soft shimmer heard before the portal is seen.
- Whirlwinds: a slight tinkling.
- Dragon rescue: a warm chime with the green flash.
- Zoe's save: a friendly checkpoint zap.

**Realm music named for later worlds** (not required to finish this homeland slice, recorded here so the homeworld loop is not reused as every realm's song)

- Glimmer: light bells, plucked harp, a bouncy melody with a cave echo.
- Idol Springs: playful mallets, light drums, bubbling water.
- Hurricos: buzzy synths, clanking percussion, whooshing wind. Thunder stays a soft rumble.
- Colossus: bold horns, rolling drums, uplifting strings.
- Sunny Beach: soft relaxed melody, steel-drum touches, gentle waves.

**Delivery**

- The playable slice should play recorded or rendered instrument sound for the homeworld loop. Browser oscillator beeps are not the target.
- Mute and volume still need to work on the family PC and tablet.

### Not this

The current build has **no music files and no sound files**. Everything is synthesized in the browser with the Web Audio API.

- The homeworld "music" is a looping step sequencer in `src/audio.js`.
- Melody notes are **triangle-wave** oscillators, labeled marimba in the code.
- Bass notes are **sine-wave** oscillators.
- The only percussion is a short burst of **white noise**.
- Sound effects use sine, triangle, square, and sawtooth oscillators, plus noise bursts.
- There is no piano, no recorded instrument, no sampled ambience, and no Stewart Copeland recording.
- Frost only swaps the oscillator melody table and slows the step time. It does not add a real icy instrument layer.
- The result is a repeating browser beep loop, which is what the caller rejected.

---

## 5. Shared art and presentation rules

These apply to Ripto, Gulp, Spyro, and the homeland together. They serve the design mandate.

**Agreed**

- Faithfulness to the original PlayStation *Year of the Dragon* homeworld aesthetic and feel is the primary rule. Environments, character proportions, color palettes, and overall presentation evoke those homeworlds.
- Late-1990s PlayStation Spyro feel: full 3D movement, readable landmarks, and charming low-poly forms.
- Smooth, rounded shading. Soft pastel light. Warm stone and greens in thawed Summer Forest.
- Villains and ice stay cartoon-safe for a 3-year-old.
- The optional PS1 retro toggle may remain as a flavor mode. The default clean view must already match this spec, including the homeworld mandate.

**Not this**

- Untextured spheres, cylinders, cones, and boxes standing in for characters and architecture.
- A retro filter used as a substitute for modeled forms, surfaces, and lighting.
- Flat toy colors with no surface detail, presented as the finished Summer Forest look.

---

## 6. Open questions for the caller

These are not locked. The next art or audio pass should wait on the answers that affect that pass.

### Characters

1. **Ripto color scheme.** The notes lock "short, toad-like, cape, and scepter." They do not lock body color, cape color, scepter color, eye color, or clothing. Which palette should the model use?
2. **Gulp color scheme and body.** The notes lock large, food-obsessed, and Ripto's ride. They do not lock Gulp's colors, hide, or how close he stays to the original Spyro 2 Gulp silhouette.
3. **How close to the original PlayStation models.** Should Ripto, Gulp, and Spyro follow the 1998–1999 PlayStation silhouettes closely, or a new family-friendly sculpt that still reads as those characters?
4. **Spyro reference.** There is no approved Spyro model sheet in the project. Which reference should art match: original PlayStation Spyro, a specific screenshot the caller has, or a new drawing that still reads as the original character?
5. **Spyro paint.** Confirm the classic purple, belly, wing, and horn colors, and whether the PlayStation-era orange wings and crest stay as they were.
6. **Other dragons.** Nestor, Delbin, Tomas, and Argus need distinct looks. Should they follow their original PlayStation designs?

### World

7. **Texture style.** Smooth rounded shading is locked. Still open: painted textures, vertex colors only, or a mix. Also open: how much PlayStation texture wobble and low-resolution paint belongs in the default clean view.
8. **Castle and moat in this slice.** The realm notes require a castle centerpiece, moat, and waterfall. Should this playable slice rebuild those now, or keep a smaller courtyard slice until the character models are approved?
9. **Floating islands.** The notes ask for hazy floating islands in the distance. Should those be scenic only, or reachable?
10. **Homeland counts.** The realm draft still asks whether 400 gems, 4 dragons, and 3 eggs are the right range. The current build does not match those counts.
11. **Thor and skin unlock order.** The realm draft still lists these as open: Thor as the Sunny Beach dragon, and the suggested order for cheat-skin unlocks.

### Audio

12. **Where the homeworld loop comes from.** Original composition in a piano-and-ambience style, a licensed track, or another source the caller will provide. The current build cannot use the original Summer Forest recording unless that source is supplied and cleared.
13. **How close to piano.** Soft piano and airy ambience only, or piano plus light real percussion, as in the broader Copeland palette.
14. **File format for the slice.** Looping audio files inside the standalone HTML, or a small folder of audio beside it. The current single-file HTML has no audio files at all.
15. **Sound effects.** Keep simple synthesized effects for now, or replace gems, portals, crystal breaks, and Zoe's zap with recorded or designed effects in the same pass as the music.

### Homeworld mandate

16. **Which Year of the Dragon homeworld is the closest feel.** The mandate locks the original PlayStation *Year of the Dragon* homeworld aesthetic. Still open: whether Sunrise Spring, Midday Gardens, Evening Lake, Midnight Mountain, or a blend of those four is the closest match for this Summer Forest slice.
17. **Summer Forest layout and Year of the Dragon feel.** Earlier notes lock Summer Forest from *Spyro 2*: stream, steps, ivy arch, castle, and pastel sky. The new mandate locks *Year of the Dragon* homeworld aesthetic and feel. Confirm that Summer Forest stays the place, presented with that *Year of the Dragon* homeworld feel.

### Sign-off

18. **Reference pack.** Please add or point to any sketches, pictures, or screenshots that were treated as approved. This spec currently has written notes only. PlayStation screenshots of the *Year of the Dragon* homeworlds would lock the mandate to pictures, not only to memory.
19. **Default picture.** Confirm that the normal play view, with retro mode off, is the view that must match this spec.

---

## 7. What is locked versus what still needs a decision

**Locked by the existing notes and this request**

- Primary mandate: the game stays faithful to the original PlayStation *Spyro: Year of the Dragon* homeworld aesthetic and feel. Environments, character proportions, color palettes, and overall presentation evoke those homeworlds. Ripto, the world, Spyro, and the music all serve this.
- Villain name: Ripto. Short, toad-like, cartoon-grumpy, cape and scepter, with Gulp beside him. Funny, never scary.
- Homeland: Summer Forest stream, worn steps, ivy arch, courtyard, castle, pastel peach-pink-to-blue sky, distant hills and floating islands, moat and waterfall, readable frost.
- Player character: the original Spyro look, a recognizable dragon, not a purple ball.
- Music: a soft ambient homeworld loop closer to piano and real instruments. No oscillator beep loop as the score.
- Art manner: smooth, rounded late-1990s PlayStation shading.

**Still needs the caller's input**

- Which *Year of the Dragon* homeworld, or blend of homeworlds, is the closest feel for this slice.
- Confirmation that Summer Forest stays the place, presented with that *Year of the Dragon* homeworld feel.
- Exact colors and reference art for Ripto, Gulp, and Spyro.
- Texture style and how closely models follow the original PlayStation sculpts.
- Whether this slice must rebuild the full castle, moat, and waterfall before other work.
- Homeland collectible counts, if the realm-draft proposals are no longer wanted.
- Music source, piano-versus-fuller arrangement, and how audio is packed into the standalone game.
- Any sketches or pictures that should override the written notes, including PlayStation screenshots of the *Year of the Dragon* homeworlds.

**Out of scope for this document**

- No game code, models, or audio were changed.
- No new character art was drawn.
- Realm interiors, Dragon Shores, and the Ripto boss fight stay later work, except that their look and sound must not contradict this spec when they are built.
