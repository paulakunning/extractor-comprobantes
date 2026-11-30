from fastapi import FastAPI, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import ValidationError

from extractor.extraer import extraer
from extractor.modelos import Comprobante

app = FastAPI()

# El front de Next corre en otro origen (localhost:3000): sin esto, el navegador no le deja leer la respuesta.
# shortcut: solo el front local; al desplegar (día 10), sumar la URL del front publicado.
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:3000"], allow_methods=["POST"])

TIPOS_PERMITIDOS = {"application/pdf", "image/jpeg", "image/png"}
TAMANO_MAXIMO = 5 * 1024 * 1024  # 5 MB, en bytes


@app.post("/extraer")
def extraer_comprobante(archivo: UploadFile) -> Comprobante:
    if archivo.content_type not in TIPOS_PERMITIDOS:
        raise HTTPException(status_code=415, detail="Solo se aceptan PDF, JPG o PNG.")
    if archivo.size > TAMANO_MAXIMO:
        raise HTTPException(status_code=413, detail="El archivo pesa más de 5 MB.")

    try:
        comprobante, _ = extraer(archivo.file, archivo.content_type)
    except ValidationError:
        # El modelo respondió algo que no encaja en Comprobante (por ejemplo, una foto que no es un ticket).
        raise HTTPException(status_code=422, detail="No se pudo leer un comprobante en ese archivo.")
    return comprobante
