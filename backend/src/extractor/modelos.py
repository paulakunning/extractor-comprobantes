from datetime import date

from pydantic import BaseModel


class Comprobante(BaseModel):
    numero: str | None
    fecha: date
    comercio: str
    total: float
    metodo_pago: str | None
