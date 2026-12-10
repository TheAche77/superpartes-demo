Gancio per il video della hero (home):
  - hero.mp4         file video (H.264, senza audio, ~1080p o meno, sotto circa 8 MB)  <- da aggiungere
  - hero.webm        facoltativo
  - hero-poster.svg  fermo immagine (JPEG incorporato) mostrato sotto il video e come unica immagine se il video non parte
Per attivarlo: in index.html cambiare data-hero-video="poster" in "file" (usa hero.mp4) oppure "vimeo" (incorporamento di sfondo; il test del 10/12 ha dato 401, quindi non parte).
Sotto 861 px di larghezza e con "riduci movimento" attivo resta solo il poster.
