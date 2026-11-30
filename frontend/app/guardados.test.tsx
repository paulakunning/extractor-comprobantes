import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Guardados } from "./guardados";

const base = { numero: null, fecha: "2026-11-15", total: 100, metodo_pago: null, incluir: true };

test("al borrar, el foco pasa al comprobante siguiente y, si no queda ninguno, al selector de archivo", () => {
  localStorage.setItem(
    "extractor-comprobantes:guardados",
    JSON.stringify([
      { ...base, id: "a", comercio: "Kiosco" },
      { ...base, id: "b", comercio: "Heladería" },
    ]),
  );
  render(
    <>
      <input id="archivo" type="file" />
      <Guardados />
    </>,
  );

  fireEvent.click(screen.getByRole("button", { name: "Borrar Kiosco" }));
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Borrar Heladería" }));

  fireEvent.click(screen.getByRole("button", { name: "Borrar Heladería" }));
  expect(document.activeElement).toBe(document.getElementById("archivo"));
});
