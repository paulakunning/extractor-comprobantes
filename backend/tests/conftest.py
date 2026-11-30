import os

# extraer.py crea el cliente de Gemini al importarse, y sin key falla.
# Los tests no llaman a Gemini: alcanza con una key falsa (y así van a poder correr en CI sin secretos).
os.environ.setdefault("GEMINI_API_KEY", "clave-falsa-para-tests")
