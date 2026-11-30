import json
import mimetypes
import time
from pathlib import Path

from extractor.extraer import extraer

CARPETA = Path(__file__).parent  # la carpeta donde está este archivo, como __dirname en Node
CAMPOS = ["numero", "fecha", "comercio", "total", "metodo_pago"]

casos = json.loads((CARPETA / "esperados.json").read_text(encoding="utf-8"))
aciertos = {campo: 0 for campo in CAMPOS}  # arma {"numero": 0, "fecha": 0, ...}
costo_total = 0
segundos_total = 0

for caso in casos:
    ruta = CARPETA / "casos" / caso["archivo"]
    mime_type, _ = mimetypes.guess_type(ruta)  # ".pdf" → "application/pdf", ".jpg" → "image/jpeg"
    inicio = time.perf_counter()  # como performance.now() en JS
    comprobante, costo = extraer(ruta, mime_type)
    segundos = time.perf_counter() - inicio

    obtenido = comprobante.model_dump(mode="json")  # de Comprobante a diccionario, con la fecha como texto
    esperado = caso["esperado"]

    for campo in CAMPOS:
        if obtenido[campo] == esperado[campo]:
            aciertos[campo] += 1
        else:
            print(f"  ✗ {caso['archivo']} · {campo}: esperaba {esperado[campo]}, llegó {obtenido[campo]}")

    costo_total += costo
    segundos_total += segundos

print("\nPrecisión por campo:")
for campo in CAMPOS:
    print(f"  {campo}: {aciertos[campo]}/{len(casos)}")
print(f"Costo promedio: USD {costo_total / len(casos):.6f}")
print(f"Tiempo promedio: {segundos_total / len(casos):.1f} s")