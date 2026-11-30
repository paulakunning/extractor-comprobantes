from datetime import date

from pydantic import BaseModel, Field


class Comprobante(BaseModel):
    numero: str | None
    fecha: date
    comercio: str
    total: float
    # La descripción viaja en el esquema que recibe el modelo: sin ella, solo sabía que era un texto.
    metodo_pago: str | None = Field(
        description="El método de pago tal como figura en el comprobante, incluidas las cuotas si las hay."
    )
