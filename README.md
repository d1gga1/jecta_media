# Jecta Media · jectamedia.com

Sito vetrina di Jecta Media, agenzia di organizzazione di fiere, stand, eventi e mostre.
Sito statico: una sola pagina, nessuna compilazione necessaria.

## File

| File | A cosa serve |
|---|---|
| `index.html` | Il sito completo (testi, stile, animazioni 3D) |
| `404.html` | Pagina per i link sbagliati |
| `CNAME` | Collega GitHub Pages al dominio `jectamedia.com` |
| `.nojekyll` | Dice a GitHub di pubblicare i file così come sono |
| `favicon.svg`, `apple-touch-icon.png` | Icone del sito |
| `og-image.jpg` | Anteprima quando il link è condiviso su WhatsApp, LinkedIn, ecc. |
| `robots.txt`, `sitemap.xml` | Per i motori di ricerca |

Le librerie (three.js, GSAP) e i font si caricano da CDN pubblici: non serve installare nulla.

## Pubblicazione su GitHub Pages

1. Crea un repository su GitHub (es. `jectamedia.com`) e carica tutti i file di questa cartella nella radice, compreso `.nojekyll` (è un file nascosto).
2. Nel repository: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, branch `main`, cartella `/ (root)`.
3. Sempre in **Pages**, sotto **Custom domain** deve comparire `jectamedia.com` (lo legge dal file `CNAME`). Attiva **Enforce HTTPS** appena disponibile.

## DNS del dominio

Nel pannello del registrar di `jectamedia.com` imposta:

| Tipo | Nome | Valore |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | `<tuo-utente-github>.github.io` |

Elimina eventuali altri record A o AAAA su `@` lasciati dal registrar. La propagazione può richiedere da pochi minuti a 24 ore.

## Da completare prima del lancio

- **Contatti:** in `index.html` email e telefono sono di esempio (`info@jectamedia.it`, `+39 02 555 0123`). Cerca e sostituisci con quelli veri.
- **Modulo contatti:** oggi prepara solo un riepilogo da copiare. Per ricevere le richieste via email collegalo a un servizio come Formspree o Web3Forms (basta cambiare l'invio nello script del modulo).
