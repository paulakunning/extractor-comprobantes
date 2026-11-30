from fastapi.testclient import TestClient

from extractor.api import app

cliente = TestClient(app)


def test_rechaza_un_archivo_que_no_es_pdf_ni_imagen():
    respuesta = cliente.post("/extraer", files={"archivo": ("notas.txt", b"hola", "text/plain")})
    assert respuesta.status_code == 415
