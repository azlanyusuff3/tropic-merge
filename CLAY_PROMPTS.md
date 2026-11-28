# Monster Merge — Clay art prompts

New 3D clay look for the 11 Monster Merge monsters. The art lives in its own folder so
**Monster Match and the current Merge art are not touched**. Claude wires it into the game
(sizes, living faces, fallback) once the files are in the repo.

## Where the files go

- Folder: `assets/clay/`
- Names (exactly): `01-slimelet.png`, `02-bubblo.png`, `03-puffling.png`, `04-sproutiball.png`,
  `05-rockro.png`, `06-frostbop.png`, `07-shadebub.png`, `08-groveling.png`, `09-tidalon.png`,
  `10-lumiorb.png`, `11-infernodon.png`
- PNG, **1024 × 1024**, **real transparent background** (alpha), no checkerboard pattern baked in.

## Style block (use for EVERY monster)

> Cute 3D claymation character, handmade plasticine / polymer clay look, soft matte surface
> with subtle fingerprint marks and tiny tool marks, gently rounded chunky shapes, soft studio
> lighting from the top-left, soft ambient occlusion where parts meet, slightly glossy eyes only.
> Kawaii proportions, friendly expression. Front view, facing the camera, standing upright.
> The main body is a **near-perfect round ball** that fills about 70% of the image width,
> centred exactly in the square image, with even padding all round. Decorations (ears, leaves,
> horns, wings, crown) stay small and close to the body. One character only. **Transparent
> background**, no ground, no cast shadow, no text, no logo, no frame, no particles floating away.

## Face rules (important for the game)

The game animates the eyes and mouth (blink, look around, smile). So for every monster:

- Eyes and mouth must be **simple, clearly separate shapes** sitting on the front of the body
  (not hidden by fur, hair or decorations).
- Eyes: two round black/dark clay beads with one small white shine dot, same height, spaced apart.
  (Only use closed "happy crescent" eyes where the prompt below says so.)
- Mouth: one small clear shape below the eyes, between them.
- Nothing overlaps the eyes or mouth.

## Consistency

All 11 must look like **one set**: same clay material, same lighting, same camera, same line-free
style (no black outlines). Each level should look a bit bigger, more detailed and more "special"
than the one before. Colours below are the colours the game already uses for effects, so keep them.

## The 11 monsters

1. **Slimelet** (lime `#83ed3a`) — tiny glossy lime-green clay slime blob, dome shape with a soft
   droopy bottom like it is melting slightly, two little puddle feet, round shiny eyes, happy open
   mouth with a small pink tongue. The smallest and simplest.
2. **Bubblo** (cyan `#50d5ff`) — round cyan clay bubble ball, slightly translucent-looking clay,
   two or three tiny clay bubbles stuck on its side and top, wavy water swirl pressed into the
   lower half, round shiny eyes, big joyful smile, two small bubble feet.
3. **Puffling** (pink `#ff86c9`) — round fluffy pink clay puff (texture made with little pressed
   clay tufts), two small pointed magenta ears, **closed happy crescent eyes**, small open smile,
   rosy cheeks.
4. **Sproutiball** (yellow `#ffe75d`) — round golden-yellow clay ball with a few orange spots, three
   small green clay leaves sprouting on top, two tiny nub feet, round dark eyes, cheerful smile.
5. **Rockro** (red-orange `#ff6945`) — round red-orange clay ball with a few charcoal-grey clay rock
   chunks pressed around the edge (not on the face), thick little grumpy eyebrows, round dark eyes,
   small mouth with two white clay fangs, friendly-grumpy look.
6. **Frostbop** (ice `#b7f1ff`) — round snowy-white fluffy clay ball, small cyan ice-crystal crown on
   top and two tiny crystals on the sides, a band of cyan ice at the bottom, **closed happy crescent
   eyes**, small pink smile.
7. **Shadebub** (purple `#be73f9`) — round purple clay ball with scalloped fur edge, two small dark
   curled horns, two tiny bat wings on the sides, a small violet clay flame on top of the head,
   mischievous round violet eyes, cheeky smile with one tiny fang.
8. **Groveling** (leaf green `#b7de5e`) — round forest-spirit clay ball, lime face area, a ring of
   layered deep-green clay leaves around it, two small brown branch antlers, a few tiny white clay
   flowers, **closed peaceful crescent eyes**, gentle wavy smile.
9. **Tidalon** (ocean blue `#51c9f9`) — round blue clay whale ball, white belly patch, a small navy
   crown-like fin on top, a little clay water-spout on the head, a curled cyan clay wave at the base,
   round shiny eyes, big delighted pink mouth with two small fangs.
10. **Lumiorb** (gold `#ffdf7c`) — round ivory clay celestial ball, thin gold clay halo floating just
    above, two small white feathered clay wings, a gold star with a blue gem on the belly, tiny gold
    star sprinkles pressed into the clay, **closed joyful crescent eyes**, pink smile. Feels holy.
11. **Infernodon** (lava orange `#ff8b35`) — legendary round lava-dragon clay ball, dark charcoal-plum
    clay armour with glowing orange cracks, small golden crystal crown with a purple gem, two dark
    bat wings with orange inner membranes, glowing yellow eyes, jagged toothy grin. The biggest,
    most epic one, but still cute.

## Copy-paste prompt for ChatGPT

> Read the file `CLAY_PROMPTS.md` in my GitHub repo `azlanyusuff3/tropic-merge`. Generate the 11
> Monster Merge monsters in that 3D clay style, one image per monster, following the style block,
> face rules and consistency rules exactly. Each one: PNG 1024×1024 with a real transparent
> background. Do them in order 1 → 11 and show me each one before moving on. When I approve a
> monster, commit it to `assets/clay/` on the `main` branch with the exact file name from the list.
> Do not change any other file in the repo.
