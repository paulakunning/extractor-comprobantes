import json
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
    inicio = time.perf_counter()  # como performance.now() en JS
    comprobante, costo = extraer(CARPETA / "casos" / caso["archivo"])
    segundos = time.perf_counter() - inicio

    obtenido = comprobante.model_dump(mode="json")  # de Comprobante a diccionario, con la fecha como texto
    esperado = caso["esperado"]

    for campo in CAMPOS:
        if ...:  # hueco 1: ¿cuándo cuenta como acierto?
            aciertos[campo] += 1
        else:
            print(f"  ✗ {caso['archivo']} · {campo}: esperaba {esperado[campo]}, llegó {obtenido[campo]}")

    ...  # hueco 2: sumá el costo y los segundos de este caso a los totales

print("\nPrecisión por campo:")
for campo in CAMPOS:
    print(f"  {campo}: {aciertos[campo]}/{len(casos)}")
print(f"Costo promedio: USD {...:.6f}")  # hueco 3: el promedio, acá y en la línea de abajo
print(f"Tiempo promedio: {...:.1f} s")