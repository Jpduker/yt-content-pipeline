# Between the Ifs thumbnail set — 24 November 2026

35 thumbnails commissioned from the user's numbered brief. The requested exact filenames, formats and headlines are recorded in manifest.json. The logo and Gemini examples provided locally were inspected before generation. The first image used the viewed references; later images reused the generated style as a visual reference.

Delivery: out/bti-thumbs-2026-11-24.zip, with exactly 35 PNG files at its root. Portrait exports are 1080×1920; landscape exports are 1280×720. Each file is smaller than 2,000,000 bytes. Exporting resizes the generated raster to the requested size and optimizes PNG encoding; if needed, it reduces the palette to stay below the size cap. The packager can also use indexed PNG exports for a compact download, while retaining full RGB copies in out/rgb-masters. Original generation bytes remain in out/raw-NN.png. All outputs are excluded by the existing **/out/ and *.zip ignore rules.

package.py verifies presence, dimensions, PNG integrity, byte limits, exact archive names, ordering, root-only entries and ZIP integrity before reporting the delivery SHA-256. Run it from any directory with Python and Pillow installed.

The requested exact headlines take precedence over the generic four-word limit and all-caps rule (the supplied FIRE vs BUDGET retains lower-case vs). Scene-specific cast counts take precedence over the generic three-character maximum. Prop writing is represented by pictorial symbols to preserve the headline-only text rule. This batch does not change the video renderer, channel character code or publishing automation.


