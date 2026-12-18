"""Builds data/catalog.js for the HomeTech site from src/catalog_raw.json (Odoo export).

Re-run after a new export:  python3 src/build_data.py
"""
import json, re, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
raw = json.load(open(os.path.join(ROOT, 'src/catalog_raw.json')))
imgs = json.load(open(os.path.join(ROOT, 'src/imgs.json'))) if os.path.exists(os.path.join(ROOT, 'src/imgs.json')) else {}

# HomeTech product families: (slug, group, en, ar, zh, source category ids)
FAMILIES = [
    ('air-conditioners', 'cool', 'Air conditioners', 'المكيفات', '空调', [27]),
    ('refrigerators', 'large', 'Refrigerators', 'الثلاجات', '冰箱', [34]),
    ('washing-machines', 'large', 'Washing machines', 'الغسالات', '洗衣机', [42]),
    ('cookers-ovens', 'large', 'Cookers & ovens', 'الطباخات والأفران', '炉灶与烤箱', [33, 53]),
    ('tv-audio', 'screen', 'TV & audio', 'الشاشات والصوتيات', '电视与音响', [45, 56, 47]),
    ('coffee-drinks', 'kitchen', 'Coffee & drinks', 'القهوة والمشروبات', '咖啡与饮品', [35]),
    ('food-preparation', 'kitchen', 'Blenders & food preparation', 'الخلاطات وتحضير الطعام', '搅拌与食物料理', [19, 20, 23, 36, 41]),
    ('cooking-appliances', 'kitchen', 'Cooking appliances', 'أجهزة الطهي', '烹饪电器', [18, 21, 22, 30, 31]),
    ('more-products', 'ware', 'More products', 'منتجات متنوعة', '更多产品', [37]),
    ('home-care', 'care', 'Home care', 'العناية بالمنزل', '家居护理', [29, 40, 32]),
    ('personal-care', 'care', 'Personal care', 'العناية الشخصية', '个人护理', [51]),
    ('dishwashers', 'large', 'Dishwashers', 'غسالات الصحون', '洗碗机', []),
    ('kitchenware', 'ware', 'Kitchenware', 'أواني المطبخ', '厨房用具', [24, 39, 26, 10]),
]
GROUPS = [
    ('cool', 'Air conditioning', 'التكييف', '空调系统'),
    ('large', 'Large appliances', 'الأجهزة الكبيرة', '大家电'),
    ('screen', 'TV & audio', 'الشاشات والصوت', '影音'),
    ('kitchen', 'Kitchen appliances', 'أجهزة المطبخ', '厨房电器'),
    ('care', 'Home & personal care', 'العناية بالمنزل والشخص', '家居与个人护理'),
    ('ware', 'Kitchenware & more', 'الأواني ومنتجات متنوعة', '厨房用具及其他'),
]
KEYWORDS = [  # fallback for products without a usable category
    (r'air ?condition|\bac\b|split|cassette|duct', 'air-conditioners'),
    (r'refrigerat|fridge|freezer', 'refrigerators'),
    (r'washing', 'washing-machines'),
    (r'dishwasher', 'dishwashers'),
    (r'pizza|pasta|waffle|toaster', 'cooking-appliances'),
    (r'grinder|mixer|blender|juic', 'food-preparation'),
    (r'coffee|espresso|boiler|kettle', 'coffee-drinks'),
    (r'pressure cooker|cooker|fryer|oven|microwave', 'cooking-appliances'),
]
CAT2FAM = {}
for f in FAMILIES:
    for c in f[5]:
        CAT2FAM.setdefault(c, f[0])
PRIORITY = [27, 34, 42, 33, 53, 45, 56, 47, 35, 19, 20, 23, 36, 41, 18, 21, 22, 30, 31, 29, 40, 32, 51, 24, 39, 26, 10, 37]

# Retail-only lines that do not belong on a brand catalogue
DROP_EN = re.compile(r'official hometech product|free delivery|returns? (accepted|within)|order online|questions or orders|^photos?:|^brand: ?hometech|ai-generated|whatsapp|delivery policy|al khanjar', re.I)
DROP_AR = re.compile(r'منتج هوم تك أصلي|توصيل مجاني|الإرجاع|اطلب من الموقع|واتساب|الصور|الصورة|الخنجر|العلامة التجارية', re.I)
DROP_ZH = re.compile(r'Al Khanjar|免费配送|退货|WhatsApp|在线下单|图片|照片|品牌[:：]\s*HomeTech|官方', re.I)
SKIP_IDS = set()

def clean_name(s):
    s = re.sub(r'\s+', ' ', s or '').strip()
    s = re.sub(r'\bhome ?tech\b', 'HomeTech', s, flags=re.I)
    s = re.sub(r'\s*\((1|one)-?year warranty\)', '', s, flags=re.I)
    return s

def clean_ar(s):
    s = re.sub(r'\s+', ' ', s or '').strip()
    s = s.replace('الهوم تك', 'هوم تك').replace('الهومتك', 'هوم تك')
    return s

MODEL_RE = re.compile(r'\b(AG[\s\-]?[A-Z0-9][A-Z0-9\-/&\.]*[A-Z0-9])', re.I)

def model_of(p):
    for src in (p['n'], p.get('na', '')):
        m = MODEL_RE.findall(src or '')
        if m:
            return m[-1].replace(' ', '-').upper()
    for tail in reversed(re.sub(r'[()]', ' ', p['n'] or '').split()):
        if re.fullmatch(r'[A-Z0-9][A-Z0-9\-\./]{2,}', tail, re.I) and re.search(r'\d', tail) and not re.fullmatch(r'\d+(L|kg|W|g|cm)?', tail, re.I):
            return tail.upper()
        if re.fullmatch(r'\d{3,}', tail):
            return tail
        break
    return ''

def slug(s):
    s = re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
    return s[:60]

def filt(lines, rx):
    out = []
    for l in lines or []:
        l = (l or '').strip(' •-\u2022')
        if l and not rx.search(l):
            out.append(l)
    return out

def family_of(p):
    cats = p['cat']
    for c in PRIORITY:
        if c in cats:
            return CAT2FAM[c]
    text = p['n'] + ' ' + (p.get('le') or '')
    for rx, fam in KEYWORDS:
        if re.search(rx, text, re.I):
            return fam
    return None

products, unplaced = [], []
for p in raw['products']:
    if p['id'] in SKIP_IDS:
        continue
    if re.search(r'based on the outdoor unit', p['n'], re.I):
        continue
    fam = family_of(p)
    if not fam:
        unplaced.append(p['n'])
        continue
    en = clean_name(p['n'])
    if re.search(r'[\u0600-\u06ff]', en):  # English name missing in Odoo
        en = clean_name(p.get('nz') or en) if False else en
    pics = imgs.get(str(p['id'])) or []
    if not pics:
        noimg = globals().setdefault('noimg', []); noimg.append(p['id'])
    spec_en = filt(p.get('se'), DROP_EN)
    spec_ar = filt(p.get('sa'), DROP_AR)
    spec_zh = filt(p.get('sz'), DROP_ZH)
    model = model_of(p)
    products.append({
        'id': p['id'],
        's': slug(en.replace('HomeTech', '')) or str(p['id']),
        'f': fam,
        'm': model,
        'c': p.get('c') or '',
        'new': 54 in p['cat'],
        'n': {'en': en, 'ar': clean_ar(p.get('na')) or en, 'zh': clean_name(p.get('nz')) or en},
        'l': {'en': p.get('le') or '', 'ar': p.get('la') or '', 'zh': p.get('lz') or ''},
        'sp': {'en': spec_en, 'ar': spec_ar, 'zh': spec_zh},
        'i': pics,
    })

COVER_HINT = {
    'air-conditioners': r'inverter split', 'refrigerators': r'refrigerator and freezer|refrigerator \(', 'washing-machines': r'fully automatic',
    'cookers-ovens': r'cooker and oven', 'tv-audio': r'qled', 'coffee-drinks': r'espresso coffee maker|coffee maker',
    'food-preparation': r'stand mixer', 'cooking-appliances': r'air fryer', 'more-products': r'water cooler|ice maker',
    'home-care': r'steam iron', 'personal-care': r'hair', 'dishwashers': r'dishwasher', 'kitchenware': r'.',
}
fams = []
for slug_, grp, en, ar, zh, _ in FAMILIES:
    items = [p for p in products if p['f'] == slug_]
    if not items:
        continue
    pref = COVER_HINT.get(slug_)
    cands = [p for p in items if p['i'] and pref and re.search(pref, p['n']['en'], re.I)] or [p for p in items if p['i']]
    cover = cands[0]['i'][0] if cands else ''
    fams.append({'s': slug_, 'g': grp, 'n': {'en': en, 'ar': ar, 'zh': zh}, 'count': len(items), 'cover': cover})
groups = [{'s': g, 'n': {'en': en, 'ar': ar, 'zh': zh}} for g, en, ar, zh in GROUPS]

out = {'groups': groups, 'families': fams, 'products': products}
os.makedirs(os.path.join(ROOT, 'data'), exist_ok=True)
with open(os.path.join(ROOT, 'data/catalog.js'), 'w') as fh:
    fh.write('window.HT_CATALOG=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('products', len(products), 'families', [(f['s'], f['count']) for f in fams])
print('not placed', unplaced, 'no image', len(globals().get('noimg', [])))
