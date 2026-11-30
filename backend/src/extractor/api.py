import os

from fastapi import FastAPI, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import ValidationError

from extractor.extraer import extraer
from extractor.modelos import Comprobante

app = FastAPI()

# El front corre en otro origen: sin esto, el navegador no le deja leer la respuesta.
# En local es Next en localhost:3000; en Vercel, ORIGENES_PERMITIDOS tiene la URL del front publicado.
ORIGENES = os.environ.get("ORIGENES_PERMITIDOS", "http://localhost:3000").split(",")
app.add_middleware(CORSMiddleware, allow_origins=ORIGENES, allow_methods=["POST"])

TIPOS_PERMITIDOS = {"application/pdf", "image/jpeg", "image/png"}
TAMANO_MAXIMO = 4 * 1024 * 1024  # 4 MB, en bytes: Vercel corta los pedidos de más de 4,5 MB


@app.post("/extraer")
def extraer_comprobante(archivo: UploadFile) -> Comprobante:
    if archivo.content_type not in TIPOS_PERMITIDOS:
        raise HTTPException(status_code=415, detail="Solo se aceptan PDF, JPG o PNG.")
    if archivo.size > TAMANO_MAXIMO:
        raise HTTPException(status_code=413, detail="El archivo pesa más de 4 MB.")

    try:
        comprobante, _ = extraer(archivo.file, archivo.content_type)
    except ValidationError:
        # El modelo respondió algo que no encaja en Comprobante (por ejemplo, una foto que no es un ticket).
        raise HTTPException(status_code=422, detail="No se pudo leer un comprobante en ese archivo.")
    return comprobante
