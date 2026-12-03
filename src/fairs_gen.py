"""Pagine per quartieri fieristici europei e tipi di evento, in tutte le lingue.

Dati:  src/fairs/venues.json (quartieri e fiere), cities.json, countries.json,
       src/fairs/i18n/<lingua>.json (testi). Una lingua senza file viene saltata.
"""
import json, os

G = {}
EV_EN = {'congress': 'congresses', 'convention': 'conventions', 'launch': 'product-launches', 'gala': 'gala-dinners',
         'incentive': 'incentive-trips', 'teambuilding': 'team-building', 'roadshow': 'roadshows', 'opening': 'openings',
         'awards': 'award-ceremonies', 'press': 'press-conferences', 'activation': 'brand-activations', 'sports': 'sports-hospitality'}
GROUP = {'food': 'food', 'wine': 'food', 'hospitality': 'food', 'furniture': 'interior', 'design': 'interior', 'lighting': 'interior',
         'construction': 'build', 'real_estate': 'build', 'industry': 'industry', 'machinery': 'industry', 'plastics': 'industry',
         'printing': 'industry', 'packaging': 'industry', 'automotive': 'mobility', 'mobility': 'mobility', 'aerospace': 'mobility',
         'tech': 'tech', 'telecom': 'tech', 'av': 'tech', 'gaming': 'tech', 'media': 'tech', 'energy': 'energy', 'environment': 'energy',
         'agriculture': 'agri', 'animals': 'agri', 'fashion': 'fashion', 'textile': 'fashion', 'jewelry': 'fashion', 'beauty': 'fashion',
         'health': 'health', 'pharma_chem': 'health', 'logistics': 'logistics', 'maritime': 'logistics', 'tourism': 'tourism',
         'art': 'culture', 'books': 'culture', 'sports': 'consumer', 'toys': 'consumer', 'retail': 'consumer',
         'defense': 'defense', 'security': 'defense'}
TOP = ['messe-frankfurt', 'messe-duesseldorf', 'messe-muenchen', 'koelnmesse', 'paris-nord-villepinte', 'fira-barcelona',
       'ifema-madrid', 'rai-amsterdam', 'excel-london', 'fiera-milano', 'veronafiere', 'bolognafiere']


def setup(g):
    G.update(g)
    root = os.path.join(g['ROOT'], 'fairs')
    G['V'] = json.load(open(os.path.join(root, 'venues.json'), encoding='utf-8'))
    G['CITY'] = json.load(open(os.path.join(root, 'cities.json'), encoding='utf-8'))
    G['CTRY'] = json.load(open(os.path.join(root, 'countries.json'), encoding='utf-8'))
    F = {}
    for c in g['LANGS']:
        p = os.path.join(root, 'i18n', c + '.json')
        if os.path.exists(p):
            F[c] = json.load(open(p, encoding='utf-8'))
    G['F'] = F
    G['FL'] = [c for c in g['LANGS'] if c in F]
    G['BYSLUG'] = {v['slug']: v for v in G['V']}
    G['IT_PAGE'] = {v['it_page']: v['slug'] for v in G['V'] if v.get('it_page')}
    return G


def DEF():
    return G['DEF']


def hub_url(c):
    return '/fiere/' if c == DEF() else f'/{c}/trade-fairs/'


def ev_hub_url(c):
    return '/eventi/' if c == DEF() else f'/{c}/events/'


def venue_url(c, slug):
    v = G['BYSLUG'][slug]
    if c == DEF():
        return f'/{v["it_page"]}/' if v.get('it_page') else f'/fiere/{slug}/'
    return f'/{c}/trade-fairs/{slug}/'


def ev_slug(c, e):
    return e['slug'] if c == DEF() else EV_EN[e['id']]


def ev_url(c, e):
    return f'/eventi/{e["slug"]}/' if c == DEF() else f'/{c}/events/{EV_EN[e["id"]]}/'


def alts(fn):
    T, BASE = G['T'], G['BASE']
    a = [(T[c]['meta']['hreflang'], BASE + fn(c)) for c in G['FL']]
    a.append(('x-default', BASE + fn(DEF())))
    return a


def langs(fn):
    T = G['T']
    return [{'code': c, 'hreflang': T[c]['meta']['hreflang'], 'name': T[c]['meta']['name'], 'url': fn(c)} for c in G['FL']]


def ev_by_id(c, eid):
    return next(e for e in G['F'][c]['events'] if e['id'] == eid)


def venue_alts_for_it_page(slug):
    """Alternates per una landing italiana che corrisponde a un quartiere."""
    vs = G['IT_PAGE'].get(slug)
    return alts(lambda c: venue_url(c, vs)) if vs else None


def home_block(c):
    if c not in G['F']:
        return None
    f, cfg = G['F'][c], G['cfg']
    links = []
    for s in TOP:
        v = G['BYSLUG'][s]
        links.append({'url': venue_url(c, s), 'name': v['venue'],
                      'card': f'{G["CITY"][c][v["city"]]} · ' + ', '.join(x[0] for x in v['fairs'][:3])})
    return {'h2': f['home_h2'], 'lead': f['home_lead'], 'links': links, 'icon': cfg['icons']['fairs'],
            'more_fairs': f['home_more_fairs'], 'more_events': f['home_more_events'],
            'hub': hub_url(c), 'ev_hub': ev_hub_url(c), 'hub_name': f['hub_name'], 'ev_hub_name': f['ev_hub_name']}


def fmt(s, **kw):
    for k, v in kw.items():
        s = s.replace('{' + k + '}', v)
    return s


def run():
    g = G
    T, BASE, cfg, env, write, org, safe_json, faq_ld = g['T'], g['BASE'], g['cfg'], g['env'], g['write'], g['org'], g['safe_json'], g['faq_ld']
    urls = {'fairs': [], 'events': []}
    tpl = env.get_template('gen.j2')
    for c in G['FL']:
        t, f, m = T[c], G['F'][c], T[c]['meta']
        city, ctry = G['CITY'][c], G['CTRY'][c]
        common = dict(t=t, m=m, cfg=cfg, L=c, fonts=g['fonts'](c), css=g['CSS'], services=g['services_for'](c),
                      og_alt=[T[x]['meta']['locale'] for x in g['LANGS'] if x != c], home_url=g['home_path'](c),
                      local_pages=g['local_pages_for'](c), local=g['LOCAL'].get(c, {}), fx=footer_links(c), ap=g['home_path'](c))
        home = (t['svc']['home'], g['home_path'](c))
        hub = (f['hub_name'], hub_url(c))
        evhub = (f['ev_hub_name'], ev_hub_url(c))

        def card(v):
            return {'url': venue_url(c, v['slug']), 'name': v['venue'], 'icon': cfg['icons']['fairs'],
                    'card': f'{city[v["city"]]} · ' + ', '.join(x[0] for x in v['fairs'][:3])}

        def ev_cards(skip=None):
            return [{'url': ev_url(c, e), 'name': e['name'], 'card': e['desc'], 'icon': cfg['icons']['events']}
                    for e in f['events'] if e['id'] != skip]

        def render(path, p, title, desc, crumbs, alternates, lang_fn, graph):
            url = BASE + path
            graph = [org(t)] + graph + [{'@type': 'BreadcrumbList', '@id': url + '#crumbs', 'itemListElement': [
                {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': BASE + u} for i, (n, u) in enumerate(crumbs)]}]
            html = tpl.render(**common, p=p, title=title, description=desc, og_title=title, og_description=desc, canonical=url,
                              alternates=alternates, langs=langs(lang_fn), crumbs=crumbs,
                              jsonld=safe_json({'@context': 'https://schema.org', '@graph': graph}))
            write(path, html)

        # ---- quartieri fieristici
        for v in G['V']:
            path = venue_url(c, v['slug'])
            if c == DEF() and v.get('it_page'):
                continue
            cn, ct = city[v['city']], ctry[v['cc']]
            secs = []
            for _, ss in v['fairs']:
                for s in ss.split():
                    if s not in secs:
                        secs.append(s)
            cnt = {}
            for _, ss in v['fairs']:
                for s in ss.split():
                    cnt[GROUP[s]] = cnt.get(GROUP[s], 0) + 1
            groups = sorted(cnt, key=lambda k: -cnt[k])[:3]
            fairs_txt = ', '.join(x[0] for x in v['fairs'][:3])
            same = [card(x) for x in G['V'] if x['cc'] == v['cc'] and x['slug'] != v['slug']]
            p = {'name': v['venue'], 'h1': fmt(f['v_h1'], venue=v['venue'], city=cn, country=ct),
                 'intro': fmt(f['v_intro'], venue=v['venue'], city=cn, country=ct), 'partners': f['partners'],
                 'fairs_h2': f['fairs_h2'], 'fairs_note': f['fairs_note'], 'sectors_label': f['sectors_label'],
                 'fairs': [{'name': n, 'sectors': [f['sectors'][s] for s in ss.split()]} for n, ss in v['fairs']],
                 'incl_h2': f['incl_h2'], 'incl': f['incl'], 'tips_h2': f['tips_h2'], 'tips': [f['tips'][k] for k in groups],
                 'steps': True, 'faqs': f['faq'],
                 'groups': ([{'h2': fmt(f['country_h2'], country=ct), 'links': same}] if same else []) +
                           [{'h2': f['all_link'], 'links': [{'url': hub_url(c), 'name': f['hub_name'], 'card': f['hub_intro'][:140].rsplit(' ', 1)[0] + '…', 'icon': cfg['icons']['fairs']},
                                                            {'url': ev_hub_url(c), 'name': f['ev_hub_name'], 'card': f['ev_hub_desc'], 'icon': cfg['icons']['events']}]}]}
            title = fmt(f['v_title'], venue=v['venue'], city=cn, country=ct)
            desc = fmt(f['v_desc'], venue=v['venue'], city=cn, country=ct, fairs=fairs_txt)
            url = BASE + path
            graph = [{'@type': 'Service', '@id': url + '#service', 'name': title.split(' | ')[0], 'description': desc, 'url': url,
                      'serviceType': t['services'][0]['name'], 'provider': {'@id': BASE + '/#org'}, 'availableLanguage': m['hreflang'],
                      'areaServed': [{'@type': 'City', 'name': cn}, {'@type': 'Country', 'name': ct}]},
                     {'@type': 'WebPage', '@id': url + '#page', 'url': url, 'name': title, 'description': desc, 'inLanguage': m['hreflang'],
                      'isPartOf': {'@id': BASE + '/#website'}, 'about': {'@id': url + '#service'}, 'breadcrumb': {'@id': url + '#crumbs'}},
                     {'@type': 'ItemList', 'name': f['fairs_h2'], 'itemListElement': [
                         {'@type': 'ListItem', 'position': i + 1, 'name': n} for i, (n, _) in enumerate(v['fairs'])]},
                     faq_ld(f['faq'], url)]
            render(path, p, title, desc, [home, hub, (v['venue'], path)], alts(lambda x, s=v['slug']: venue_url(x, s)),
                   lambda x, s=v['slug']: venue_url(x, s), graph)
            urls['fairs'].append(v['slug'])

        # ---- indice dei quartieri
        order = []
        for v in G['V']:
            if v['cc'] not in order:
                order.append(v['cc'])
        subs = [{'h3': ctry[cc], 'links': [card(v) for v in G['V'] if v['cc'] == cc]} for cc in order]
        p = {'name': f['hub_name'], 'h1': f['hub_h1'], 'intro': f['hub_intro'], 'partners': f['partners'],
             'incl_h2': f['incl_h2'], 'incl': f['incl'], 'groups_top': [{'h2': f['hub_name'], 'subs': subs}], 'faqs': f['faq'],
             'groups': [{'h2': f['ev_hub_name'], 'links': ev_cards()}]}
        url = BASE + hub_url(c)
        graph = [{'@type': 'CollectionPage', '@id': url + '#page', 'url': url, 'name': f['hub_title'], 'description': f['hub_desc'],
                  'inLanguage': m['hreflang'], 'isPartOf': {'@id': BASE + '/#website'}, 'breadcrumb': {'@id': url + '#crumbs'}},
                 {'@type': 'ItemList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': v['venue'],
                                                            'url': BASE + venue_url(c, v['slug'])} for i, v in enumerate(G['V'])]},
                 faq_ld(f['faq'], url)]
        render(hub_url(c), p, f['hub_title'], f['hub_desc'], [home, hub], alts(hub_url), hub_url, graph)

        # ---- tipi di evento
        for e in f['events']:
            path = ev_url(c, e)
            title = fmt(f['ev_title'], event=e['name'])
            p = {'name': e['name'], 'h1': e['name'], 'intro': e['intro'], 'partners': f['ev_partners'], 'incl_h2': f['ev_incl_h2'],
                 'incl': e['incl'], 'steps': True, 'faqs': [e['faq']] + f['faq'][:1],
                 'groups': [{'h2': f['ev_more'], 'links': ev_cards(e['id'])}, {'h2': f['hub_name'], 'links': [card(G['BYSLUG'][s]) for s in TOP[:6]]}]}
            url = BASE + path
            graph = [{'@type': 'Service', '@id': url + '#service', 'name': e['name'], 'description': e['desc'], 'url': url,
                      'serviceType': e['name'], 'provider': {'@id': BASE + '/#org'}, 'availableLanguage': m['hreflang'],
                      'areaServed': [{'@type': 'Place', 'name': 'Europe'}],
                      'hasOfferCatalog': {'@type': 'OfferCatalog', 'name': f['ev_incl_h2'], 'itemListElement': [
                          {'@type': 'Offer', 'itemOffered': {'@type': 'Service', 'name': x}} for x in e['incl']]}},
                     {'@type': 'WebPage', '@id': url + '#page', 'url': url, 'name': title, 'description': e['desc'], 'inLanguage': m['hreflang'],
                      'isPartOf': {'@id': BASE + '/#website'}, 'about': {'@id': url + '#service'}, 'breadcrumb': {'@id': url + '#crumbs'}},
                     faq_ld(p['faqs'], url)]
            eid = e['id']
            fn = lambda x, eid=eid: ev_url(x, ev_by_id(x, eid))
            render(path, p, title, e['desc'], [home, evhub, (e['name'], path)], alts(fn), fn, graph)
            urls['events'].append(eid)

        p = {'name': f['ev_hub_name'], 'h1': f['ev_hub_h1'], 'intro': f['ev_hub_intro'], 'partners': f['ev_partners'],
             'steps': True, 'faqs': [e['faq'] for e in f['events'][:4]],
             'groups': [{'h2': f['ev_hub_name'], 'links': ev_cards()}, {'h2': f['hub_name'], 'links': [card(G['BYSLUG'][s]) for s in TOP]}]}
        url = BASE + ev_hub_url(c)
        graph = [{'@type': 'CollectionPage', '@id': url + '#page', 'url': url, 'name': f['ev_hub_title'], 'description': f['ev_hub_desc'],
                  'inLanguage': m['hreflang'], 'isPartOf': {'@id': BASE + '/#website'}, 'breadcrumb': {'@id': url + '#crumbs'}},
                 faq_ld(p['faqs'], url)]
        render(ev_hub_url(c), p, f['ev_hub_title'], f['ev_hub_desc'], [home, evhub], alts(ev_hub_url), ev_hub_url, graph)
    return urls


def footer_links(c):
    if c not in G.get('F', {}):
        return []
    f = G['F'][c]
    return [{'url': hub_url(c), 'name': f['hub_name']}, {'url': ev_hub_url(c), 'name': f['ev_hub_name']}]


def sitemap_entries():
    """(loc, alternates) per tutte le pagine fiere/eventi."""
    out = []
    BASE, TODAY = G['BASE'], G['TODAY']
    def add(fn):
        a = alts(fn)
        for c in G['FL']:
            out.append((BASE + fn(c), a))
    add(hub_url)
    add(ev_hub_url)
    for v in G['V']:
        add(lambda x, s=v['slug']: venue_url(x, s))
    for eid in EV_EN:
        add(lambda x, eid=eid: ev_url(x, ev_by_id(x, eid)))
    return out
