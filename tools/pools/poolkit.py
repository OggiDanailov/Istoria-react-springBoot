# -*- coding: utf-8 -*-
# Helpers for step 2 of the point system: add pool items and other wordings to a chapter, in English and Bulgarian.
# Every call is idempotent (running a script twice adds nothing twice) and checks section ids and quiz quotes.
import json, os, re

LEVEL = {1: 'easy', 2: 'medium', 3: 'hard'}

class Pool:
    def __init__(self, folder, prefix):
        self.dir, self.prefix = folder, prefix
        self.md = open(os.path.join(folder, 'chapter.md'), encoding='utf-8').read()
        self.secs = set(re.findall(r'\{#([\w-]+)\}', self.md))
        self.files = {}
        self.g = self.load('games.json'); self.gb = self.load('games.bg.json')
        self.added = {}

    def load(self, name):
        p = os.path.join(self.dir, name)
        if p not in self.files:
            self.files[p] = json.load(open(p, encoding='utf-8')) if os.path.exists(p) else None
        return self.files[p]

    def count(self, k): self.added[k] = self.added.get(k, 0) + 1

    def sec(self, s): assert s in self.secs, f'unknown section {s}'

    # quiz: another wording of an existing question
    def variant(self, batch, i, qen, qbg, oen=None, obg=None, correct=None):
        en = self.load(f'{self.prefix}_{batch}.json')['questions'][i]; bg = self.load(f'{self.prefix}_{batch}.bg.json')['questions'][i]
        assert len(en.get('correctAnswers', [])) == 1, f'{batch} {i}: not a single-answer question'
        assert (oen is None) == (obg is None) and (oen is None or len(oen) == len(obg)), f'{batch} {i}: options'
        vs = en.setdefault('variants', []); vb = bg.setdefault('variants', [])
        if any(v['question'] == qen for v in vs): return
        v = {'question': qen}; w = {'question': qbg}
        if oen: v.update(options=oen, correctAnswers=[correct]); w.update(options=obg, correctAnswers=[correct])
        assert all(len(o) <= 80 for o in (oen or []) + (obg or [])), f'{qen}: option over 80 characters'
        vs.append(v); vb.append(w); self.count('quiz wordings')

    # quiz: a new single-answer question, in a pool batch per level
    def question(self, level, sec, qen, qbg, oen, obg, correct, exen, exbg, quote):
        self.sec(sec)
        assert quote in self.md, f'quote not in the chronicle: {quote}'
        assert len(oen) == len(obg) and all(len(o) <= 80 for o in oen + obg), f'{qen}: options'
        name = f'{self.prefix}_{LEVEL[level]}_batch90.json'   # the build reads *_batchN.json
        p = os.path.join(self.dir, name); pb = p.replace('.json', '.bg.json')
        self.load(name.replace('.json', '.bg.json'))
        if self.load(name) is None:
            ref = self.load(f'{self.prefix}_{LEVEL[level]}_batch1.json') or {}
            meta = {'batchName': (ref.get('chapterName', self.prefix)) + f' - {LEVEL[level].title()} Pool', 'chapterName': ref.get('chapterName', self.prefix),
                    'difficulty': level, 'batchOrder': 90 + level, 'description': 'Written by hand (Dec 31 2026), step 2 of the point system', 'questions': []}
            self.files[p] = json.loads(json.dumps(meta)); self.files[pb] = json.loads(json.dumps(meta))
        en, bg = self.files[p], self.files[pb]
        if any(q['question'] == qen for q in en['questions']): return
        base = {'correctAnswers': [correct], 'difficulty': level, 'textReference': '#' + sec, 'sourceQuote': quote, 'reviewFlags': []}
        en['questions'].append({'question': qen, 'options': oen, **base, 'explanation': exen})
        bg['questions'].append({'question': qbg, 'options': obg, **base, 'explanation': exbg})
        self.count('quiz questions')

    def tf(self, deck, cen, cbg, answer, wen, wbg, sec):
        self.sec(sec)
        cards = self.g['trueFalseDecks'][deck]['cards']
        if any(c['claim'] == cen for c in cards): return
        cards.append({'claim': cen, 'answer': answer, 'why': wen, 'sectionId': sec, 'reviewFlags': []})
        self.gb['trueFalseDecks'][deck]['cards'].append({'claim': cbg, 'answer': answer, 'why': wbg, 'sectionId': sec, 'reviewFlags': []})
        self.count('statements')

    def tf_variant(self, deck, i, cen, cbg, answer, wen, wbg):
        c = self.g['trueFalseDecks'][deck]['cards'][i]; cb = self.gb['trueFalseDecks'][deck]['cards'][i]
        vs = c.setdefault('variants', []); vb = cb.setdefault('variants', [])
        if any(v['claim'] == cen for v in vs): return
        vs.append({'claim': cen, 'answer': answer, 'why': wen}); vb.append({'claim': cbg, 'answer': answer, 'why': wbg})
        self.count('statement wordings')

    def match_set(self, nen, nbg, ben, bbg, pairs):
        if any(m['name'] == nen for m in self.g['matchSets']): return
        for p in pairs: self.sec(p[4])
        self.g['matchSets'].append({'name': nen, 'blurb': ben, 'pairs': [{'name': a, 'match': c, 'sectionId': s, 'reviewFlags': []} for a, b, c, d, s in pairs]})
        self.gb['matchSets'].append({'name': nbg, 'blurb': bbg, 'pairs': [{'name': b, 'match': d, 'sectionId': s, 'reviewFlags': []} for a, b, c, d, s in pairs]})
        self.added['pairs'] = self.added.get('pairs', 0) + len(pairs)

    def pairs(self, set_i, pairs):   # add pairs to an existing set
        for a, b, c, d, s in pairs:
            self.sec(s)
            ps = self.g['matchSets'][set_i]['pairs']
            if any(p['name'] == a for p in ps): continue
            ps.append({'name': a, 'match': c, 'sectionId': s, 'reviewFlags': []})
            self.gb['matchSets'][set_i]['pairs'].append({'name': b, 'match': d, 'sectionId': s, 'reviewFlags': []})
            self.count('pairs')

    def who(self, set_i, nen, nbg, oen, obg, cen, cbg, sec):
        self.sec(sec)
        assert oen[0] == nen and obg[0] == nbg and len(cen) == len(cbg) == 4
        if any(p['name'] == nen for w in self.g['whoAmI'] for p in w['people']): return
        self.g['whoAmI'][set_i]['people'].append({'name': nen, 'options': oen, 'clues': cen, 'sectionId': sec, 'reviewFlags': []})
        self.gb['whoAmI'][set_i]['people'].append({'name': nbg, 'options': obg, 'clues': cbg, 'sectionId': sec, 'reviewFlags': []})
        self.count('people')

    def place(self, nen, nbg, wiki, lat, lon, wen, wbg, sec):
        self.sec(sec)
        if any(p['name'] == nen for p in self.g['places']): return
        self.g['places'].append({'name': nen, 'wikipediaTitle': wiki, 'lat': lat, 'lon': lon, 'why': wen, 'sectionId': sec, 'coordinates': f'Wikipedia: {wiki}', 'reviewFlags': []})
        self.gb['places'].append({'name': nbg, 'wikipediaTitle': wiki, 'lat': lat, 'lon': lon, 'why': wbg, 'sectionId': sec, 'coordinates': f'Уикипедия: {nbg}', 'reviewFlags': []})
        self.count('places')

    def save(self):
        # the Bulgarian files must mirror the English ones item for item
        for k in ['matchSets', 'trueFalseDecks', 'whoAmI']:
            assert len(self.g[k]) == len(self.gb[k])
        assert len(self.g['places']) == len(self.gb['places'])
        for p, data in self.files.items():
            if data is None: continue
            with open(p, 'w', encoding='utf-8') as f: json.dump(data, f, ensure_ascii=False, indent=2); f.write('\n')
        print(self.prefix, self.added or 'nothing new')
