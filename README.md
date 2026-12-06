# MapartLab

A map art studio for **Minecraft Java Edition** that runs completely in your browser.
Turn a picture into map art, fine-tune it block by block and download everything you need to build it.

**[Open MapartLab](https://orrrrrg.github.io/mapartlab/)**

## Features

- **Flat or Staircase** (Classic, Valley, Upwards, Downwards, Full light/dark), surface / platform, noobline, support blocks
- **Block choice per colour** for Minecraft 1.12.2 – 26.3: carpets, piston-clear blocks and full blocks, survival-friendly defaults
- **Image styles and settings**: scaling (smooth, pixel with auto scale, Lanczos), many dithering methods, colour matching (Lab, Oklab, CIEDE2000 …), brightness / contrast / colour balance, palette limits, cleanup, palette accuracy
- **Transparent pictures**: pick a background colour or keep empty spots without blocks
- **Editor with layers 0–10**: pen, eraser, fill, lasso and magic wand, layer visibility, place a second picture on a layer and move / resize it
- **Materials** per map art or per map, in items, stacks or double chests (incl. staircase support blocks)
- **One ZIP download**: one `.nbt` per map (named `X_Z`), Litematica files, `map_N.dat` files, images, material list and a project file to continue later
- Up to **65 × 65 maps**, built-in guide (the **?** button), everything saved in your browser

No installation, no server, no upload – your pictures stay on your computer.

## Run locally

Download or clone the repository and open `index.html`. Keep the `assets/` folder next to it.

The page is built from `test/template.html` and `test/core.js`:

```
python3 test/build.py        # writes index.html
node test/test_stairs.js     # tests
```

## Credits

MapartLab stands on the shoulders of these projects – thank you!

- **[MapartCraft](https://github.com/rebane2001/mapartcraft)** by rebane2001 – the original map art tool. The colour data, staircasing and support logic, dithering and many features of MapartLab come from it.
- **[MapartCraft Local Studio](https://axopupelbruh.github.io/mapartcraft/)** – the fork with scaling, cleanup and palette tools that inspired several features here.
- **[DaMapArts](https://github.com/iiroak/DaMapArts)** – the base of this page (block lists, versions, textures).

And thanks to the 2b2t map art community.

## License

MapartLab is free software under the **GNU General Public License v3.0** (see `LICENSE`), like MapartCraft and DaMapArts.
Block textures and icons are © Mojang Studios.

**NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.**
