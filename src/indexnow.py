#!/usr/bin/env python3
"""Segnala a Bing, Yandex, Seznam e Naver (protocollo IndexNow) le pagine nuove o modificate.

Uso, DOPO aver pubblicato il sito su GitHub:
    python3 src/indexnow.py          # invia solo le pagine cambiate nell'ultima rigenerazione
    python3 src/indexnow.py --all    # invia tutte le pagine del sito

Bing alimenta anche la ricerca web di ChatGPT e Copilot: piu' presto Bing vede una pagina,
prima puo' comparire nelle risposte degli assistenti AI.
"""
import json, os, sys, glob, urllib.request

ROOT = os.path.dirname(os.path.abspath(__file__))
cfg = json.load(open(os.path.join(ROOT, 'config.json'), encoding='utf-8'))
BASE = cfg['url'].rstrip('/')
HOST = BASE.split('://', 1)[1]
keys = [os.path.basename(p)[:-4] for p in glob.glob(os.path.join(ROOT, '..', '*.txt'))
        if len(os.path.basename(p)) == 36 and os.path.basename(p)[:-4].isalnum()]
if not keys:
    sys.exit('Chiave IndexNow non trovata (file <chiave>.txt nella radice del sito).')
KEY = keys[0]

if '--all' in sys.argv:
    urls = sorted(json.load(open(os.path.join(ROOT, 'lastmod.json'), encoding='utf-8')))
else:
    p = os.path.join(ROOT, 'indexnow_changed.txt')
    urls = [u.strip() for u in open(p, encoding='utf-8')] if os.path.exists(p) else []
    urls = [u for u in urls if u]
if not urls:
    sys.exit('Nessuna pagina da segnalare.')

sent = 0
for i in range(0, len(urls), 10000):
    batch = urls[i:i + 10000]
    body = json.dumps({'host': HOST, 'key': KEY, 'keyLocation': f'{BASE}/{KEY}.txt', 'urlList': batch}).encode()
    req = urllib.request.Request('https://api.indexnow.org/indexnow', data=body,
                                 headers={'Content-Type': 'application/json; charset=utf-8'})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            print(f'{len(batch)} indirizzi inviati: risposta {r.status}')
            sent += len(batch)
    except urllib.error.HTTPError as e:
        print(f'Errore {e.code}: {e.read().decode(errors="ignore")[:300]}')
        print('422 = indirizzi non del dominio; 403 = chiave non trovata online (pubblica prima il sito).')
        sys.exit(1)
if sent and '--all' not in sys.argv:
    open(os.path.join(ROOT, 'indexnow_changed.txt'), 'w').close()
print('Fatto.')
