from pathlib import Path
p=Path('dist/studio.js');s=p.read_text(encoding='utf-8')
if 'function processPage(' not in s:
    source=Path('upgrade-v5.py').read_text(encoding='utf-8')
    page=source.split("s=s[:a]+'''",1)[1].split("'''+s[b:]",1)[0]
    s=s.replace('function processBody(',page+'\nfunction processBody(',1)
    p.write_text(s,encoding='utf-8')
p=Path('dist/index.html');s=p.read_text(encoding='utf-8')
for asset in ['studio.css','studio.js','equipment.js','photo-updates.js','process-3d.js']:
    s=s.replace('"'+asset+'"','"'+asset+'?v=5.1"')
p.write_text(s,encoding='utf-8')
assert 'function processPage(' in Path('dist/studio.js').read_text(encoding='utf-8')
