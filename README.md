# Jecta Media · jectamedia.com

Sito di Jecta Media, agenzia che organizza fiere, stand, eventi aziendali e mostre scegliendo e coordinando i partner giusti.

- **37 lingue**: italiano (lingua principale, alla radice) più tutte le lingue europee, cinese, hindi e urdu.
- **3.480 pagine** in tutto, tutte indicizzabili: in ogni lingua la home, 6 servizi, 73 quartieri fieristici europei, 12 tipi di evento e le due pagine indice ("Fiere in Europa" e "Tipi di evento"), più 6 pagine "chiavi in mano" solo in italiano.
- Sito statico pubblicato con GitHub Pages: non serve alcun server.

## Struttura degli indirizzi

| Pagina | Italiano | Altre lingue (es. inglese) |
|---|---|---|
| Home | `/` | `/en/` |
| Stand fieristici | `/stand-fieristici/` | `/en/trade-fair-stands/` |
| Fiere ed expo | `/partecipazione-fiere/` | `/en/trade-fair-participation/` |
| Eventi aziendali | `/eventi-aziendali/` | `/en/corporate-events/` |
| Mostre | `/allestimento-mostre/` | `/en/exhibition-design/` |
| Showroom e temporary | `/showroom-temporary-store/` | `/en/showrooms-pop-up-stores/` |
| Grafica e LED wall | `/grafica-led-wall/` | `/en/large-format-printing-led-walls/` |

Codici lingua: it, en, de, fr, es, pt, nl, pl, ro, el, cs, sk, hu, sv, da, fi, et, lv, lt, sl, hr, bg, ga, mt, nb, is, uk, ru, tr, sr, sq, mk, bs, ca, zh, hi, ur.

## Cosa c'è per la SEO (Google, Bing, ChatGPT e altri assistenti AI)

- Ogni pagina ha titolo, descrizione, `canonical` e tag `hreflang` verso tutte le 37 versioni linguistiche, più `x-default`.
- Dati strutturati JSON-LD: Organization / ProfessionalService (sede Treviso, zona servita Italia ed Europa, contatti), Service, OfferCatalog, BreadcrumbList e FAQPage.
- `sitemap.xml` è un indice che rimanda a due file: `sitemap-pages.xml` (home, servizi e pagine italiane, 261 indirizzi) e `sitemap-fairs.xml` (fiere ed eventi, 3.219 indirizzi), con tutte le alternative linguistiche.
- `robots.txt` che autorizza esplicitamente Googlebot, Bingbot, GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot e altri.
- `llms.txt`: una scheda in testo semplice che spiega agli assistenti AI chi è Jecta Media e cosa offre.
- Tutti i testi sono già nell'HTML (nessun testo caricato via JavaScript), quindi i crawler li leggono subito.
- `1235d43efd0b4a489003b08c412c1cdd.txt` è la chiave IndexNow, che serve a segnalare subito le pagine a Bing (vedi sotto).

## Dopo la pubblicazione: da fare una volta

1. **Google Search Console** (search.google.com/search-console):
   1. aggiungi la proprietà di tipo *Dominio* `jectamedia.com`;
   2. verificala con il record TXT che ti indica, da inserire su Aruba;
   3. in **Sitemap** invia `https://jectamedia.com/sitemap.xml`.
2. **Bing Webmaster Tools** (bing.com/webmasters):
   1. accedi e scegli **Importa da Google Search Console**: importa sito e sitemap in un clic;
   2. Bing alimenta anche la ricerca di ChatGPT, quindi questo passaggio è importante.
3. **IndexNow** (Bing, e quindi ChatGPT Search e Copilot): dopo ogni pubblicazione lancia
   `python3 src/indexnow.py` (invia solo le pagine cambiate) oppure, la prima volta, `python3 src/indexnow.py --all`.
4. **Google Business Profile**: crea la scheda "Jecta Media" come attività che serve i clienti a domicilio, senza indirizzo pubblico. Indica come zona servita la provincia di Treviso, il Veneto e l'Italia, e inserisci il link al sito.
5. **Dati aziendali**: in `src/config.json` puoi aggiungere `"vat_id": "IT01234567890"`, `"legal_name"`, `"founder"` e `"founding_date"`.
   La partita IVA comparirà nel footer (obbligatoria per legge sui siti di aziende italiane) e tutti i dati nei dati strutturati.
6. Quando aprirai profili social (LinkedIn, Instagram…), aggiungi i loro link in `src/config.json` alla voce `same_as` e rigenera il sito: rafforzano l'identità dell'azienda per Google e per gli assistenti AI.

## Pagine "chiavi in mano" e fiere (solo italiano)

Testi in `src/local/it.json`, template `src/templates/landing.j2`. Generano:
`/stand-chiavi-in-mano/`, `/allestimento-stand-fiera-milano/`, `/allestimento-stand-veronafiere/`,
`/allestimento-stand-bolognafiere/`, `/allestimento-stand-fiera-rimini/`, `/agenzia-stand-fieristici-veneto/`.
Per aggiungere una fiera o città basta aggiungere un blocco in `pages` e rigenerare.

## Fiere in Europa ed eventi (37 lingue)

| Pagina | Italiano | Altre lingue (es. inglese) |
|---|---|---|
| Indice fiere | `/fiere/` | `/en/trade-fairs/` |
| Quartiere fieristico | `/fiere/messe-frankfurt/` | `/en/trade-fairs/messe-frankfurt/` |
| Indice eventi | `/eventi/` | `/en/events/` |
| Tipo di evento | `/eventi/cene-di-gala/` | `/en/events/gala-dinners/` |

In italiano Fiera Milano, Veronafiere, BolognaFiere e Fiera di Rimini usano le pagine `/allestimento-stand-…/`, collegate con hreflang alle versioni estere.

Il generatore è `src/fairs_gen.py`. I dati sono in `src/fairs/`:

- `venues.json`: 73 quartieri in 28 paesi, con le loro fiere e i settori. **Per aggiungere una fiera** basta aggiungerla alla lista `fairs` del quartiere, nella forma `["Nome fiera", "settore1 settore2"]`; per un nuovo quartiere si aggiunge un blocco con `slug`, `venue`, `city` e `cc` (codice paese).
- `cities.json` e `countries.json`: nomi di città e paesi in tutte le 37 lingue (una città nuova va aggiunta qui in ogni lingua).
- `i18n/xx.json`: i testi delle pagine fiere ed eventi per ogni lingua (`it.json` è il riferimento). Una lingua senza file viene saltata.

## Modificare testi o rigenerare il sito

Il generatore è nella cartella `src/`. `robots.txt` la esclude dai motori di ricerca.

- `src/i18n/xx.json`: tutti i testi di una lingua (`it.json` è il riferimento).
- `src/config.json`: contatti, dominio, elenco lingue e indirizzi delle pagine.
- `src/templates/`: HTML, CSS e JavaScript.

Per rigenerare, dalla cartella del repository:

```bash
pip3 install jinja2
python3 src/check.py        # controlla che tutte le traduzioni siano complete
python3 src/build.py .      # rigenera le 3.480 pagine, le sitemap, robots.txt e llms.txt
# pubblica su GitHub, poi:
python3 src/indexnow.py     # segnala a Bing le pagine cambiate
```

Accorgimenti SEO automatici del generatore:

- `<title>` oltre ~65 caratteri perde il suffisso " | Jecta Media" e la meta description viene tenuta entro ~158 caratteri (80 in cinese), tagliata a fine frase, così Google e Bing non la troncano.
- `src/lastmod.json` ricorda l'impronta di ogni pagina: la data `lastmod` nelle sitemap cambia solo se la pagina cambia davvero (Bing e Google ignorano le sitemap con date sempre nuove). `src/indexnow_changed.txt` elenca le pagine cambiate nell'ultima rigenerazione.

## Pubblicazione

GitHub Pages pubblica la radice del branch `main`. Il file `CNAME` collega il dominio `jectamedia.com`.

I DNS sono su Aruba:

| Tipo | Nome | Valore |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | `d1gga1.github.io` |
