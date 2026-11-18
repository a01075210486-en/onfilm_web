from pathlib import Path
import json
p=Path('dist/studio.js');s=p.read_text(encoding='utf-8');a=s.index('function machinery(');b=s.index('function processBody(',a);s=s[:a]+s[b:];p.write_text(s,encoding='utf-8')
p=Path('dist/equipment.js');s=p.read_text(encoding='utf-8');s=s.replace("photo:'sputtering-system.jpg',photoKey:'system',caption:'실제 스퍼터링 장비 · 아래 단면은 off-axis 입사와 회전을 설명'","photo:'magnetron-source.jpg',photoKey:'magnetron',caption:'실제 마그네트론 스퍼터링 소스의 방전 장면 · 재료·장비는 가상 SiO₂ 공정과 다름'");p.write_text(s,encoding='utf-8')
