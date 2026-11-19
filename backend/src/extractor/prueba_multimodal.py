from pathlib import Path

from google import genai

cliente = genai.Client()
MODELO = "gemini-3.5-flash-lite"

# Una foto va como bloque "image". Le pasás la ruta y el SDK lee el archivo y lo manda.
respuesta = cliente.interactions.create(
    model=MODELO,
    input=[
        {"type": "text", "text": "Describí en dos frases qué hay en esta imagen."},
        {"type": "image", "data": Path("ejemplos/ticket-panaderia.jpg"), "mime_type": "image/jpeg"},
    ],
)
print("--- Foto ---")
print(respuesta.output_text)
print("Tokens de entrada:", respuesta.usage.total_input_tokens)  # la imagen también se cobra en tokens

# Un PDF es igual, pero el bloque es "document".
respuesta = cliente.interactions.create(
    model=MODELO,
    input=[
        {"type": "text", "text": "Describí en dos frases qué hay en este documento."},
        {"type": "document", "data": Path("ejemplos/ticket-ferreteria.pdf"), "mime_type": "application/pdf"},
    ],
)
print("--- PDF ---")
print(respuesta.output_text)
print("Tokens de entrada:", respuesta.usage.total_input_tokens)
