# MapartLab

A map art studio for **Minecraft Java Edition** that runs completely in your browser.
Turn a picture into map art, edit it block by block, check it in 3D and download everything you need to build it.

**[Open MapartLab](https://orrrrrg.github.io/mapartlab/)**

No installation, no server, no upload – your pictures stay on your computer.

## Credits

MapartLab builds upon the work of these projects – thank you!

- **[MapartCraft](https://github.com/rebane2001/mapartcraft)** by rebane2001 – the original map art tool. The colour data, staircasing and support logic, dithering and many features of MapartLab come from it.
- **[MapartCraft Local Studio](https://axopupelbruh.github.io/mapartcraft/)** by AxopupelBruh (based on [mike2b2t's MapartCraft fork](https://github.com/mike2b2t/mapartcraft)) – the fork with scaling, cleanup and palette tools that inspired several features here.
- **[DaMapArts](https://github.com/iiroak/DaMapArts)** by iiroak – the base of this page (block lists, versions, textures).
- **[PNG-to-NBT](https://github.com/EvModder/PNG-to-NBT)** by EvModder – the Color Suppression NBT generator, built in (CC BY-NC-SA 4.0).
- **CrubTech** by crubleigh – the 2-layer Color Suppression platform. Thanks also to **Kades__** and **DividedByZer0** for the suppression research and guides.
- The **2b2t map art community**.

## Features

- **Flat or Staircase** (Classic, Valley, Upwards, Downwards, Full light / dark) with surface, noobline and support blocks
- **Block choice per colour** for Minecraft 1.12.2 – 26.3: carpets, piston-clear blocks and full blocks, survival-friendly defaults
- **Image settings**: styles, scaling, many dithering methods, colour matching, colour balance, palette limits, cleanup, palette accuracy
- **Materials** per map art or per map, in items, stacks or double chests
- **One ZIP download**: one `.nbt` per map, Litematica files, `map_N.dat` files, images, material list and a project file
- **Editor**: pen, eraser, fill, lasso and magic wand with tolerance, undo / redo
- **Load pictures your way** – pick a file, click the empty map, drop it in, drag it from another browser tab or paste it with Ctrl+V
- Up to **99 × 99 maps**, transparent pictures, 5 languages, built-in guide (**?**), work saved in your browser, works offline after the first visit, mobile layout

### What MapartLab adds

- **Color Suppression** – build two flat layers that turn into one map with 3 shades per colour: CrubTech or your own 2-layer platform (gap, direction, water below the platform). The NBT files come from the built-in PNG-to-NBT generator, made from your edited picture right in the browser.
- **Compare** – see presets, dithering methods, dithering strength, colour distances and brightness / contrast / saturation / gamma side by side, each with an accuracy value; click a picture to use it. The original picture can be shown next to them.
- **Layers 0–10** – draw on separate layers, place a second picture on its own layer and move / scale it, hide or delete a layer without touching the picture.
- **History list** – every step with tool, layer and block; jump back to any step, undone steps stay in grey and can be done again.
- **Isometric 3D preview** with real block textures and shapes (carpets, slabs, plates, plants, tinted leaves), platform, supports and noobline – for Color Suppression with both layers, the fillers and the glass floor. Turn it in 90° steps with the compass button; hovering a block in MATERIAL shows all of them in front.
- **Material isolation in 2D and 3D** – click blocks in MATERIAL to see only them, also the staircase supports and the Color Suppression fillers. With the magic wand and fill you swap one block for another in a few clicks.
- **Linked presets** – separate Tech, Image and Blocks presets (Flat Carpet, Flat Full Block, Piston Clear, Staircase, Color Suppression, Universal, Carpets, Full Blocks and your own). Link presets that belong together: choosing one also sets the others, and changing one part keeps the rest. Add a preset right in the list (also with layers), edit, link, download each as its own file, upload any preset or palette file (the type is detected), restore the default presets and choose the default preset in Settings.
- **Block search** – find any block by name, also the ones in the block settings (its list opens with the block marked). If a block can't be used right now, the box that blocks it – the block type or the Tech preset – flashes red, and the tooltip says why.
- **Clear block rules** – blocks are only locked when your Tech can't build them (nothing to stand on, CrubTech slime), and the tooltip tells you what to change.
- **Blocks from other sites** – upload a MapartCraft palette (`.txt`), paste a MapartCraft preset link or upload a DaMapArts profile; it is saved as a blocks preset.
- **Cleaner colours** – colour matching that keeps strong blue blue instead of turning it purple, «Calm dark areas», which stops single bright blocks from popping up in dark parts of the picture, and fewer ocean (water hole) colours where another colour fits.
- **Deep zoom** – zoom in until one block is about 20 points big, also on big map arts, to pick single blocks.
- **Your own setup** – dark / light theme, pixel or readable font, preview backgrounds, and every keyboard shortcut can be changed.

## Run locally

Download or clone the repository and open `index.html`. Keep the `assets/` folder next to it.

The page is built from `test/template.html` and `test/core.js`:

```
python3 test/build.py        # writes index.html
node test/test_stairs.js     # tests
```

## License

MapartLab is free software under the **GNU General Public License v3.0** (see `LICENSE`), like MapartCraft and DaMapArts.
The built-in PNG-to-NBT generator (`assets/png2nbt.js`) keeps its own license, **CC BY-NC-SA 4.0**.
Block textures and icons are © Mojang Studios.

**NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.**
