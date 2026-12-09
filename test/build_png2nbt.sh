#!/bin/sh
# Baut assets/png2nbt.js: den Generator (generateTile) aus PNG-to-NBT von EvModder als eine Datei für den Browser.
# Lizenz des Generators: CC BY-NC-SA 4.0 (nicht kommerziell, mit Nennung, gleiche Lizenz).
# Braucht git und bun. Aufruf im Mapart-Ordner: sh test/build_png2nbt.sh
set -e
DIR=$(mktemp -d)
git clone --depth 1 https://github.com/EvModder/PNG-to-NBT "$DIR/png2nbt"
REV=$(git -C "$DIR/png2nbt" rev-parse --short HEAD)
cat > "$DIR/entry.ts" <<EOF
import { generateTile } from "$DIR/png2nbt/website/src/api/generateTile";
import { MINECRAFT_VERSIONS } from "$DIR/png2nbt/website/src/data/minecraftVersions";
(globalThis as any).PNG2NBT = { generateTile, versions: MINECRAFT_VERSIONS };
EOF
(cd "$DIR/png2nbt/website" && bun build "$DIR/entry.ts" --outfile "$DIR/out.js" --target browser --format iife --minify)
{ printf '/*! PNG-to-NBT generator (generateTile) by EvModder – https://github.com/EvModder/PNG-to-NBT (commit %s)\n * License: CC BY-NC-SA 4.0 – https://creativecommons.org/licenses/by-nc-sa/4.0/ – non-commercial use with credit, same license.\n * Bundled unchanged for MapartLab (Color Suppression export), see test/build_png2nbt.sh. */\n' "$REV"; cat "$DIR/out.js"; } > assets/png2nbt.js
rm -rf "$DIR"
echo "assets/png2nbt.js ($REV)"
