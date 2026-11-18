from pathlib import Path
import json
items=json.loads(Path('dist/assets-v5/new-photos.json').read_text(encoding='utf-8-sig'))
selected=[next(x for x in items if x['stage']=='loading'),next((x for x in items if x['stage']=='argon'),next(x for x in items if x['stage']=='argon-reference'))]
lines=[]
for index,x in zip([0,2],selected):
    credit=f'{x["author"]} · <a href="{x["source"]}" target="_blank" rel="noopener">사진 출처</a> · <a href="{x["license_url"]}" target="_blank" rel="noopener">{x["license"]}</a> · 화면에 맞춰 crop, 원본 라이선스 유지'
    lines.append(f'Object.assign(Equipment.stages[{index}],'+json.dumps({'photoPath':'assets-v5/'+x['file'],'caption':x['note'],'photoCredit':credit},ensure_ascii=False)+');')
Path('dist/photo-updates.js').write_text('\n'.join(lines),encoding='utf-8')
p=Path('dist/index.html');s=p.read_text(encoding='utf-8');s=s.replace('<script src="process-3d.js">','<script src="photo-updates.js"></script><script src="process-3d.js">');p.write_text(s,encoding='utf-8')
