"""Ícone do aplicativo: recorte da capa. Só o miolo (2/3) aparece; a sobra é para a máscara do Android."""
from pathlib import Path
from PIL import Image
raiz = Path(__file__).parent
capa = Image.open(raiz / '../src/assets/capa.jpg').convert('RGB')
x, y, lado = 292, -6, 640               # parte visível, em pixels da capa
m = lado // 4; cheio = lado + 2 * m     # 72 -> 108
arte = Image.new('RGB', (cheio, cheio))
topo = max(0, m - y)
arte.paste(capa.crop((x - m, 0, x - m + cheio, 1)).resize((cheio, topo)), (0, 0))
arte.paste(capa.crop((x - m, 0, x - m + cheio, cheio - topo)), (0, topo))
arte.resize((432, 432), Image.LANCZOS).save(raiz / 'res/mipmap-xxxhdpi/icone_arte.webp', quality=92)
