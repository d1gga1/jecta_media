# Jecta Media · jectamedia.com

Sito di Jecta Media, agenzia che organizza fiere, stand, eventi aziendali e mostre scegliendo e coordinando i partner giusti.

- **37 lingue**: italiano (lingua principale, alla radice) più tutte le lingue europee, cinese, hindi e urdu.
- **7 pagine per lingua** (home più 6 servizi), per un totale di **259 pagine**, tutte indicizzabili.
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
- `sitemap.xml` con le 259 pagine e le relative alternative linguistiche.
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
3. **IndexNow**: per avvisare subito Bing quando aggiorni il sito, apri nel browser
   `https://www.bing.com/indexnow?url=https://jectamedia.com/&key=1235d43efd0b4a489003b08c412c1cdd`
4. **Google Business Profile**: crea la scheda "Jecta Media" come attività che serve i clienti a domicilio, senza indirizzo pubblico. Indica come zona servita la provincia di Treviso, il Veneto e l'Italia, e inserisci il link al sito.
5. Quando aprirai profili social (LinkedIn, Instagram…), aggiungi i loro link in `src/config.json` alla voce `same_as` e rigenera il sito: rafforzano l'identità dell'azienda per Google e per gli assistenti AI.

## Modificare testi o rigenerare il sito

Il generatore è nella cartella `src/`. `robots.txt` la esclude dai motori di ricerca.

- `src/i18n/xx.json`: tutti i testi di una lingua (`it.json` è il riferimento).
- `src/config.json`: contatti, dominio, elenco lingue e indirizzi delle pagine.
- `src/templates/`: HTML, CSS e JavaScript.

Per rigenerare, dalla cartella del repository:

```bash
pip3 install jinja2
python3 src/check.py        # controlla che tutte le traduzioni siano complete
python3 src/build.py .      # rigenera le 259 pagine, la sitemap, robots.txt e llms.txt
```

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
