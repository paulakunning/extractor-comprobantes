import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { ResultadoComprobante } from "./comprobante";

const base = { numero: null, fecha: "2026-11-15", comercio: "Librería", total: 100, metodo_pago: null };

// El caso 12 de las evals: un comprobante que intenta meter HTML en un campo.
test("muestra el HTML que devuelva el modelo como texto, sin ejecutarlo", () => {
  const ataque = "<img src=x onerror=alert(1)>";
  const { container } = render(<ResultadoComprobante comprobante={{ ...base, metodo_pago: ataque }} />);

  expect(screen.getByText(ataque)).toBeTruthy(); // se ve como letras
  expect(container.querySelector("img")).toBeNull(); // y no se creó ninguna imagen
});

test("muestra la fecha del comprobante, no la del día anterior", () => {
  render(<ResultadoComprobante comprobante={base} />);
  expect(screen.getByText("15/11/2026")).toBeTruthy();
});
