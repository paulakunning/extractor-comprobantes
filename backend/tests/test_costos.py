import pytest
from extractor.costos import PRECIOS, calcular_costo

MODELO = "gemini-3.5-flash-lite"
UN_MILLON = 1_000_000

# Con un millón de tokens, el costo tiene que ser exactamente el precio de la tabla.
# Así el test no depende de cuánto valga cada modelo: si cambian los precios, sigue sirviendo.


def test_un_millon_de_tokens_de_entrada_cuesta_el_precio_de_entrada():
    assert calcular_costo(MODELO, UN_MILLON, 0) == pytest.approx(PRECIOS[MODELO]["entrada"])


def test_el_razonamiento_se_cobra_como_salida():
    assert calcular_costo(MODELO, 0, 0, razonamiento=UN_MILLON) == pytest.approx(PRECIOS[MODELO]["salida"])


def test_modelo_sin_precio_da_error():
    with pytest.raises(KeyError):
        calcular_costo("modelo-que-no-existe", 10, 10)
