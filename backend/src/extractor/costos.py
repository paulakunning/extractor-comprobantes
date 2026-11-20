# Precios en USD por millón de tokens, copiados tal cual de la página de precios del proveedor.
# Para usar otro modelo, se agrega una línea acá; el resto del código no cambia.
PRECIOS = {
    "gemini-3.5-flash-lite": {"entrada": 0.30, "salida": 2.50},
    "gemini-3.1-flash-lite": {"entrada": 0.25, "salida": 1.50},
}


def calcular_costo(modelo: str, entrada: int, salida: int, razonamiento: int | None = None) -> float:
    precio = PRECIOS[modelo]
    # Los tokens de razonamiento se cobran como salida; si el modelo no pensó, vienen en None.
    salida_total = salida + (razonamiento or 0)
    return (entrada * precio["entrada"] + salida_total * precio["salida"]) / 1_000_000
