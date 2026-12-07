# Superpartes MFO — demo concept (non ufficiale)

Prototipo statico pubblicato su GitHub Pages: https://theache77.github.io/superpartes-demo/

- `scripts/update.py`: notizie da feed RSS pubblici, cambi BCE, sintesi con modello gratuito (GitHub Models via GITHUB_TOKEN effimero). Nessuna chiave nel repository.
- `scripts/assets.py`: rigenera le foto Wikimedia Commons (WebP), i loghi dal sito pubblico e il font Oswald (OFL).
- `.github/workflows/update.yml`: ogni 30 minuti aggiorna i dati e pubblica.
- `noindex` su ogni pagina e `robots.txt` Disallow.
