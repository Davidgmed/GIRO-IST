"use client";

import { useEffect, useState, type FormEvent } from "react";

type NavKey = "Resumen" | "Planificador" | "Riesgo" | "Dotación" | "Vectores" | "Formación";

const navItems: { label: NavKey; mark: string }[] = [
  { label: "Resumen", mark: "⌂" },
  { label: "Planificador", mark: "▦" },
  { label: "Riesgo", mark: "◈" },
  { label: "Dotación", mark: "◉" },
  { label: "Vectores", mark: "◇" },
  { label: "Formación", mark: "△" },
];

type ShiftDetail = {
  vector: string;
  area: string;
  hands: number;
  required: number;
  assigned: number;
  status: "Confirmada" | "Proyectada" | "Disponible";
  supervisor: string;
  note: string;
};

const operations: { day: string; date: string; shifts: ShiftDetail[] }[] = [
  { day: "LUN", date: "14", shifts: [
    { vector: "Nave eólica", area: "Muelle 1", hands: 2, required: 40, assigned: 40, status: "Confirmada", supervisor: "Andrea Leiva", note: "Descarga de componentes y traslado a zona de acopio." },
    { vector: "Full container", area: "Patio contenedores", hands: 1, required: 16, assigned: 16, status: "Confirmada", supervisor: "Felipe Soto", note: "Recepción y stacking de contenedores de importación." },
    { vector: "Turno disponible", area: "Sin área asignada", hands: 0, required: 0, assigned: 0, status: "Disponible", supervisor: "Por definir", note: "Franja disponible para incorporar una nueva operación." },
  ] },
  { day: "MAR", date: "15", shifts: [
    { vector: "Full container", area: "Patio contenedores", hands: 1, required: 16, assigned: 16, status: "Confirmada", supervisor: "Felipe Soto", note: "Despacho programado de contenedores de exportación." },
    { vector: "Nave eólica", area: "Muelle 1", hands: 1, required: 20, assigned: 19, status: "Proyectada", supervisor: "Andrea Leiva", note: "Pendiente confirmar un movilizador para cierre de cuadrilla." },
    { vector: "Carga general", area: "Muelle 2", hands: 1, required: 12, assigned: 12, status: "Confirmada", supervisor: "Jorge Muñoz", note: "Transferencia de carga fraccionada a almacén temporal." },
  ] },
  { day: "MIÉ", date: "16", shifts: [
    { vector: "Nave eólica", area: "Muelle 1", hands: 2, required: 40, assigned: 40, status: "Confirmada", supervisor: "Andrea Leiva", note: "Izaje de torres y preparación de componentes sobredimensionados." },
    { vector: "Full container", area: "Patio contenedores", hands: 1, required: 16, assigned: 15, status: "Proyectada", supervisor: "Felipe Soto", note: "Cobertura pendiente de un operador de grúa tierra." },
    { vector: "Full container", area: "Patio contenedores", hands: 1, required: 16, assigned: 16, status: "Confirmada", supervisor: "Carolina Pérez", note: "Operación nocturna con cuadrilla y equipos confirmados." },
  ] },
  { day: "JUE", date: "17", shifts: [
    { vector: "Carga general", area: "Muelle 2", hands: 1, required: 12, assigned: 11, status: "Proyectada", supervisor: "Jorge Muñoz", note: "Falta confirmar un orquillero habilitado." },
    { vector: "Nave eólica", area: "Muelle 1", hands: 2, required: 40, assigned: 38, status: "Proyectada", supervisor: "Andrea Leiva", note: "Dos posiciones de movilizador pendientes de asignación." },
    { vector: "Turno disponible", area: "Sin área asignada", hands: 0, required: 0, assigned: 0, status: "Disponible", supervisor: "Por definir", note: "Franja disponible para incorporar una nueva operación." },
  ] },
  { day: "VIE", date: "18", shifts: [
    { vector: "Full container", area: "Patio contenedores", hands: 1, required: 16, assigned: 16, status: "Confirmada", supervisor: "Carolina Pérez", note: "Recepción de nave y movimiento a bloques de importación." },
    { vector: "Nave eólica", area: "Muelle 1", hands: 1, required: 20, assigned: 20, status: "Confirmada", supervisor: "Andrea Leiva", note: "Consolidación de componentes en zona de preembarque." },
    { vector: "Carga general", area: "Almacén 3", hands: 1, required: 12, assigned: 10, status: "Proyectada", supervisor: "Jorge Muñoz", note: "Brecha de dos movilizadores en revisión." },
  ] },
  { day: "SÁB", date: "19", shifts: [
    { vector: "Nave eólica", area: "Muelle 1", hands: 2, required: 40, assigned: 37, status: "Proyectada", supervisor: "Andrea Leiva", note: "Se requiere completar tres posiciones antes del viernes." },
    { vector: "Turno disponible", area: "Sin área asignada", hands: 0, required: 0, assigned: 0, status: "Disponible", supervisor: "Por definir", note: "Franja disponible para incorporar una nueva operación." },
    { vector: "Full container", area: "Patio contenedores", hands: 1, required: 16, assigned: 14, status: "Proyectada", supervisor: "Carolina Pérez", note: "Cobertura nocturna pendiente de dos reemplazos." },
  ] },
  { day: "DOM", date: "20", shifts: [
    { vector: "Turno disponible", area: "Sin área asignada", hands: 0, required: 0, assigned: 0, status: "Disponible", supervisor: "Por definir", note: "Franja disponible para incorporar una nueva operación." },
    { vector: "Carga general", area: "Muelle 2", hands: 1, required: 12, assigned: 12, status: "Confirmada", supervisor: "Jorge Muñoz", note: "Carga fraccionada con dotación completa." },
    { vector: "Nave eólica", area: "Muelle 1", hands: 1, required: 20, assigned: 18, status: "Proyectada", supervisor: "Andrea Leiva", note: "Pendientes un movilizador y un señalero." },
  ] },
];

const workers = [
  ["AP", "Alejandro Pino", "Capataz", "Contratado", "R-CAP-01", "5 / 6", "Disponible"],
  ["CM", "Carolina Muñoz", "Operadora grúa", "Contratado", "R-GT-01", "6 / 6", "Asignada"],
  ["DR", "Diego Rojas", "Movilizador", "Eventual", "R-MOV-02", "4 / 7", "Disponible"],
  ["FS", "Fernanda Silva", "Orquillera", "Contratado", "R-ORQ-02", "5 / 6", "Disponible"],
  ["JM", "Javier Morales", "Movilizador", "Contratado", "R-MOV-01", "6 / 6", "Descanso"],
];

type LoadVector = {
  id: string;
  name: string;
  hands: number;
  peoplePerHand: number;
  coverage: number;
  risk: "Bajo" | "Medio" | "Alto" | "Crítico";
  area: string;
  roles: CrewRole[];
  active: boolean;
};

type CrewRole = { id: string; name: string; quantity: number; certification: string };

const initialVectors: LoadVector[] = [
  { id: "nave-eolica", name: "Nave eólica", hands: 2, peoplePerHand: 20, coverage: 95, risk: "Alto", area: "Muelle 1", active: true, roles: [
    { id: "ne-cap", name: "Capataz", quantity: 1, certification: "Supervisión portuaria" }, { id: "ne-mov", name: "Movilizador", quantity: 12, certification: "Licencia portuaria" }, { id: "ne-rig", name: "Rigger", quantity: 4, certification: "Rigger nivel 2" }, { id: "ne-sen", name: "Señalero", quantity: 2, certification: "Señalero certificado" }, { id: "ne-gru", name: "Operador de grúa", quantity: 1, certification: "Licencia clase D" },
  ] },
  { id: "full-container", name: "Full container", hands: 1, peoplePerHand: 16, coverage: 100, risk: "Medio", area: "Patio contenedores", active: true, roles: [
    { id: "fc-cap", name: "Capataz", quantity: 1, certification: "Supervisión portuaria" }, { id: "fc-mov", name: "Movilizador", quantity: 8, certification: "Licencia portuaria" }, { id: "fc-gru", name: "Operador de grúa", quantity: 4, certification: "Licencia clase D" }, { id: "fc-orq", name: "Orquillero", quantity: 3, certification: "Licencia clase D" },
  ] },
  { id: "carga-general", name: "Carga general", hands: 1, peoplePerHand: 12, coverage: 88, risk: "Medio", area: "Muelle 2", active: true, roles: [
    { id: "cg-cap", name: "Capataz", quantity: 1, certification: "Supervisión portuaria" }, { id: "cg-mov", name: "Movilizador", quantity: 7, certification: "Licencia portuaria" }, { id: "cg-orq", name: "Orquillero", quantity: 2, certification: "Licencia clase D" }, { id: "cg-sen", name: "Señalero", quantity: 2, certification: "Señalero certificado" },
  ] },
];
let sessionVectorCatalog = initialVectors;

function Metric({ label, value, hint, tone = "default" }: { label: string; value: string; hint: string; tone?: string }) {
  return (
    <article className={`metric metric-${tone}`}>
      <div className="metric-top"><span>{label}</span><i aria-hidden="true" /></div>
      <strong>{value}</strong>
      <small>{hint}</small>
    </article>
  );
}

function Overview({ onPlan }: { onPlan: () => void }) {
  const [weekOffset, setWeekOffset] = useState(0);
  const [filter, setFilter] = useState("Todos");
  const [selectedShift, setSelectedShift] = useState<(ShiftDetail & { day: string; date: string; shift: string; time: string }) | null>(null);
  const range = weekOffset === 0 ? "14 – 20 julio 2026" : weekOffset < 0 ? "07 – 13 julio 2026" : "21 – 27 julio 2026";
  const shiftLabels = ["A", "B", "C"];
  const shiftTimes = ["06:00–14:00", "14:00–22:00", "22:00–06:00"];

  return <>
    <section className="welcome-row">
      <div>
        <p className="eyebrow">CENTRO DE CONTROL OPERACIONAL</p>
        <h1>Buenos días, María.</h1>
        <p className="lede">La operación de esta semana está cubierta en un 94%. Hay 3 excepciones que requieren atención.</p>
      </div>
      <button className="primary-btn" onClick={onPlan}><span>＋</span> Nueva planificación</button>
    </section>

    <section className="metrics-grid" aria-label="Indicadores principales">
      <Metric label="Cobertura proyectada" value="94,2%" hint="↑ 2,4% vs. semana anterior" tone="positive" />
      <Metric label="Turnos asignados" value="186" hint="de 198 requeridos" />
      <Metric label="Brecha operacional" value="12" hint="8 movilizadores · 4 orquilleros" tone="warning" />
      <Metric label="Costo proyectado" value="$48,6M" hint="1,8% bajo presupuesto" />
    </section>

    <section className="workspace-grid">
      <article className="panel schedule-panel">
        <div className="panel-head">
          <div><p className="eyebrow">PLAN SEMANAL</p><h2>Demanda por turno</h2></div>
          <div className="week-nav">
            <button aria-label="Semana anterior" onClick={() => setWeekOffset(-1)}>‹</button>
            <span>{range}</span>
            <button aria-label="Semana siguiente" onClick={() => setWeekOffset(1)}>›</button>
          </div>
        </div>
        <div className="filter-row" role="group" aria-label="Filtrar vector">
          {["Todos", "Eólico", "Full container", "Carga general"].map((f) => <button key={f} onClick={() => setFilter(f)} className={filter === f ? "active" : ""}>{f}</button>)}
        </div>
        <div className="schedule" role="table" aria-label="Operaciones de la semana">
          <div className="shift-labels"><span>Turno</span><b>A</b><b>B</b><b>C</b></div>
          {operations.map((op, idx) => <div className={`day-column ${idx === 2 ? "today" : ""}`} key={op.day}>
            <div className="day-head"><span>{op.day}</span><strong>{op.date}</strong>{idx === 2 && <i>HOY</i>}</div>
            {op.shifts.map((shift, si) => {
              const visible = filter === "Todos" || shift.status === "Disponible" || shift.vector.includes(filter);
              if (!visible) return <button key={si} className="shift-card empty filtered-slot" disabled><span>Sin coincidencia</span><small>{shiftTimes[si]}</small></button>;
              const tone = shift.status === "Confirmada" ? "blue" : shift.status === "Proyectada" ? "ink" : "empty";
              return <button key={si} className={`shift-card ${tone}`} onClick={()=>setSelectedShift({...shift,day:op.day,date:op.date,shift:shiftLabels[si],time:shiftTimes[si]})} aria-label={`Ver detalle ${op.day} ${op.date}, turno ${shiftLabels[si]}, ${shift.vector}`}>
                <span>{shift.status === "Disponible" ? "Turno disponible" : `${shift.vector}${shift.hands > 1 ? ` · ${shift.hands} manos` : ""}`}</span><small>{shiftTimes[si]}</small>
              </button>;
            })}
          </div>)}
        </div>
        <div className="legend"><span><i className="dot blue-dot" />Operación confirmada</span><span><i className="dot ink-dot" />Operación proyectada</span><span><i className="dot ring-dot" />Turno disponible</span></div>
      </article>

      <aside className="panel next-shift">
        <div className="panel-head compact"><div><p className="eyebrow">PRÓXIMO TURNO</p><h2>Hoy · Turno B</h2></div><span className="status-pill">En preparación</span></div>
        <div className="time-display"><strong>14:00</strong><span>→</span><strong>22:00</strong></div>
        <div className="operation-name"><span className="op-symbol">NE</span><div><strong>Nave eólica</strong><small>Muelle 1 · 2 manos</small></div></div>
        <div className="coverage-block">
          <div><span>Cobertura de cuadrilla</span><strong>36 / 40</strong></div>
          <div className="progress"><i style={{ width: "90%" }} /></div>
          <small>Faltan 4 movilizadores</small>
        </div>
        <div className="crew-mini">
          <div><span>Capataz</span><b>4 / 4</b></div><div><span>Movilizador</span><b className="alert-text">16 / 20</b></div><div><span>Operador grúa</span><b>8 / 8</b></div><div><span>Orquillero</span><b>4 / 4</b></div>
        </div>
        <button className="dark-btn" onClick={onPlan}>Completar asignación <span>→</span></button>
      </aside>
    </section>

    <section className="lower-grid">
      <article className="panel distribution">
        <div className="panel-head compact"><div><p className="eyebrow">DOTACIÓN</p><h2>Distribución semanal</h2></div><button className="text-btn">Ver detalle →</button></div>
        <div className="bar-chart" aria-label="Distribución de dotación por día">
          {[72, 88, 94, 81, 90, 66, 52].map((h, i) => <div className="bar-item" key={i}><div className="bar-track"><i style={{ height: `${h}%` }}><em>{h === 94 ? "94%" : ""}</em></i></div><span>{["L", "M", "M", "J", "V", "S", "D"][i]}</span></div>)}
        </div>
      </article>
      <article className="panel exceptions">
        <div className="panel-head compact"><div><p className="eyebrow">ATENCIÓN REQUERIDA</p><h2>Excepciones activas</h2></div><span className="count-badge">3</span></div>
        <div className="exception-row"><span className="exception-icon amber">!</span><div><strong>Brecha de movilizadores</strong><small>Turno B · Nave eólica</small></div><b>4 personas</b></div>
        <div className="exception-row"><span className="exception-icon red">7</span><div><strong>Séptimo turno solicitado</strong><small>2 trabajadores · requiere aprobación</small></div><b>Revisar</b></div>
        <div className="exception-row"><span className="exception-icon slate">↻</span><div><strong>Salto de redondilla</strong><small>R-ORQ-02 · Turno C</small></div><b>Justificar</b></div>
      </article>
    </section>
    {selectedShift && <div className="modal-backdrop" role="presentation" onMouseDown={(event)=>event.currentTarget===event.target&&setSelectedShift(null)}>
      <section className="modal shift-detail-modal" role="dialog" aria-modal="true" aria-labelledby="shift-detail-title">
        <button className="modal-close" onClick={()=>setSelectedShift(null)} aria-label="Cerrar ventana de detalle">×</button>
        <p className="eyebrow">{selectedShift.day} {selectedShift.date} · TURNO {selectedShift.shift}</p>
        <div className="shift-detail-title"><div><h2 id="shift-detail-title">{selectedShift.vector}</h2><p>{selectedShift.time} · {selectedShift.area}</p></div><span className={`status-pill status-${selectedShift.status.toLowerCase()}`}>{selectedShift.status}</span></div>
        {selectedShift.status === "Disponible" ? <>
          <div className="available-shift-note"><span>＋</span><div><strong>Capacidad disponible</strong><p>{selectedShift.note}</p></div></div>
          <button className="dark-btn" onClick={()=>{setSelectedShift(null);onPlan()}}>Crear planificación <span>→</span></button>
        </> : <>
          <div className="shift-detail-grid">
            <div><span>Área</span><strong>{selectedShift.area}</strong></div>
            <div><span>Supervisor</span><strong>{selectedShift.supervisor}</strong></div>
            <div><span>Manos</span><strong>{selectedShift.hands}</strong></div>
            <div><span>Estado</span><strong>{selectedShift.status}</strong></div>
            <div><span>Dotación requerida</span><strong>{selectedShift.required} personas</strong></div>
            <div><span>Dotación asignada</span><strong>{selectedShift.assigned} personas</strong></div>
          </div>
          <div className="shift-coverage"><div><span>Cobertura del turno</span><strong>{Math.round(selectedShift.assigned / selectedShift.required * 100)}%</strong></div><div className="progress"><i style={{width:`${Math.round(selectedShift.assigned / selectedShift.required * 100)}%`}} /></div></div>
          <div className="modal-note"><span>i</span><p><strong>Detalle operacional</strong><br/>{selectedShift.note}</p></div>
          <button className="dark-btn" onClick={()=>setSelectedShift(null)}>Cerrar detalle <span>✓</span></button>
        </>}
      </section>
    </div>}
  </>;
}

function Planner({ onPlan }: { onPlan: () => void }) {
  const availableVectors = sessionVectorCatalog.filter((vector) => vector.active);
  const [selectedVectorId, setSelectedVectorId] = useState(availableVectors[0]?.id ?? "");
  const selectedVector = availableVectors.find((vector) => vector.id === selectedVectorId) ?? availableVectors[0];
  const [hands, setHands] = useState(selectedVector?.hands ?? 1);
  if (!selectedVector) return <section className="section-page"><div className="section-title"><div><p className="eyebrow">PLANIFICACIÓN OPERACIONAL</p><h1>Planificador semanal</h1><p>No existen vectores activos para planificar.</p></div></div></section>;
  const demand = hands * selectedVector.peoplePerHand;
  const covered = Math.round(demand * selectedVector.coverage / 100);

  return <section className="section-page"><div className="section-title"><div><p className="eyebrow">PLANIFICACIÓN OPERACIONAL</p><h1>Planificador semanal</h1><p>Construye y valida las cuadrillas antes de publicar el turno.</p></div><button className="primary-btn" onClick={onPlan}>＋ Nueva planificación</button></div><div className="planner-grid"><article className="panel demand-card"><span className="step">01</span><h2>Demanda</h2><p>Miércoles 16 · Turno B</p><div className="form-grid"><label>Vector<select aria-label="Vector de planificación" value={selectedVector.id} onChange={(event)=>{const next=sessionVectorCatalog.find((vector)=>vector.id===event.target.value);setSelectedVectorId(event.target.value);if(next)setHands(next.hands)}}>{availableVectors.map((vector)=><option key={vector.id} value={vector.id}>{vector.name}</option>)}</select></label><label>Manos<select aria-label="Manos planificadas" value={hands} onChange={(event)=>setHands(Number(event.target.value))}><option value={1}>1</option><option value={2}>2</option><option value={3}>3</option><option value={4}>4</option></select></label><label>Área<input value={selectedVector.area} readOnly /></label><label>Estado<select><option>Confirmado</option><option>Proyectado</option></select></label></div><div className="planner-demand-summary"><span>Demanda calculada</span><strong>{demand} personas</strong><small>{hands} {hands === 1 ? "mano" : "manos"} · {selectedVector.peoplePerHand} personas por mano</small></div></article><article className="panel rule-card"><span className="step">02</span><h2>Validación de reglas</h2>{["Descanso entre turnos", "Habilitaciones vigentes", "Máximo semanal", "Composición por cargo"].map((rule) => <div className="rule" key={rule}><span>✓</span><b>{rule}</b><small>Sin conflictos</small></div>)}</article></div><article className="panel role-demand-panel"><div className="panel-head"><div><p className="eyebrow">DEMANDA POR CARGO</p><h2>{selectedVector.name} · {hands} {hands === 1 ? "mano" : "manos"}</h2></div><span className="status-pill">{covered} de {demand} con cobertura</span></div><div className="role-demand-head"><span>Cargo</span><span>Habilitación requerida</span><span>Por mano</span><span>Total</span><span>Cobertura</span></div>{selectedVector.roles.map((role)=>{const total=role.quantity*hands;const roleCovered=Math.round(total*selectedVector.coverage/100);return <div className="role-demand-row" key={role.id}><strong>{role.name}</strong><span>{role.certification}</span><b>{role.quantity}</b><b>{total}</b><span className={roleCovered < total ? "coverage-gap" : "ok-label"}>{roleCovered}/{total}</span></div>})}</article></section>;
}

function Workforce() {
  const [search, setSearch] = useState("");
  const shown = workers.filter((w) => w[1].toLowerCase().includes(search.toLowerCase()) || w[2].toLowerCase().includes(search.toLowerCase()));
  return <section className="section-page"><div className="section-title"><div><p className="eyebrow">MAESTRO DE PERSONAS</p><h1>Dotación disponible</h1><p>248 trabajadores activos · 82% contratados</p></div><label className="search"><span>⌕</span><input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Buscar trabajador o función" /></label></div><article className="panel workforce-panel"><div className="table-head"><span>Trabajador</span><span>Función principal</span><span>Contrato</span><span>Redondilla</span><span>Turnos</span><span>Estado</span></div>{shown.map((w)=><div className="worker-row" key={w[1]}><div><span className="avatar">{w[0]}</span><strong>{w[1]}</strong></div><span>{w[2]}</span><span>{w[3]}</span><span>{w[4]}</span><b>{w[5]}</b><span className={`worker-status ${w[6].toLowerCase()}`}>{w[6]}</span></div>)}</article></section>;
}

type WeightKey = "vector" | "fatiga" | "experiencia" | "habilitacion" | "entorno";

const riskCrews = [
  { id: "NE-B-01", title: "Nave eólica · Mano 1", meta: "Hoy · Turno B · Muelle 1", area: "Muelle 1", people: 20, factors: [22, 18, 14, 12, 7] },
  { id: "CG-C-02", title: "Carga general · Mano 2", meta: "Hoy · Turno C · Muelle 2", area: "Muelle 2", people: 12, factors: [18, 12, 10, 8, 6] },
  { id: "FC-B-01", title: "Full container · Mano 1", meta: "Hoy · Turno B · Patio", area: "Patio", people: 16, factors: [12, 8, 10, 5, 4] },
];

const riskFactors: { key: WeightKey; label: string; description: string; defaultWeight: number }[] = [
  { key: "vector", label: "Criticidad del vector", description: "Izaje de componentes sobredimensionados", defaultWeight: 30 },
  { key: "fatiga", label: "Fatiga y carga semanal", description: "6 personas sobre 5 turnos acumulados", defaultWeight: 25 },
  { key: "experiencia", label: "Experiencia de cuadrilla", description: "35% con menos de 12 meses en la función", defaultWeight: 20 },
  { key: "habilitacion", label: "Habilitaciones", description: "2 certificaciones próximas a vencer", defaultWeight: 15 },
  { key: "entorno", label: "Entorno y horario", description: "Viento moderado · transición a turno nocturno", defaultWeight: 10 },
];

const recommendedControls: Record<WeightKey, { action: string; outcome: string; label: string; detail: string; reduction: number }> = {
  vector: { action: "Aplicar supervisión reforzada", outcome: "Reduce 11 puntos y mejora el control de la maniobra.", label: "Supervisión reforzada", detail: "Control dedicado para la maniobra y el vector de carga", reduction: 11 },
  fatiga: { action: "Simular reemplazo preventivo", outcome: "Propone una persona compatible con menor carga semanal.", label: "Pausa de recuperación", detail: "Ventana protegida para disminuir fatiga acumulada", reduction: 5 },
  experiencia: { action: "Asignar supervisor adicional", outcome: "Reduce 11 puntos y mejora el acompañamiento de la cuadrilla.", label: "Supervisor adicional", detail: "Mejora el acompañamiento de la cuadrilla a 1:10", reduction: 11 },
  habilitacion: { action: "Reemplazar por personal vigente", outcome: "Propone una persona con habilitación vigente para la función.", label: "Verificación de habilitaciones", detail: "Control previo de vigencias y competencias críticas", reduction: 8 },
  entorno: { action: "Aplicar pausa reforzada", outcome: "Reduce 5 puntos durante la ventana de mayor exposición.", label: "Ventana operativa protegida", detail: "Ajusta la ejecución a condiciones ambientales seguras", reduction: 5 },
};

type ReplacementCandidate = { id: string; name: string; profile: string; reduction: number; focus: "fatiga" | "habilitacion" | "experiencia" };

const replacementPools: Record<string, ReplacementCandidate[]> = {
  "NE-B-01": [
    { id: "paula-ne", name: "Paula Henríquez", profile: "Rigger eólico · 12 años de experiencia", reduction: 12, focus: "experiencia" },
    { id: "luis-ne", name: "Luis Araya", profile: "Señalero con habilitación vigente", reduction: 8, focus: "habilitacion" },
    { id: "camila-ne", name: "Camila Torres", profile: "Movilizadora · turno 3 de 6", reduction: 10, focus: "fatiga" },
  ],
  "CG-C-02": [
    { id: "marcela-cg", name: "Marcela Ríos", profile: "Orquillera con habilitación vigente", reduction: 9, focus: "habilitacion" },
    { id: "diego-cg", name: "Diego Rojas", profile: "Movilizador · 32 h de descanso", reduction: 10, focus: "fatiga" },
    { id: "sofia-cg", name: "Sofía Núñez", profile: "Capataz de carga general · 9 años", reduction: 7, focus: "experiencia" },
  ],
  "FC-B-01": [
    { id: "carolina-fc", name: "Carolina Muñoz", profile: "Operadora de grúa con vigencia completa", reduction: 8, focus: "habilitacion" },
    { id: "alejandro-fc", name: "Alejandro Pino", profile: "Capataz de patio · 11 años", reduction: 9, focus: "experiencia" },
    { id: "fernanda-fc", name: "Fernanda Silva", profile: "Orquillera · turno 2 de 6", reduction: 10, focus: "fatiga" },
  ],
};

function riskLevel(score: number) {
  if (score >= 75) return { label: "Crítico", tone: "critical" };
  if (score >= 55) return { label: "Alto", tone: "high" };
  if (score >= 35) return { label: "Moderado", tone: "moderate" };
  return { label: "Bajo", tone: "low" };
}

type SourceOwner = "Empleador" | "IST" | "Mixta" | "Externa";

type InformationSource = {
  id: string;
  name: string;
  owner: SourceOwner;
  producer: string;
  records: string;
  use: string;
  cadence: string;
  access: "Operacional" | "Restringido" | "Agregado";
};

const informationSources: InformationSource[] = [
  { id: "staffing", name: "Dotación, contratos y turnos", owner: "Empleador", producer: "RR.HH. y Operaciones", records: "Cargo, vínculo laboral, jornada, turnos consecutivos, descansos y disponibilidad.", use: "Proyectar fatiga, cobertura y compatibilidad de cuadrillas.", cadence: "Diaria", access: "Operacional" },
  { id: "risk-matrix", name: "Matriz de peligros y evaluación de riesgos", owner: "Empleador", producer: "Prevención de Riesgos", records: "Procesos, tareas, peligros, personas expuestas, controles y riesgo residual.", use: "Definir controles y alimentar la criticidad del vector.", cadence: "Anual y ante cambios", access: "Operacional" },
  { id: "incidents", name: "Incidentes, accidentes y sucesos peligrosos", owner: "Empleador", producer: "Jefatura, Comité Paritario y Prevención", records: "Lugar, fecha, relato, personas involucradas, causas y acciones correctivas.", use: "Detectar recurrencias y verificar medidas preventivas.", cadence: "Por evento", access: "Restringido" },
  { id: "controls", name: "Inspecciones y controles operacionales", owner: "Empleador", producer: "Supervisión y Prevención", records: "Checklists, permisos de trabajo, EPP, hallazgos, medidas y responsables.", use: "Confirmar controles efectivos antes y durante el turno.", cadence: "Por turno", access: "Operacional" },
  { id: "training-company", name: "Inducción y capacitación interna", owner: "Empleador", producer: "RR.HH. y Prevención", records: "Asistencia, contenidos, evaluaciones y vigencias internas.", use: "Comprobar competencias exigidas para la tarea.", cadence: "Según programa", access: "Operacional" },
  { id: "qualification", name: "Calificación de accidente o enfermedad laboral", owner: "IST", producer: "IST como organismo administrador", records: "Resolución de calificación y antecedentes administrativos del Seguro Ley 16.744.", use: "Distinguir contingencia laboral y gestionar prestaciones preventivas.", cadence: "Por denuncia", access: "Restringido" },
  { id: "health-care", name: "Atención y prestaciones médicas laborales", owner: "IST", producer: "Red asistencial IST", records: "Atenciones, tratamiento, rehabilitación, reposo y alta laboral.", use: "Gestionar la cobertura del Seguro Ley 16.744; no alimentar puntajes individuales con diagnósticos.", cadence: "Por caso", access: "Restringido" },
  { id: "prescriptions", name: "Prescripciones y asistencia técnica", owner: "IST", producer: "Especialistas de Prevención IST", records: "Informes técnicos, medidas prescritas, plazos y verificación de cumplimiento.", use: "Priorizar medidas obligatorias y apoyo preventivo especializado.", cadence: "Según evaluación", access: "Operacional" },
  { id: "training-ist", name: "Capacitaciones y certificaciones IST", owner: "IST", producer: "IST", records: "Curso, asistencia, aprobación, fecha y vigencia del certificado.", use: "Acreditar formación impartida por el organismo administrador.", cadence: "Por actividad", access: "Operacional" },
  { id: "surveillance", name: "Vigilancia de la salud ocupacional", owner: "Mixta", producer: "Empleador identifica exposición; IST evalúa", records: "Nómina expuesta, protocolo, fechas de exámenes y conclusión ocupacional pertinente.", use: "Controlar exposición y seguimiento. La ficha clínica y los diagnósticos permanecen en IST.", cadence: "Según protocolo", access: "Restringido" },
  { id: "accident-research", name: "Investigación de accidentes", owner: "Mixta", producer: "Empleador y Comité Paritario, con metodología o asistencia IST", records: "Causas inmediatas y básicas, medidas, responsables, plazos y seguimiento.", use: "Prevenir recurrencias y cerrar acciones correctivas.", cadence: "Por evento", access: "Restringido" },
  { id: "measurements", name: "Evaluaciones de higiene y ergonomía", owner: "Mixta", producer: "Empleador aporta puestos y procesos; IST mide o asesora", records: "Exposición a ruido, agentes, carga física y condiciones del entorno.", use: "Determinar controles y eventual ingreso a vigilancia.", cadence: "Según riesgo", access: "Agregado" },
  { id: "psychosocial", name: "Evaluación de riesgos psicosociales", owner: "Mixta", producer: "Empleador implementa; IST entrega asistencia técnica", records: "Resultados por unidades de análisis y plan de medidas, sin respuestas individuales.", use: "Gestionar factores organizacionales con resultados agregados.", cadence: "Según protocolo", access: "Agregado" },
  { id: "authority", name: "Fiscalización y normativa oficial", owner: "Externa", producer: "SUSESO, Dirección del Trabajo, SEREMI y autoridad sectorial", records: "Normas, resoluciones, fiscalizaciones, sanciones e instrucciones vigentes.", use: "Verificar cumplimiento y actualizar reglas del modelo.", cadence: "Ante publicación o visita", access: "Operacional" },
];

function RiskCenter() {
  const heatDays = ["Lun 14", "Mar 15", "Mié 16", "Jue 17", "Vie 18", "Sáb 19", "Dom 20"];
  const heatShifts = ["A", "B", "C"];
  const heat = [[31,44,62,38,54,29,22],[46,58,78,61,76,52,35],[52,66,82,57,63,48,41]];
  const heatCrewIds = [
    ["FC-B-01", "CG-C-02", "NE-B-01", "FC-B-01", "CG-C-02", "FC-B-01", "CG-C-02"],
    ["CG-C-02", "FC-B-01", "NE-B-01", "CG-C-02", "FC-B-01", "CG-C-02", "FC-B-01"],
    ["NE-B-01", "CG-C-02", "CG-C-02", "FC-B-01", "NE-B-01", "FC-B-01", "CG-C-02"],
  ];
  const [selectedId, setSelectedId] = useState("NE-B-01");
  const [selectedHeat, setSelectedHeat] = useState<string | null>("1-2");
  const [replacement, setReplacement] = useState("none");
  const [activeControls, setActiveControls] = useState<Record<string, boolean>>({});
  const [settings, setSettings] = useState(false);
  const [alertFilter, setAlertFilter] = useState("Todas");
  const [alertStates, setAlertStates] = useState<Record<string, string>>({});
  const [decision, setDecision] = useState("Medidas aplicadas");
  const [justification, setJustification] = useState("");
  const [savedDecision, setSavedDecision] = useState(false);
  const [sourceFilter, setSourceFilter] = useState<"Todas" | SourceOwner>("Todas");
  const [expandedSource, setExpandedSource] = useState<string | null>("surveillance");
  const [weights, setWeights] = useState<Record<WeightKey, number>>({ vector: 30, fatiga: 25, experiencia: 20, habilitacion: 15, entorno: 10 });
  const crew = riskCrews.find((item) => item.id === selectedId) ?? riskCrews[0];
  const heatCoordinates = selectedHeat?.split("-").map(Number);
  const heatContext = heatCoordinates && heat[heatCoordinates[0]]?.[heatCoordinates[1]] !== undefined ? {
    day: heatDays[heatCoordinates[1]],
    shift: heatShifts[heatCoordinates[0]],
    score: heat[heatCoordinates[0]][heatCoordinates[1]],
  } : null;
  const priorityCrews = heat.flatMap((row, rowIndex) => row.map((score, columnIndex) => ({
    cellId: `${rowIndex}-${columnIndex}`,
    score,
    day: heatDays[columnIndex],
    shift: heatShifts[rowIndex],
    crew: riskCrews.find((item) => item.id === heatCrewIds[rowIndex][columnIndex]) ?? riskCrews[0],
  }))).sort((left, right) => right.score - left.score).slice(0, 3);
  const rawContributions = riskFactors.map((factor, index) => Math.round(crew.factors[index] * weights[factor.key] / factor.defaultWeight));
  const rawContributionTotal = rawContributions.reduce((sum, value) => sum + value, 0);
  const targetContribution = heatContext ? Math.max(0, heatContext.score - 5) : rawContributionTotal;
  const proportionalContributions = heatContext && rawContributionTotal > 0
    ? rawContributions.map((value) => Math.round(value / rawContributionTotal * targetContribution))
    : rawContributions;
  const roundingDifference = targetContribution - proportionalContributions.reduce((sum, value) => sum + value, 0);
  const contributions = proportionalContributions.map((value, index) => index === proportionalContributions.length - 1 ? value + roundingDifference : value);
  const baseline = heatContext?.score ?? 5 + contributions.reduce((sum, value) => sum + value, 0);
  const factorAnalysis = riskFactors.map((factor, index) => ({ factor, contribution: contributions[index] })).sort((left, right) => right.contribution - left.contribution);
  const scenarioActions = factorAnalysis.slice(0, 3).map(({ factor, contribution }) => ({ key: factor.key, contribution, ...recommendedControls[factor.key] }));
  const replacementCandidates = replacementPools[crew.id] ?? [];
  const selectedReplacement = replacementCandidates.find((candidate) => candidate.id === replacement);
  const replacementReduction = selectedReplacement?.reduction ?? 0;
  const controlReduction = scenarioActions.reduce((sum, action) => sum + (activeControls[action.key] ? action.reduction : 0), 0);
  const score = Math.max(12, baseline - replacementReduction - controlReduction);
  const level = riskLevel(score);
  const delta = baseline - score;
  const totalWeight = Object.values(weights).reduce((sum, value) => sum + value, 0);
  const alertContext = heatContext ? `${heatContext.day} · Turno ${heatContext.shift}` : crew.meta;
  const alerts = factorAnalysis.slice(0, 3).map((item, index) => ({
    id: item.factor.key,
    severity: baseline >= 75 && index === 0 ? "Crítica" : "Preventiva",
    title: `${item.factor.label}: +${item.contribution} puntos`,
    detail: `${alertContext}. ${item.factor.description}. Explica ${baseline > 0 ? Math.round(item.contribution / baseline * 100) : 0}% de la exposición ${baseline} ${riskLevel(baseline).label.toLowerCase()}. ${recommendedControls[item.factor.key].outcome}`,
    action: recommendedControls[item.factor.key].action,
  }));
  const visibleAlerts = alerts.filter((alert) => alertFilter === "Todas" || alert.severity === alertFilter);
  const visibleSources = informationSources.filter((source) => sourceFilter === "Todas" || source.owner === sourceFilter);
  const sourceCounts = informationSources.reduce<Record<SourceOwner, number>>((counts, source) => ({ ...counts, [source.owner]: counts[source.owner] + 1 }), { Empleador: 0, IST: 0, Mixta: 0, Externa: 0 });

  const applyAlertAction = (id: string) => {
    setSavedDecision(false);
    if (id === "fatiga" || id === "habilitacion") {
      const candidate = replacementCandidates.find((item) => item.focus === id);
      if (candidate) setReplacement(candidate.id);
    } else {
      setActiveControls((current) => ({ ...current, [id]: true }));
    }
    setAlertStates((current) => ({ ...current, [id]: "Medida aplicada" }));
  };

  const pickHeatCrew = (value: number, cellId: string) => {
    setSelectedHeat(cellId);
    setReplacement("none");
    setActiveControls({});
    setSavedDecision(false);
    setAlertStates({});
    setAlertFilter("Todas");
    const [rowIndex, columnIndex] = cellId.split("-").map(Number);
    setSelectedId(heatCrewIds[rowIndex]?.[columnIndex] ?? (value >= 70 ? "NE-B-01" : value >= 55 ? "CG-C-02" : "FC-B-01"));
  };

  return <section className="section-page risk-page">
    <div className="section-title">
      <div><p className="eyebrow">GESTIÓN PREVENTIVA</p><h1>Centro de riesgo operacional</h1><p>Recibe una cuadrilla planificada, genera avisos y permite gestionar su riesgo mediante cambios y controles.</p></div>
      <div className="risk-title-actions"><span className="demo-tag">Modelo demostrativo</span><button className="outline-action" onClick={() => setSettings(true)}>Ajustar modelo</button></div>
    </div>

    <section className="risk-kpis" aria-label="Indicadores de riesgo">
      <article className="risk-kpi featured"><div><span>Riesgo operacional semanal</span><strong>58</strong><small>Alto · tendencia estable</small></div><div className="score-ring score-high"><b>58</b><i>/100</i></div></article>
      <article className="risk-kpi"><span>Cuadrillas en alerta</span><strong>2</strong><small>de 24 cuadrillas proyectadas</small></article>
      <article className="risk-kpi"><span>Alertas preventivas</span><strong>7</strong><small>3 requieren acción hoy</small></article>
      <article className="risk-kpi"><span>Controles activos</span><strong>12</strong><small>4 supervisiones reforzadas</small></article>
    </section>

    <section className="panel source-matrix-panel" aria-labelledby="source-matrix-title">
      <div className="source-matrix-head">
        <div><p className="eyebrow">TRAZABILIDAD DEL DATO</p><h2 id="source-matrix-title">Fuentes de información</h2><p>Identifica quién genera cada antecedente antes de incorporarlo al análisis. IST actúa como organismo administrador del Seguro Social de la Ley 16.744, no como aseguradora de salud común.</p></div>
        <div className="source-summary" aria-label="Resumen por procedencia">
          {(["Empleador", "IST", "Mixta", "Externa"] as SourceOwner[]).map((owner)=><div key={owner}><span className={`source-dot source-${owner.toLowerCase()}`} /> <b>{sourceCounts[owner]}</b><small>{owner}</small></div>)}
        </div>
      </div>
      <div className="filter-row source-filter" role="group" aria-label="Filtrar fuentes por procedencia">
        {(["Todas", "Empleador", "IST", "Mixta", "Externa"] as const).map((owner)=><button key={owner} className={sourceFilter === owner ? "active" : ""} aria-pressed={sourceFilter === owner} onClick={()=>setSourceFilter(owner)}>{owner}{owner !== "Todas" ? ` · ${sourceCounts[owner]}` : ` · ${informationSources.length}`}</button>)}
      </div>
      <div className="source-table" role="table" aria-label="Matriz de fuentes de información">
        <div className="source-table-head" role="row"><span role="columnheader">Fuente</span><span role="columnheader">Procedencia</span><span role="columnheader">Qué aporta</span><span role="columnheader">Acceso</span><span aria-hidden="true" /></div>
        {visibleSources.map((source)=>{ const expanded = expandedSource === source.id; return <div className={`source-entry ${expanded ? "expanded" : ""}`} key={source.id}>
          <button className="source-row" aria-expanded={expanded} aria-controls={`source-detail-${source.id}`} onClick={()=>setExpandedSource(expanded ? null : source.id)}>
            <span role="cell"><strong>{source.name}</strong><small>{source.producer}</small></span>
            <span role="cell"><i className={`source-owner source-${source.owner.toLowerCase()}`}>{source.owner}</i></span>
            <span role="cell">{source.records}</span>
            <span role="cell"><i className={`access-pill access-${source.access.toLowerCase()}`}>{source.access}</i></span>
            <span aria-hidden="true">{expanded ? "−" : "+"}</span>
          </button>
          {expanded && <div className="source-detail" id={`source-detail-${source.id}`}><div><span>Uso preventivo</span><strong>{source.use}</strong></div><div><span>Actualización</span><strong>{source.cadence}</strong></div><div><span>Criterio de resguardo</span><strong>{source.access === "Restringido" ? "Acceso por rol y sólo antecedentes necesarios para la gestión." : source.access === "Agregado" ? "Sin respuestas, diagnósticos ni resultados individuales." : "Visible para los roles operacionales autorizados."}</strong></div></div>}
        </div>})}
      </div>
      <div className="source-guidance">
        <div><span>01</span><p><strong>El empleador conserva la responsabilidad preventiva.</strong> Debe registrar su gestión, mantener los antecedentes y ejecutar las medidas, aunque IST entregue asistencia técnica.</p></div>
        <div><span>02</span><p><strong>IST aporta cobertura y conocimiento especializado.</strong> Califica contingencias laborales, entrega prestaciones, vigilancia, asesoría y prescripciones dentro de la Ley 16.744.</p></div>
        <div><span>03</span><p><strong>Salud ocupacional requiere minimización.</strong> GIRO utiliza estado, vigencia o conclusiones laborales necesarias; nunca la ficha clínica ni diagnósticos como variable de selección.</p></div>
      </div>
      <p className="source-legal-note">Marco de referencia: Ley 16.744 y Decreto Supremo N.º 44, vigente desde el 1 de febrero de 2025. La configuración definitiva debe validarse con Prevención de Riesgos, RR.HH., protección de datos e IST.</p>
    </section>

    <section className="risk-main-grid">
      <article className="panel risk-map-panel">
        <div className="panel-head compact"><div><p className="eyebrow">MAPA SEMANAL</p><h2>Exposición estimada por turno</h2></div><div className="risk-scale"><span>Bajo</span><i /><i /><i /><i /><span>Crítico</span></div></div>
        <div className="risk-heatmap">
          <div className="heat-corner">Turno</div>{heatDays.map((day)=><div className="heat-day" key={day}>{day}</div>)}
          {heat.map((row, rowIndex) => <div className="heat-row" key={rowIndex}><b>{heatShifts[rowIndex]}</b>{row.map((value, index) => { const tone = riskLevel(value).tone; const cellId = `${rowIndex}-${index}`; return <button key={index} className={`heat-cell heat-${tone} ${selectedHeat === cellId ? "selected" : ""}`} onClick={() => pickHeatCrew(value, cellId)} aria-pressed={selectedHeat === cellId} aria-label={`${heatDays[index]}, turno ${heatShifts[rowIndex]}, riesgo ${value} ${riskLevel(value).label}`}><strong>{value}</strong><small>{riskLevel(value).label}</small></button>})}</div>)}
        </div>
        <div className="map-caption"><span>Los puntajes combinan vector, fatiga, experiencia, habilitaciones y entorno.</span><button onClick={() => setSettings(true)}>Ver metodología →</button></div>
      </article>

      <aside className="panel crews-panel">
        <div className="panel-head compact"><div><p className="eyebrow">CUADRILLAS PRIORITARIAS</p><h2>Revisión requerida</h2><span className="subline">Mayor riesgo · próximos 7 días</span></div><span className="count-badge">{priorityCrews.length}</span></div>
        <div className="crew-risk-list">{priorityCrews.map((item) => { const itemLevel = riskLevel(item.score); return <button key={item.cellId} onClick={() => pickHeatCrew(item.score, item.cellId)} className={selectedHeat === item.cellId ? "active" : ""} aria-label={`Seleccionar ${item.crew.title}, ${item.day}, turno ${item.shift}, riesgo ${item.score} ${itemLevel.label}`}><span className={`risk-orb ${itemLevel.tone}`}>{item.score}</span><div><strong>{item.crew.title}</strong><small>{item.day} · Turno {item.shift} · {item.crew.area}</small></div><i>{itemLevel.label}</i></button>})}</div>
      </aside>
    </section>

    <section className="risk-detail-grid">
      <article className="panel explain-panel">
        <div className="panel-head compact"><div><p className="eyebrow">RIESGO EXPLICABLE</p><h2>{crew.title}</h2><span className="subline">{heatContext ? `${heatContext.day} · Turno ${heatContext.shift} · Puntaje seleccionado ${heatContext.score}` : crew.meta} · {crew.people} personas</span></div><div className={`detail-score ${level.tone}`} aria-label={`Riesgo explicable ${score} ${level.label}`}><strong>{score}</strong><span>{level.label}</span></div></div>
        <div className="factor-list">{riskFactors.map((factor, index) => <div className="factor-row" key={factor.key}><div className={`factor-icon factor-${index}`}>{index + 1}</div><div className="factor-copy"><strong>{factor.label}</strong><small>{factor.description}</small><div className="factor-track"><i style={{width:`${Math.min(100, contributions[index] * 4)}%`}} /></div></div><b>+{contributions[index]}</b></div>)}</div>
        <div className="explain-note"><span>i</span><p><strong>Cómo leer este resultado</strong> El puntaje genera avisos para orientar la gestión. No bloquea la operación ni reemplaza la evaluación profesional.</p></div>
      </article>

      <article className="panel simulator-panel" aria-label={`Simulador ${alertContext}`}>
        <div className="panel-head compact"><div><p className="eyebrow">SIMULADOR</p><h2>Reducir exposición</h2><span className="subline">{alertContext} · {crew.title} · riesgo inicial {baseline}</span></div>{delta > 0 && <span className="improvement">−{delta} puntos</span>}</div>
        <label className="sim-field">Reemplazo sugerido<select aria-label={`Reemplazo para ${alertContext}`} value={replacement} onChange={(e)=>{setReplacement(e.target.value);setSavedDecision(false)}}><option value="none">Sin reemplazo</option>{replacementCandidates.map((candidate)=><option key={candidate.id} value={candidate.id}>{candidate.name} · {candidate.profile} · −{candidate.reduction}</option>)}</select></label>
        <small className="sim-context-note">Candidatos compatibles con {crew.title}, su función crítica y la disponibilidad del turno seleccionado.</small>
        <div className="control-list">{scenarioActions.map((action)=>{ const active = Boolean(activeControls[action.key]); return <button key={action.key} className={active ? "active" : ""} aria-pressed={active} onClick={()=>{setActiveControls((current)=>({...current,[action.key]:!current[action.key]}));setSavedDecision(false)}}><span>{active ? "✓" : "+"}</span><div><strong>{action.label}</strong><small>{action.detail} · factor +{action.contribution}</small></div><b>−{action.reduction}</b></button>})}</div>
        <div className="risk-comparison"><div><span>Inicial</span><strong>{baseline}</strong><i className={riskLevel(baseline).tone} /></div><span>→</span><div><span>Residual</span><strong>{score}</strong><i className={level.tone} /></div><span>→</span><div className={savedDecision ? "accepted" : "pending"}><span>Aceptado</span><strong>{savedDecision ? score : "—"}</strong><i className={savedDecision ? level.tone : ""} /></div></div>
        <button className="dark-btn" onClick={()=>document.getElementById("risk-decision")?.scrollIntoView({behavior:"smooth"})}>Gestionar este escenario <span>→</span></button>
      </article>
    </section>

    <section className="panel risk-alerts-panel" aria-live="polite">
      <div className="panel-head compact"><div><p className="eyebrow">ACCIONES RECOMENDADAS</p><h2>Alertas explicables</h2><span className="subline">{alertContext} · exposición {baseline} {riskLevel(baseline).label}</span></div><div className="filter-row risk-filter">{["Todas","Crítica","Preventiva"].map((item)=><button key={item} className={alertFilter === item ? "active" : ""} onClick={()=>setAlertFilter(item)}>{item}</button>)}</div></div>
      <div className="risk-alert-list">{visibleAlerts.map((alert)=>{ const alertState = alertStates[alert.id] ?? "Pendiente"; return <div className={`risk-alert ${alertState !== "Pendiente" ? "managed" : ""}`} key={alert.id}><span className={`severity ${alert.severity === "Crítica" ? "critical" : "preventive"}`}>{alert.severity === "Crítica" ? "!" : "◌"}</span><div><strong>{alert.title}</strong><small>{alert.detail}</small></div><select aria-label={`Estado de ${alert.title}`} value={alertState} onChange={(e)=>setAlertStates({...alertStates,[alert.id]:e.target.value})}><option>Pendiente</option><option>Medida propuesta</option><option>Medida aplicada</option><option>Riesgo aceptado</option><option>Derivada a Prevención</option></select><button onClick={()=>applyAlertAction(alert.id)}>{alert.action} →</button></div>})}</div>
    </section>

    <section className="panel risk-decision-panel" id="risk-decision">
      <div className="decision-summary"><p className="eyebrow">CIERRE DE GESTIÓN</p><h2>Registrar decisión preventiva</h2><p>La operación puede continuar con el nivel residual calculado. Registra la medida, aceptación o derivación para mantener trazabilidad.</p><div className="decision-score-flow"><div><span>Riesgo inicial</span><strong>{baseline}</strong><small>{riskLevel(baseline).label}</small></div><b>−{delta}</b><div><span>Riesgo residual</span><strong>{score}</strong><small>{level.label}</small></div></div></div>
      <div className="decision-form"><label>Resultado de la gestión<select value={decision} onChange={(e)=>{setDecision(e.target.value);setSavedDecision(false)}}><option>Medidas aplicadas</option><option>Riesgo aceptado</option><option>Derivado a Prevención</option><option>Revisión adicional</option></select></label><label>Observación<textarea value={justification} onChange={(e)=>{setJustification(e.target.value);setSavedDecision(false)}} placeholder="Ej.: Se incorpora supervisor adicional y pausa a mitad del turno." /></label><button className="dark-btn" onClick={()=>setSavedDecision(true)}>{savedDecision ? "Gestión registrada" : "Registrar gestión"}<span>{savedDecision ? "✓" : "→"}</span></button>{savedDecision && <div className="decision-confirmed"><span>✓</span><p><strong>{decision}</strong><br/>Responsable: María Soto · Hoy, 09:18{justification && <> · {justification}</>}</p></div>}</div>
    </section>

    {settings && <div className="modal-backdrop" onMouseDown={(e)=>e.currentTarget===e.target&&setSettings(false)}><section className="modal risk-settings" role="dialog" aria-modal="true" aria-labelledby="risk-settings-title"><button className="modal-close" onClick={()=>setSettings(false)} aria-label="Cerrar">×</button><p className="eyebrow">CONFIGURACIÓN DEMOSTRATIVA</p><h2 id="risk-settings-title">Ponderadores del modelo</h2><p>Ajusta el peso relativo de cada dimensión. Los puntajes de la maqueta se recalculan inmediatamente.</p><div className="weight-list">{riskFactors.map((factor)=><label key={factor.key}><div><span>{factor.label}</span><b>{weights[factor.key]}%</b></div><input type="range" min="5" max="45" value={weights[factor.key]} onChange={(e)=>setWeights({...weights,[factor.key]:Number(e.target.value)})} /></label>)}</div><div className={`weight-total ${totalWeight === 100 ? "valid" : ""}`}><span>Suma de ponderadores</span><strong>{totalWeight}%</strong></div><button className="dark-btn" onClick={()=>setSettings(false)}>Guardar configuración <span>✓</span></button></section></div>}
  </section>;
}

function Vectors() {
  const [catalog, setCatalog] = useState<LoadVector[]>(sessionVectorCatalog);
  const [draft, setDraft] = useState<LoadVector | null>(null);
  const [savedVector, setSavedVector] = useState("");
  const configuredPeople = draft?.roles.reduce((sum, role) => sum + role.quantity, 0) ?? 0;
  const validRoles = Boolean(draft?.roles.length) && Boolean(draft?.roles.every((role) => role.name.trim() && role.certification.trim() && role.quantity >= 1));
  const validDraft = Boolean(draft?.name.trim()) && Boolean(draft && draft.hands >= 1 && draft.hands <= 4 && draft.peoplePerHand >= 1 && draft.peoplePerHand <= 50 && draft.coverage >= 0 && draft.coverage <= 100 && validRoles && configuredPeople === draft.peoplePerHand);

  useEffect(() => {
    if (!draft) return;
    const closeOnEscape = (event: KeyboardEvent) => event.key === "Escape" && setDraft(null);
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [draft]);

  const saveConfiguration = (event: FormEvent) => {
    event.preventDefault();
    if (!draft || !validDraft) return;
    const updatedCatalog = catalog.map((vector) => vector.id === draft.id ? draft : vector);
    sessionVectorCatalog = updatedCatalog;
    setCatalog(updatedCatalog);
    setSavedVector(draft.name);
    setDraft(null);
  };

  return <section className="section-page">
    <div className="section-title"><div><p className="eyebrow">CATÁLOGO OPERACIONAL</p><h1>Vectores de carga</h1><p>Configuración de demanda, cuadrillas tipo y criticidad operacional.</p></div><button className="primary-btn">＋ Nuevo vector</button></div>
    {savedVector && <div className="catalog-saved" role="status"><span>✓</span><p><strong>Configuración actualizada</strong><br/>{savedVector} ya utiliza los nuevos parámetros operacionales.</p><button onClick={()=>setSavedVector("")} aria-label="Cerrar confirmación">×</button></div>}
    <div className="vector-grid">{catalog.map((vector,index)=>{ const demand = vector.hands * vector.peoplePerHand; return <article className={`panel vector-card ${vector.active ? "" : "inactive"}`} key={vector.id}><div className="vector-top"><span>{String(index+1).padStart(2,"0")}</span><div><i className={vector.active ? "vector-state active" : "vector-state"}>{vector.active ? "Activo" : "Inactivo"}</i><b className={`risk risk-${vector.risk.toLowerCase()}`}>{vector.risk}</b></div></div><h2>{vector.name}</h2><p>{vector.hands} {vector.hands === 1 ? "mano" : "manos"} · {vector.peoplePerHand} personas por mano · {vector.area}</p><div className="vector-stat"><span>Demanda base</span><b>{demand} personas</b></div><div className="vector-stat"><span>Cargos configurados</span><b>{vector.roles.length}</b></div><div className="vector-stat"><span>Cobertura disponible</span><b>{vector.coverage}%</b></div><div className="progress"><i style={{width:`${vector.coverage}%`}} /></div><button className="outline-btn" onClick={()=>{setDraft({...vector,roles:vector.roles.map((role)=>({...role}))});setSavedVector("")}} aria-label={`Ver configuración de ${vector.name}`}>Ver configuración →</button></article>})}</div>
    {draft && <div className="modal-backdrop" role="presentation" onMouseDown={(event)=>event.currentTarget===event.target&&setDraft(null)}><section className="modal vector-settings" role="dialog" aria-modal="true" aria-labelledby="vector-settings-title"><button className="modal-close" onClick={()=>setDraft(null)} aria-label="Cerrar configuración">×</button><p className="eyebrow">CONFIGURACIÓN DEL VECTOR</p><h2 id="vector-settings-title">{draft.name}</h2><p>Define la demanda base, la cuadrilla tipo y la criticidad utilizada por la planificación y el riesgo operacional.</p><form onSubmit={saveConfiguration}><div className="modal-fields vector-fields"><label>Nombre del vector<input value={draft.name} onChange={(event)=>setDraft({...draft,name:event.target.value})} required /></label><label>Estado<select value={draft.active ? "Activo" : "Inactivo"} onChange={(event)=>setDraft({...draft,active:event.target.value === "Activo"})}><option>Activo</option><option>Inactivo</option></select></label><label>Área operacional<select value={draft.area} onChange={(event)=>setDraft({...draft,area:event.target.value})}><option>Muelle 1</option><option>Muelle 2</option><option>Patio contenedores</option><option>Almacén 3</option></select></label><label>Criticidad<select value={draft.risk} onChange={(event)=>setDraft({...draft,risk:event.target.value as LoadVector["risk"]})}><option>Bajo</option><option>Medio</option><option>Alto</option><option>Crítico</option></select></label><label>Número de manos<input type="number" min="1" max="4" value={draft.hands} onChange={(event)=>setDraft({...draft,hands:Number(event.target.value)})} required /></label><label>Personas por mano<input type="number" min="1" max="50" value={draft.peoplePerHand} onChange={(event)=>setDraft({...draft,peoplePerHand:Number(event.target.value)})} required /></label><label>Cobertura disponible (%)<input type="number" min="0" max="100" value={draft.coverage} onChange={(event)=>setDraft({...draft,coverage:Number(event.target.value)})} required /></label></div><section className="crew-role-editor" aria-labelledby="crew-role-title"><div className="crew-role-title"><div><span className="eyebrow">CUADRILLA TIPO · POR MANO</span><h3 id="crew-role-title">Composición por cargo</h3></div><button type="button" onClick={()=>setDraft({...draft,roles:[...draft.roles,{id:`role-${Date.now()}`,name:"",quantity:1,certification:""}]})}>＋ Agregar cargo</button></div><div className="crew-role-head"><span>Cargo</span><span>Cantidad</span><span>Habilitación requerida</span><span /></div>{draft.roles.map((role,index)=><div className="crew-role-row" key={role.id}><label><span>Cargo {index+1}</span><input aria-label={`Cargo ${index+1}`} value={role.name} onChange={(event)=>setDraft({...draft,roles:draft.roles.map((item)=>item.id===role.id?{...item,name:event.target.value}:item)})} /></label><label><span>Cantidad</span><input aria-label={`Cantidad de ${role.name || `cargo ${index+1}`}`} type="number" min="1" max="50" value={role.quantity} onChange={(event)=>setDraft({...draft,roles:draft.roles.map((item)=>item.id===role.id?{...item,quantity:Number(event.target.value)}:item)})} /></label><label><span>Habilitación</span><input aria-label={`Habilitación de ${role.name || `cargo ${index+1}`}`} value={role.certification} onChange={(event)=>setDraft({...draft,roles:draft.roles.map((item)=>item.id===role.id?{...item,certification:event.target.value}:item)})} /></label><button type="button" onClick={()=>setDraft({...draft,roles:draft.roles.filter((item)=>item.id!==role.id)})} aria-label={`Eliminar ${role.name || `cargo ${index+1}`}`} disabled={draft.roles.length===1}>×</button></div>)}<div className={`crew-role-total ${configuredPeople===draft.peoplePerHand?"valid":"invalid"}`} role="status"><span>Total configurado por mano</span><strong>{configuredPeople} / {draft.peoplePerHand} personas</strong><small>{configuredPeople===draft.peoplePerHand?"La composición coincide con la demanda por mano.":`Ajusta ${Math.abs(draft.peoplePerHand-configuredPeople)} ${Math.abs(draft.peoplePerHand-configuredPeople)===1?"persona":"personas"} para poder guardar.`}</small></div></section><div className="vector-demand-preview"><span>Demanda base calculada</span><strong>{Math.max(0,draft.hands * draft.peoplePerHand)} personas</strong><small>{draft.hands} {draft.hands === 1 ? "mano" : "manos"} × {draft.peoplePerHand} personas · {draft.roles.length} cargos estructurados</small></div><div className="modal-actions"><button type="button" className="outline-btn" onClick={()=>setDraft(null)}>Cancelar</button><button type="submit" className="dark-btn" disabled={!validDraft}>Guardar configuración <span>✓</span></button></div></form></section></div>}
  </section>;
}

function Training() {
  return <section className="section-page"><div className="section-title"><div><p className="eyebrow">PROYECCIÓN DE CAPACIDADES</p><h1>Brechas y formación</h1><p>Prioridades de habilitación para los próximos 90 días.</p></div><button className="primary-btn">Exportar plan</button></div><div className="training-hero panel"><div><span className="large-number">18</span><p>personas requieren habilitación para cubrir la demanda proyectada de octubre.</p></div><div className="training-ring"><strong>76%</strong><span>capacidad futura</span></div></div><div className="training-list">{[["Operador grúa tierra",8,12,"Crítica"],["Orquillero",6,9,"Alta"],["Movilizador",4,18,"Media"]].map((x)=><article className="panel training-row" key={x[0]}><div><strong>{x[0]}</strong><small>Brecha proyectada · Octubre 2026</small></div><span><b>{x[1]}</b> personas</span><span><b>{x[2]}</b> candidatos</span><i>{x[3]}</i><button>Revisar candidatos →</button></article>)}</div></section>;
}

export default function Home() {
  const [active, setActive] = useState<NavKey>("Resumen");
  const [modal, setModal] = useState(false);
  const [planned, setPlanned] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileNavOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [mobileNavOpen]);

  const generate = () => { setPlanned(false); setModal(true); };
  const confirm = () => { setPlanned(true); setTimeout(() => setModal(false), 1300); };

  return <main className="app-shell">
    <aside id="primary-navigation" className={`sidebar ${mobileNavOpen ? "mobile-open" : ""}`}>
      <div className="brand"><span className="brand-mark"><i /><i /><i /></span><div><strong>GIRO</strong><small>Gestión integrada de riesgo operacional</small></div></div>
      <button className="mobile-menu-close" onClick={()=>setMobileNavOpen(false)} aria-label="Cerrar menú">×</button>
      <nav aria-label="Navegación principal">{navItems.map((item)=><button key={item.label} className={active === item.label ? "active" : ""} onClick={()=>{setActive(item.label);setMobileNavOpen(false)}}><span aria-hidden="true">{item.mark}</span>{item.label}</button>)}</nav>
      <div className="side-foot"><div className="system-status"><i /> Sistema actualizado<small>Hoy, 08:42</small></div><button className="profile"><span>MS</span><div><strong>María Soto</strong><small>Planificación</small></div><b>⌄</b></button></div>
    </aside>
    {mobileNavOpen && <button className="nav-backdrop" onClick={()=>setMobileNavOpen(false)} aria-label="Cerrar menú de navegación" />}
    <div className="main-area">
      <header className="topbar"><div className="mobile-nav-controls"><button className="mobile-menu-toggle" onClick={()=>setMobileNavOpen(true)} aria-expanded={mobileNavOpen} aria-controls="primary-navigation"><span aria-hidden="true">☰</span><span>Menú</span></button><button className="mobile-brand" onClick={()=>setActive("Resumen")}>GIRO</button></div><div className="context"><span>Terminal Norte</span><i>/</i><strong>Semana 29</strong></div><div className="top-actions"><button aria-label="Buscar">⌕</button><button aria-label="Notificaciones" className="notification">○<i /></button><div className="live"><i /> Operación en línea</div></div></header>
      <div className="content">
        {active === "Resumen" && <Overview onPlan={generate} />}
        {active === "Planificador" && <Planner onPlan={generate} />}
        {active === "Riesgo" && <RiskCenter />}
        {active === "Dotación" && <Workforce />}
        {active === "Vectores" && <Vectors />}
        {active === "Formación" && <Training />}
      </div>
    </div>
    {modal && <div className="modal-backdrop" role="presentation" onMouseDown={(e)=>e.currentTarget===e.target&&setModal(false)}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="modal-close" onClick={()=>setModal(false)} aria-label="Cerrar">×</button>{planned ? <div className="success-state"><span>✓</span><h2 id="modal-title">Planificación creada</h2><p>La propuesta quedó lista para revisión.</p></div> : <><p className="eyebrow">NUEVA PLANIFICACIÓN</p><h2 id="modal-title">Generar propuesta de asignación</h2><p>Usaremos disponibilidad, habilitaciones, descanso y redondillas para construir una cuadrilla factible.</p><div className="modal-fields"><label>Fecha<input type="date" defaultValue="2026-07-16" /></label><label>Turno<select defaultValue="B"><option>A · 06:00–14:00</option><option value="B">B · 14:00–22:00</option><option>C · 22:00–06:00</option></select></label><label>Vector<select><option>Nave eólica</option><option>Full container</option><option>Carga general</option></select></label><label>Manos<select defaultValue="2"><option>1</option><option>2</option><option>3</option></select></label></div><div className="modal-note"><span>i</span><p><strong>40 personas requeridas</strong><br/>La disponibilidad actual permite una cobertura estimada del 90%.</p></div><button className="dark-btn modal-submit" onClick={confirm}>Generar asignación <span>→</span></button></>}</section></div>}
  </main>;
}
