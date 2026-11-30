#!/usr/bin/env bash
# Genera los medios optimizados de la landing a partir del material en bruto de media-fuente/.
# Uso (WSL o Linux con ffmpeg):  bash scripts/preparar-medios-landing.sh
# Para cambiar el producto que gira, cambia ROTACION y vuelve a ejecutarlo.
set -euo pipefail
cd "$(dirname "$0")/.."
FUENTE=media-fuente
DEST=src/assets/landing
ROTACION="$FUENTE/Charcoal_bag_rotating_above_embers_59940e35.mp4"
HERO="$FUENTE/carbon-video.mp4"

mkdir -p "$DEST/rotacion/desktop" "$DEST/rotacion/mobile" "$DEST/hero" "$DEST/productos"
rm -f "$DEST"/rotacion/desktop/*.webp "$DEST"/rotacion/mobile/*.webp

# 1) Rotación 3D: un WebP por frame (desktop 16:9, mobile recorte central 3:4)
ffmpeg -v error -y -i "$ROTACION" -an -vf "scale=1280:720" -c:v libwebp -quality 72 -compression_level 6 \
  "$DEST/rotacion/desktop/frame-%03d.webp"
ffmpeg -v error -y -i "$ROTACION" -an -vf "crop=540:720:(iw-540)/2:0,scale=480:640" -c:v libwebp -quality 68 -compression_level 6 \
  "$DEST/rotacion/mobile/frame-%03d.webp"

# 2) Hero: 10 s en bucle, sin audio, WebM (VP9) + MP4 de respaldo + poster
ffmpeg -v error -y -ss 0 -t 10 -i "$HERO" -an -vf "scale=1280:-2,fps=24" -c:v libvpx-vp9 -b:v 0 -crf 40 -row-mt 1 \
  "$DEST/hero/hero.webm"
ffmpeg -v error -y -ss 0 -t 10 -i "$HERO" -an -vf "scale=1280:-2,fps=24" -c:v libx264 -crf 28 -preset slow \
  -pix_fmt yuv420p -movflags +faststart "$DEST/hero/hero.mp4"
ffmpeg -v error -y -ss 0 -i "$HERO" -frames:v 1 -vf "scale=1280:-2" -c:v libwebp -quality 70 "$DEST/hero/hero-poster.webp"

# 3) Fotos de las bolsas Fogo de Chao: primer frame (vista frontal), recorte 2:3
for p in "Bolsa3kg:fogo-3kg" "bolsa4kg:fogo-briqueta-4kg" "bolsa5kg:fogo-5kg"; do
  src="${p%%:*}"; out="${p##*:}"
  ffmpeg -v error -y -i "$FUENTE/$src.mp4" -frames:v 1 -vf "crop=720:1080:0:50,scale=560:840" -c:v libwebp -quality 78 \
    "$DEST/productos/$out.webp"
done

frames=$(ls "$DEST/rotacion/desktop" | wc -l)
echo "Frames de rotación: $frames"
du -sh "$DEST/rotacion/desktop" "$DEST/rotacion/mobile" "$DEST/hero" "$DEST/productos"
