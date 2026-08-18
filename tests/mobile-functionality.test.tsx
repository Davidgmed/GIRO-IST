import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "http://localhost:3000/",
});

Object.defineProperties(globalThis, {
  window: { value: dom.window, configurable: true },
  document: { value: dom.window.document, configurable: true },
  navigator: { value: dom.window.navigator, configurable: true },
  HTMLElement: { value: dom.window.HTMLElement, configurable: true },
  Node: { value: dom.window.Node, configurable: true },
  MutationObserver: { value: dom.window.MutationObserver, configurable: true },
  getComputedStyle: { value: dom.window.getComputedStyle.bind(dom.window), configurable: true },
});

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const React = await import("react");
const { cleanup, fireEvent, render, screen, within } = await import("@testing-library/react");
const { default: Home } = await import("../app/page.tsx");

function renderHome() {
  return render(React.createElement(Home));
}

function openSection(label: string) {
  fireEvent.click(screen.getByRole("button", { name: "Menú" }));
  const navigation = screen.getByRole("navigation", { name: "Navegación principal" });
  fireEvent.click(within(navigation).getByRole("button", { name: label }));
}

test.afterEach(() => cleanup());

test("mobile menu reaches every application section and closes accessibly", () => {
  renderHome();
  const menu = screen.getByRole("button", { name: "Menú" });

  const sections = [
    ["Planificador", "Planificador semanal"],
    ["Riesgo", "Centro de riesgo operacional"],
    ["Dotación", "Dotación disponible"],
    ["Vectores", "Vectores de carga"],
    ["Formación", "Brechas y formación"],
    ["Resumen", "Buenos días, María."],
  ];

  for (const [navigationLabel, heading] of sections) {
    openSection(navigationLabel);
    assert.ok(screen.getByRole("heading", { level: 1, name: heading }));
    assert.equal(menu.getAttribute("aria-expanded"), "false");
  }

  fireEvent.click(menu);
  assert.equal(menu.getAttribute("aria-expanded"), "true");
  fireEvent.keyDown(document, { key: "Escape" });
  assert.equal(menu.getAttribute("aria-expanded"), "false");
});

test("planning and risk controls remain operable from the mobile navigation", async () => {
  renderHome();

  fireEvent.click(screen.getByRole("button", { name: /Nueva planificación/ }));
  assert.ok(screen.getByRole("dialog", { name: "Generar propuesta de asignación" }));
  fireEvent.change(screen.getByLabelText("Turno"), { target: { value: "C" } });
  fireEvent.click(screen.getByRole("button", { name: /Generar asignación/ }));
  assert.ok(screen.getByRole("heading", { name: "Planificación creada" }));
  await React.act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 1400));
  });
  assert.equal(screen.queryByRole("dialog", { name: "Planificación creada" }), null);

  openSection("Riesgo");
  const criticalCell = screen.getByRole("button", { name: "Mié 16, turno C, riesgo 82 Crítico" });
  fireEvent.click(criticalCell);
  assert.equal(criticalCell.getAttribute("aria-pressed"), "true");

  const moderateCell = screen.getByRole("button", { name: "Sáb 19, turno C, riesgo 48 Moderado" });
  fireEvent.click(moderateCell);
  assert.equal(moderateCell.getAttribute("aria-pressed"), "true");
  assert.ok(screen.getByText("Sáb 19 · Turno C · Puntaje seleccionado 48 · 16 personas"));
  assert.ok(screen.getByLabelText("Riesgo explicable 48 Moderado"));

  fireEvent.click(screen.getByRole("button", { name: /Supervisor adicional/ }));
  assert.ok(screen.getByText("−11 puntos"));

  fireEvent.click(screen.getByRole("button", { name: "Ajustar modelo" }));
  assert.ok(screen.getByRole("dialog", { name: "Ponderadores del modelo" }));
  fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));

  fireEvent.click(screen.getByRole("button", { name: /Registrar gestión/ }));
  assert.ok(screen.getByText("Gestión registrada"));
});

test("every weekly shift exposes its operational detail", () => {
  renderHome();
  const schedule = screen.getByRole("table", { name: "Operaciones de la semana" });
  const shifts = within(schedule).getAllByRole("button", { name: /^Ver detalle/ });

  assert.equal(shifts.length, 21);

  for (const shift of shifts) {
    fireEvent.click(shift);
    const detail = screen.getByRole("dialog");
    assert.ok(within(detail).getByText(/TURNO [ABC]/));
    assert.ok(within(detail).getByText(/06:00–14:00|14:00–22:00|22:00–06:00/));
    assert.ok(within(detail).getAllByText(/Confirmada|Proyectada|Disponible/).length > 0);
    fireEvent.click(within(detail).getByRole("button", { name: "Cerrar ventana de detalle" }));
  }
});

test("priority crews are the three highest-risk cells in the seven-day map", () => {
  renderHome();
  openSection("Riesgo");

  const heading = screen.getByRole("heading", { name: "Revisión requerida" });
  const panel = heading.closest("aside");
  assert.ok(panel);
  const priorityButtons = within(panel).getAllByRole("button");

  assert.deepEqual(priorityButtons.map((button) => button.getAttribute("aria-label")), [
    "Seleccionar Carga general · Mano 2, Mié 16, turno C, riesgo 82 Crítico",
    "Seleccionar Nave eólica · Mano 1, Mié 16, turno B, riesgo 78 Crítico",
    "Seleccionar Full container · Mano 1, Vie 18, turno B, riesgo 76 Crítico",
  ]);

  fireEvent.click(priorityButtons[1]);
  assert.equal(screen.getByRole("button", { name: "Mié 16, turno B, riesgo 78 Crítico" }).getAttribute("aria-pressed"), "true");
  assert.ok(screen.getByLabelText("Riesgo explicable 78 Crítico"));
});

test("recommended alerts follow the selected exposure and apply controls to its residual risk", () => {
  renderHome();
  openSection("Riesgo");

  fireEvent.click(screen.getByRole("button", { name: "Sáb 19, turno C, riesgo 48 Moderado" }));
  const heading = screen.getByRole("heading", { name: "Alertas explicables" });
  const panel = heading.closest("section");
  assert.ok(panel);
  assert.ok(within(panel).getByText("Sáb 19 · Turno C · exposición 48 Moderado"));

  const alertRows = panel.querySelectorAll(".risk-alert");
  assert.equal(alertRows.length, 3);
  for (const row of alertRows) assert.match(row.textContent ?? "", /Sáb 19 · Turno C/);

  fireEvent.click(within(panel).getByRole("button", { name: /Aplicar supervisión reforzada/ }));
  assert.equal(within(panel).getByRole("combobox", { name: /Estado de Criticidad del vector/ }).getAttribute("value") ?? (within(panel).getByRole("combobox", { name: /Estado de Criticidad del vector/ }) as HTMLSelectElement).value, "Medida aplicada");
  assert.ok(screen.getByLabelText("Riesgo explicable 37 Moderado"));

  fireEvent.click(screen.getByRole("button", { name: "Mié 16, turno C, riesgo 82 Crítico" }));
  assert.ok(within(panel).getByText("Mié 16 · Turno C · exposición 82 Crítico"));
  assert.equal(within(panel).getByRole("combobox", { name: /Estado de Criticidad del vector/ }).getAttribute("value") ?? (within(panel).getByRole("combobox", { name: /Estado de Criticidad del vector/ }) as HTMLSelectElement).value, "Pendiente");
});

test("all 21 exposure cases generate their own replacements and preventive actions", () => {
  renderHome();
  openSection("Riesgo");

  const map = document.querySelector(".risk-heatmap");
  assert.ok(map);
  const exposureCells = within(map as HTMLElement).getAllByRole("button");
  assert.equal(exposureCells.length, 21);

  for (const cell of exposureCells) {
    fireEvent.click(cell);
    const simulator = screen.getByRole("heading", { name: /Reducir exposici/ }).closest("article");
    assert.ok(simulator);
    const replacementSelect = within(simulator).getByRole("combobox", { name: /Reemplazo para/ });
    assert.equal(within(replacementSelect).getAllByRole("option").length, 4);
    assert.equal(simulator.querySelectorAll(".control-list > button").length, 3);
    assert.match(simulator.textContent ?? "", /riesgo inicial \d+/);
  }

  fireEvent.click(within(map as HTMLElement).getByRole("button", { name: /riesgo 82/ }));
  assert.ok(screen.getByRole("option", { name: /Diego Rojas/ }));
  fireEvent.click(within(map as HTMLElement).getByRole("button", { name: /riesgo 78/ }));
  assert.ok(screen.getByRole("option", { name: /Camila Torres/ }));
  fireEvent.click(within(map as HTMLElement).getByRole("button", { name: /riesgo 76/ }));
  assert.ok(screen.getByRole("option", { name: /Fernanda Silva/ }));
});

test("information sources distinguish employer, IST, shared, and external records", () => {
  renderHome();
  openSection("Riesgo");

  const matrixHeading = screen.getByRole("heading", { name: "Fuentes de información" });
  const matrix = matrixHeading.closest("section");
  assert.ok(matrix);
  assert.ok(within(matrix).getByText(/IST actúa como organismo administrador del Seguro Social/));
  assert.equal(matrix.querySelectorAll(".source-entry").length, 14);

  fireEvent.click(within(matrix).getByRole("button", { name: "IST · 4" }));
  assert.equal(matrix.querySelectorAll(".source-entry").length, 4);
  assert.ok(within(matrix).getByText("Calificación de accidente o enfermedad laboral"));
  assert.equal(within(matrix).queryByText("Dotación, contratos y turnos"), null);

  fireEvent.click(within(matrix).getByRole("button", { name: "Mixta · 4" }));
  const surveillance = within(matrix).getByRole("button", { name: /Vigilancia de la salud ocupacional/ });
  fireEvent.click(surveillance);
  assert.equal(surveillance.getAttribute("aria-expanded"), "false");
  fireEvent.click(surveillance);
  assert.equal(surveillance.getAttribute("aria-expanded"), "true");
  assert.ok(within(matrix).getByText(/La ficha clínica y los diagnósticos permanecen en IST/));
});

test("vector configuration recalculates demand, validates, saves, and reopens", () => {
  renderHome();
  openSection("Vectores");

  const configurationButtons = screen.getAllByRole("button", { name: /Ver configuraci/ });
  assert.equal(configurationButtons.length, 3);
  fireEvent.click(screen.getByRole("button", { name: /Ver configuraci.*Full container/ }));

  const dialog = screen.getByRole("dialog", { name: "Full container" });
  const hands = within(dialog).getByLabelText(/mero de manos/) as HTMLInputElement;
  const people = within(dialog).getByLabelText(/Personas por mano/) as HTMLInputElement;
  const coverage = within(dialog).getByLabelText(/Cobertura disponible/) as HTMLInputElement;
  const save = within(dialog).getByRole("button", { name: /Guardar configuraci/ });

  fireEvent.change(hands, { target: { value: "0" } });
  assert.equal(save.hasAttribute("disabled"), true);
  fireEvent.change(hands, { target: { value: "2" } });
  fireEvent.change(people, { target: { value: "18" } });
  fireEvent.change(coverage, { target: { value: "92" } });
  fireEvent.change(within(dialog).getByLabelText("Criticidad"), { target: { value: "Alto" } });
  assert.ok(within(dialog).getByText("36 personas"));
  assert.equal(dialog.querySelectorAll(".crew-role-row").length, 4);
  assert.ok(within(dialog).getByText(/16 \/ 18 personas/));
  assert.equal(save.hasAttribute("disabled"), true);
  fireEvent.change(within(dialog).getByLabelText("Cantidad de Movilizador"), { target: { value: "10" } });
  assert.ok(within(dialog).getByText(/18 \/ 18 personas/));
  assert.equal(save.hasAttribute("disabled"), false);
  fireEvent.click(save);

  assert.equal(screen.queryByRole("dialog"), null);
  assert.ok(screen.getByRole("status").textContent?.includes("Full container"));
  const card = screen.getByRole("heading", { name: "Full container" }).closest("article");
  assert.ok(card);
  assert.ok(within(card).getByText("36 personas"));
  assert.ok(within(card).getByText("92%"));
  assert.ok(within(card).getByText("Alto"));

  fireEvent.click(within(card).getByRole("button", { name: /Ver configuraci/ }));
  assert.equal((screen.getByLabelText(/mero de manos/) as HTMLInputElement).value, "2");
  assert.equal((screen.getByLabelText(/Personas por mano/) as HTMLInputElement).value, "18");
  fireEvent.click(screen.getByRole("button", { name: /Cerrar configuraci/ }));

  openSection("Resumen");
  openSection("Vectores");
  const restoredCard = screen.getByRole("heading", { name: "Full container" }).closest("article");
  assert.ok(restoredCard);
  assert.ok(within(restoredCard).getByText("36 personas"));

  openSection("Planificador");
  fireEvent.change(screen.getByLabelText(/Vector de planificaci/), { target: { value: "full-container" } });
  assert.ok(screen.getByText("Demanda calculada").parentElement?.textContent?.includes("36 personas"));
  const roleDemand = screen.getByRole("heading", { name: /Full container.*2 manos/ }).closest("article");
  assert.ok(roleDemand);
  const moverRow = within(roleDemand).getByText("Movilizador").closest("div");
  assert.ok(moverRow);
  assert.match(moverRow.textContent ?? "", /10.*20.*18\/20/);
});

test("mobile CSS preserves readable text, touch targets, navigation, and horizontal data access", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(css, /@media\(max-width:560px\)/);
  assert.match(css, /\.sidebar\.mobile-open\{display:flex\}/);
  assert.match(css, /min-height:44px/);
  assert.match(css, /\.risk-heatmap,\.map-caption\{min-width:600px\}/);
  assert.match(css, /\.app-shell small\{font-size:11px/);
  assert.match(css, /\.app-shell button,\.app-shell input,\.app-shell select,\.app-shell textarea\{font-size:13px\}/);
});
