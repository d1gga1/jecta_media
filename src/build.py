#!/usr/bin/env python3
"""Genera il sito statico di Jecta Media in tutte le lingue.

Uso:  python3 build.py [cartella_di_uscita]
Modifica i testi in i18n/<lingua>.json e i contatti in config.json, poi rilancia.
"""
import json, os, re, sys, shutil, datetime
from jinja2 import Environment, FileSystemLoader

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(ROOT, '..')
cfg = json.load(open(os.path.join(ROOT, 'config.json'), encoding='utf-8'))
BASE = cfg['url'].rstrip('/')
TODAY = datetime.date.today().isoformat()

T = {}
for code in cfg['languages']:
    p = os.path.join(ROOT, 'i18n', code + '.json')
    if os.path.exists(p):
        T[code] = json.load(open(p, encoding='utf-8'))
LANGS = [c for c in cfg['languages'] if c in T]
DEF = cfg['default_lang']
it = T[DEF]

env = Environment(loader=FileSystemLoader(os.path.join(ROOT, 'templates')), autoescape=True, trim_blocks=False)
CSS = open(os.path.join(ROOT, 'templates', 'base.css'), encoding='utf-8').read() + open(os.path.join(ROOT, 'templates', 'extra.css'), encoding='utf-8').read()
JS = open(os.path.join(ROOT, 'templates', 'home.js'), encoding='utf-8').read()

FONT_BASE = 'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..800&family=Inter:wght@400;500;600'
SCRIPT_FONTS = {
    'zh': ('Noto+Sans+SC:wght@400;500;700', "'Noto Sans SC'"),
    'hi': ('Noto+Sans+Devanagari:wght@400;500;700', "'Noto Sans Devanagari'"),
    'ur': ('Noto+Nastaliq+Urdu:wght@400;700', "'Noto Nastaliq Urdu'"),
}


def fonts(code):
    href, disp, txt = FONT_BASE, "'Archivo','Inter'", "'Inter'"
    if code in SCRIPT_FONTS:
        fam, name = SCRIPT_FONTS[code]
        href += '&family=' + fam
        disp = name + ",'Archivo'"
        txt = name + ",'Inter'"
    return {'href': href + '&display=swap', 'disp': disp + ',system-ui,sans-serif', 'txt': txt + ',system-ui,sans-serif'}


def home_path(code):
    return '/' if code == DEF else f'/{code}/'


def svc_path(code, sid):
    if code == DEF:
        slug = next(s['slug'] for s in it['services'] if s['id'] == sid)
        return f'/{slug}/'
    return f'/{code}/{cfg["en_slugs"][sid]}/'


def page_path(code, key):
    return home_path(code) if key == 'home' else svc_path(code, key)


def alternates(key):
    alts = [(T[c]['meta']['hreflang'], BASE + page_path(c, key)) for c in LANGS]
    alts.append(('x-default', BASE + page_path(DEF, key)))
    return alts


def safe_json(o):
    return json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')


def stmt_html(text):
    out = []
    for tok in re.findall(r'\[[^\]]+\]|[^\s\[]+|\s+', text):
        if tok.isspace():
            out.append(' ')
        elif tok.startswith('['):
            out.append(' '.join(f'<span class="sw k">{esc(w)}</span>' for w in tok[1:-1].split()))
        else:
            out.append(f'<span class="sw">{esc(tok)}</span>')
    return ''.join(out)


def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')


def org(t):
    o = {
        '@type': ['Organization', 'ProfessionalService'], '@id': BASE + '/#org', 'name': cfg['name'], 'url': BASE + '/',
        'logo': BASE + '/favicon.svg', 'image': BASE + '/og-image.jpg', 'email': cfg['email'], 'telephone': cfg['phone_e164'],
        'description': t['meta']['description'],
        'address': {'@type': 'PostalAddress', 'addressLocality': cfg['locality'], 'addressRegion': cfg['region'], 'addressCountry': cfg['country']},
        'areaServed': [{'@type': 'Country', 'name': 'Italy'}, {'@type': 'Place', 'name': 'Europe'}],
        'knowsLanguage': [T[c]['meta']['hreflang'] for c in LANGS],
        'contactPoint': {'@type': 'ContactPoint', 'contactType': 'sales', 'email': cfg['email'], 'telephone': cfg['phone_e164'],
                         'areaServed': ['IT', 'EU'], 'availableLanguage': [T[c]['meta']['name'] for c in LANGS]},
        'slogan': t['hero']['title'],
    }
    if cfg.get('same_as'):
        o['sameAs'] = cfg['same_as']
    return o


def services_for(code):
    t = T[code]
    res = []
    for s in t['services']:
        d = dict(s)
        d['url'] = svc_path(code, s['id'])
        d['icon'] = cfg['icons'][s['id']]
        res.append(d)
    return res


def lang_links(key):
    return [{'code': c, 'hreflang': T[c]['meta']['hreflang'], 'name': T[c]['meta']['name'], 'url': page_path(c, key)} for c in LANGS]


def write(path, html):
    fp = os.path.join(OUT, path.lstrip('/'), 'index.html') if path.endswith('/') else os.path.join(OUT, path.lstrip('/'))
    os.makedirs(os.path.dirname(fp), exist_ok=True)
    open(fp, 'w', encoding='utf-8').write(html)


def faq_ld(items, url):
    return {'@type': 'FAQPage', '@id': url + '#faq', 'mainEntity': [
        {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in items]}


pages = []
for code in LANGS:
    t = T[code]
    m = t['meta']
    svcs = services_for(code)
    others = [T[c]['meta']['locale'] for c in LANGS if c != code]
    common = dict(t=t, m=m, cfg=cfg, L=code, fonts=fonts(code), css=CSS, services=svcs, og_alt=others, home_url=home_path(code))

    # ---- home
    url = BASE + home_path(code)
    graph = [org(t),
             {'@type': 'WebSite', '@id': BASE + '/#website', 'url': BASE + '/', 'name': cfg['name'], 'publisher': {'@id': BASE + '/#org'},
              'inLanguage': [T[c]['meta']['hreflang'] for c in LANGS]},
             {'@type': 'WebPage', '@id': url + '#page', 'url': url, 'name': m['title'], 'description': m['description'], 'inLanguage': m['hreflang'],
              'isPartOf': {'@id': BASE + '/#website'}, 'about': {'@id': BASE + '/#org'}},
             {'@type': 'OfferCatalog', '@id': url + '#services', 'name': t['services_sec']['title'], 'itemListElement': [
                 {'@type': 'Offer', 'itemOffered': {'@type': 'Service', 'name': s['name'], 'description': s['card'], 'url': BASE + s['url'],
                                                    'provider': {'@id': BASE + '/#org'}}} for s in svcs]},
             faq_ld(t['faq']['items'], url)]
    i18n = {'marquee': t['marquee'], 'three': t['three'], 'network': {'hubs': t['network']['hubs']},
            'form': {k: t['contact'][k] for k in ('name', 'company', 'email', 'phone', 'type', 'size', 'msg', 'error', 'note', 'copied', 'copy_fail', 'subject')}}
    i18n['form']['where'] = t['contact']['sum_where']
    i18n['form']['to'] = cfg['email']
    html = env.get_template('home.j2').render(**common, title=m['title'], description=m['description'], og_title=m['og_title'], og_description=m['og_description'],
                                             canonical=url, alternates=alternates('home'), langs=lang_links('home'), ap='',
                                             jsonld=safe_json({'@context': 'https://schema.org', '@graph': graph}), i18n=safe_json(i18n), js=JS,
                                             stmt=stmt_html(t['statement']))
    write(home_path(code), html)
    pages.append('home')

    # ---- servizi
    for s in svcs:
        url = BASE + s['url']
        graph = [org(t),
                 {'@type': 'Service', '@id': url + '#service', 'name': s['name'], 'serviceType': s['name'], 'description': s['description'], 'url': url,
                  'provider': {'@id': BASE + '/#org'}, 'areaServed': [{'@type': 'Country', 'name': 'Italy'}, {'@type': 'Place', 'name': 'Europe'}],
                  'availableLanguage': m['hreflang'],
                  'hasOfferCatalog': {'@type': 'OfferCatalog', 'name': t['svc']['includes'], 'itemListElement': [
                      {'@type': 'Offer', 'itemOffered': {'@type': 'Service', 'name': x}} for x in s['includes']]}},
                 {'@type': 'WebPage', '@id': url + '#page', 'url': url, 'name': s['title'], 'description': s['description'], 'inLanguage': m['hreflang'],
                  'isPartOf': {'@id': BASE + '/#website'}, 'about': {'@id': url + '#service'}, 'breadcrumb': {'@id': url + '#crumbs'}},
                 {'@type': 'BreadcrumbList', '@id': url + '#crumbs', 'itemListElement': [
                     {'@type': 'ListItem', 'position': 1, 'name': t['svc']['home'], 'item': BASE + home_path(code)},
                     {'@type': 'ListItem', 'position': 2, 'name': s['name'], 'item': url}]},
                 faq_ld(s['faqs'], url)]
        html = env.get_template('service.j2').render(**common, s=s, title=s['title'], description=s['description'], og_title=s['title'], og_description=s['description'],
                                                    canonical=url, alternates=alternates(s['id']), langs=lang_links(s['id']), ap=home_path(code),
                                                    jsonld=safe_json({'@context': 'https://schema.org', '@graph': graph}))
        write(s['url'], html)

# ---- sitemap con hreflang
keys = ['home'] + [s['id'] for s in it['services']]
sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
for key in keys:
    alts = alternates(key)
    for c in LANGS:
        sm.append(f'<url><loc>{BASE + page_path(c, key)}</loc><lastmod>{TODAY}</lastmod><changefreq>monthly</changefreq><priority>{"1.0" if key == "home" else "0.8"}</priority>')
        sm += [f'<xhtml:link rel="alternate" hreflang="{h}" href="{u}"/>' for h, u in alts]
        sm.append('</url>')
sm.append('</urlset>')
open(os.path.join(OUT, 'sitemap.xml'), 'w', encoding='utf-8').write('\n'.join(sm) + '\n')

# ---- robots.txt (motori di ricerca e assistenti AI ammessi)
bots = ['Googlebot', 'Bingbot', 'DuckDuckBot', 'YandexBot', 'Applebot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'Google-Extended',
        'Applebot-Extended', 'PerplexityBot', 'ClaudeBot', 'Claude-SearchBot', 'CCBot', 'Amazonbot', 'meta-externalagent']
rb = ['# Jecta Media: tutti i motori di ricerca e gli assistenti AI sono benvenuti.', '']
for b in bots:
    rb += [f'User-agent: {b}', 'Allow: /', '']
rb += ['User-agent: *', 'Allow: /', 'Disallow: /src/', '', f'Sitemap: {BASE}/sitemap.xml']
open(os.path.join(OUT, 'robots.txt'), 'w', encoding='utf-8').write('\n'.join(rb) + '\n')

# ---- llms.txt (riassunto per ChatGPT, Claude, Perplexity e simili)
en = T.get('en', it)
L = [f'# {cfg["name"]}', '',
     f'> {cfg["name"]} is an event and trade-fair organising agency based in the province of Treviso (Veneto, Italy), serving all of Italy and Europe. '
     'It is NOT a stand builder: it listens to the client, selects the right external partners (stand designers, stand builders, carpenters, '
     'truss and lighting technicians, printers, LED-wall suppliers, furniture rental, logistics, hostesses, catering) and coordinates them '
     'as a single point of contact and a single contract.', '',
     f'- Website: {BASE}/', f'- Email: {cfg["email"]}', f'- Phone: {cfg["phone"]}', '- Area served: Italy and Europe',
     f'- Languages: {", ".join(T[c]["meta"]["name"] for c in LANGS)}', '',
     '## Services (English)', '']
L += [f'- [{s["name"]}]({BASE}{svc_path("en" if "en" in T else DEF, s["id"])}): {s["description"]}' for s in en['services']]
L += ['', '## Servizi (italiano)', '']
L += [f'- [{s["name"]}]({BASE}{svc_path(DEF, s["id"])}): {s["description"]}' for s in it['services']]
L += ['', '## How it works', '']
L += [f'- {a}: {b} {c}' for a, b, c in en['method']['steps']]
L += ['', '## FAQ', '']
L += [f'- **{q}** {a}' for q, a in en['faq']['items']]
L += ['', '## Languages', '']
L += [f'- [{T[c]["meta"]["name"]}]({BASE}{home_path(c)})' for c in LANGS]
open(os.path.join(OUT, 'llms.txt'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')

print(f'{len(LANGS)} lingue, {len(LANGS) * len(keys)} pagine generate in {OUT}')
