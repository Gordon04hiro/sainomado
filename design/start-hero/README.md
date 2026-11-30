# スタートガイド冒頭の動画の元データ

- anim.html … 動画の絵（canvas）。draw(t) で t 秒目の絵を描く（10秒でループ）
- render.js … 300枚の絵を書き出す（node render.js → f/ にJPEG）
- 書き出し：ffmpeg -framerate 30 -i f/%04d.jpg -c:v libx264 -crf 27 -preset slow -pix_fmt yuv420p -movflags +faststart -an hero.mp4
- 完成品は static/start/hero.mp4 と poster.webp（8.5秒目の絵）
