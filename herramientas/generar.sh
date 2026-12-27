#!/bin/bash
# Datos reales -> texturas de public/terreno. Se usa con "npm run terreno".
set -e
cd "$(dirname "$0")"
# en un Mac con chip Apple, aunque Node corra emulado, esto va en nativo
A=""; [ "$(sysctl -n hw.optional.arm64 2>/dev/null)" = 1 ] && A="arch -arm64"
D=datos; mkdir -p $D salida
for w in 073 074; do
  n=Copernicus_DSM_COG_10_N06_00_W${w}_00_DEM
  [ -f $D/$n.tif ] || curl -fL -o $D/$n.tif "https://copernicus-dem-30m.s3.amazonaws.com/$n/$n.tif"
done
if [ ! -d .venv ]; then $A python3 -m venv .venv; $A .venv/bin/python -m pip install -q numpy scipy pillow tifffile imagecodecs; fi
P="$A .venv/bin/python"
$A gcc -O3 -march=native -ffast-math terreno.c -o salida/terreno -lm
$P real.py base $D salida
$A ./salida/terreno erosiona salida
$P real.py cierra $D salida
$A ./salida/terreno luz salida
$P empacar.py salida ../public/terreno
