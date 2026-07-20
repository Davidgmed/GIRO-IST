"use client";

import { useMemo, useState } from "react";

type NavKey = "Resumen" | "Planificador" | "Dotación" | "Vectores" | "Formación";

const navItems: { label: NavKey; mark: string }[] = [
  { label: "Resumen", mark: "⌂" },
  { label: "Planificador", mark: "▦" },
  { label: "Dotación", mark: "◉" },
  { label: "Vectores", mark: "◇" },
  { label: "Formación", mark: "△" },
];

const operations = [
  { day: "LUN", date: "14", shifts: ["Eólico · 2 manos", "Full container", "—"], tone: "blue" },
  { day: "MAR", date: "15", shifts: ["Full container", "Eólico · 1 mano", "Carga general"], tone: "ink" },
  { day: "MIÉ", date: "16", shifts: ["Eólico · 2 manos", "Full container", "Full container"], tone: "blue" },
  { day: "JUE", date: "17", shifts: ["Carga general", "Eólico · 2 manos", "—"], tone: "ink" },
  { day: "VIE", date: "18", shifts: ["Full container", "Eólico · 1 mano", "Carga general"], tone: "blue" },
  { day: "SÁB", date: "19", shifts: ["Eólico · 2 manos", "—", "Full container"], tone: "ink" },
  { day: "DOM", date: "20", shifts: ["—", "Carga general", "Eólico · 1 mano"], tone: "blue" },
];

const workers = [
  ["AP", "Alejandro Pino", "Capataz", "Contratado", "R-CAP-01", "5 / 6", "Disponible"],
  ["CM", "Carolina Muñoz", "Operadora grúa", "Contratado", "R-GT-01", "6 / 6", "Asignada"],
  ["DR", "Diego Rojas", "Movilizador", "Eventual", "R-MOV-02", "4 / 7", "Disponible"],
  ["FS", "Fernanda Silva", "Orquillera", "Contratado", "R-ORQ-02", "5 / 6", "Disponible"],
  ["JM", "Javier Morales", "Movilizador", "Contratado", "R-MOV-01", "6 / 6", "Descanso"],
];

const vectors = [
  { name: "Nave eólica", detail: "2 manos · 20 personas por mano", demand: 40, coverage: 95, risk: "Alto" },
  { name: "Full container", detail: "1 mano · 16 personas", demand: 16, coverage: 100, risk: "Medio" },
  { name: "Carga general", detail: "1 mano · 12 personas", demand: 12, coverage: 88, risk: "Medio" },
];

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
  const range = weekOffset === 0 ? "14 – 20 julio 2026" : weekOffset < 0 ? "07 – 13 julio 2026" : "21 – 27 julio 2026";
  const filtered = useMemo(() => operations.map((o) => ({
    ...o,
    shifts: o.shifts.map((s) => filter === "Todos" || s.includes(filter) || s === "—" ? s : "—"),
  })), [filter]);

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
          {filtered.map((op, idx) => <div className={`day-column ${idx === 2 ? "today" : ""}`} key={op.day}>
            <div className="day-head"><span>{op.day}</span><strong>{op.date}</strong>{idx === 2 && <i>HOY</i>}</div>
            {op.shifts.map((shift, si) => <button key={si} className={`shift-card ${shift === "—" ? "empty" : op.tone}`} onClick={shift === "—" ? onPlan : undefined}>
              <span>{shift}</span>{shift !== "—" && <small>{si === 0 ? "06:00–14:00" : si === 1 ? "14:00–22:00" : "22:00–06:00"}</small>}
            </button>)}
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
  </>;
}

function Planner({ onPlan }: { onPlan: () => void }) {
  return <section className="section-page"><div className="section-title"><div><p className="eyebrow">PLANIFICACIÓN OPERACIONAL</p><h1>Planificador semanal</h1><p>Construye y valida las cuadrillas antes de publicar el turno.</p></div><button className="primary-btn" onClick={onPlan}>＋ Nueva planificación</button></div><div className="planner-grid"><article className="panel demand-card"><span className="step">01</span><h2>Demanda</h2><p>Miércoles 16 · Turno B</p><div className="form-grid"><label>Vector<select defaultValue="Nave eólica"><option>Nave eólica</option><option>Full container</option><option>Carga general</option></select></label><label>Manos<select defaultValue="2"><option>1</option><option>2</option><option>3</option></select></label><label>Área<select><option>Muelle 1</option><option>Patio contenedores</option></select></label><label>Estado<select><option>Confirmado</option><option>Proyectado</option></select></label></div></article><article className="panel rule-card"><span className="step">02</span><h2>Validación de reglas</h2>{["Descanso entre turnos", "Habilitaciones vigentes", "Máximo semanal", "Redondillas cautivas"].map((r) => <div className="rule" key={r}><span>✓</span><b>{r}</b><small>Sin conflictos</small></div>)}</article></div><article className="panel allocation-table"><div className="panel-head"><div><p className="eyebrow">ASIGNACIÓN SUGERIDA</p><h2>Cuadrilla · Mano 1</h2></div><span className="status-pill">18 de 20 asignados</span></div>{workers.slice(0,4).map((w,i)=><div className="allocation-row" key={w[1]}><span className="avatar">{w[0]}</span><div><strong>{w[1]}</strong><small>{w[4]}</small></div><span>{["Capataz","Movilizador","Operadora grúa","Orquillera"][i]}</span><span className="ok-label">✓ Habilitado</span><button>•••</button></div>)}</article></section>;
}

function Workforce() {
  const [search, setSearch] = useState("");
  const shown = workers.filter((w) => w[1].toLowerCase().includes(search.toLowerCase()) || w[2].toLowerCase().includes(search.toLowerCase()));
  return <section className="section-page"><div className="section-title"><div><p className="eyebrow">MAESTRO DE PERSONAS</p><h1>Dotación disponible</h1><p>248 trabajadores activos · 82% contratados</p></div><label className="search"><span>⌕</span><input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Buscar trabajador o función" /></label></div><article className="panel workforce-panel"><div className="table-head"><span>Trabajador</span><span>Función principal</span><span>Contrato</span><span>Redondilla</span><span>Turnos</span><span>Estado</span></div>{shown.map((w)=><div className="worker-row" key={w[1]}><div><span className="avatar">{w[0]}</span><strong>{w[1]}</strong></div><span>{w[2]}</span><span>{w[3]}</span><span>{w[4]}</span><b>{w[5]}</b><span className={`worker-status ${w[6].toLowerCase()}`}>{w[6]}</span></div>)}</article></section>;
}

function Vectors() {
  return <section className="section-page"><div className="section-title"><div><p className="eyebrow">CATÁLOGO OPERACIONAL</p><h1>Vectores de carga</h1><p>Configuración de demanda, cuadrillas tipo y criticidad operacional.</p></div><button className="primary-btn">＋ Nuevo vector</button></div><div className="vector-grid">{vectors.map((v,i)=><article className="panel vector-card" key={v.name}><div className="vector-top"><span>{String(i+1).padStart(2,"0")}</span><b className={`risk risk-${v.risk.toLowerCase()}`}>{v.risk}</b></div><h2>{v.name}</h2><p>{v.detail}</p><div className="vector-stat"><span>Demanda base</span><b>{v.demand} personas</b></div><div className="vector-stat"><span>Cobertura disponible</span><b>{v.coverage}%</b></div><div className="progress"><i style={{width:`${v.coverage}%`}} /></div><button className="outline-btn">Ver configuración →</button></article>)}</div></section>;
}

function Training() {
  return <section className="section-page"><div className="section-title"><div><p className="eyebrow">PROYECCIÓN DE CAPACIDADES</p><h1>Brechas y formación</h1><p>Prioridades de habilitación para los próximos 90 días.</p></div><button className="primary-btn">Exportar plan</button></div><div className="training-hero panel"><div><span className="large-number">18</span><p>personas requieren habilitación para cubrir la demanda proyectada de octubre.</p></div><div className="training-ring"><strong>76%</strong><span>capacidad futura</span></div></div><div className="training-list">{[["Operador grúa tierra",8,12,"Crítica"],["Orquillero",6,9,"Alta"],["Movilizador",4,18,"Media"]].map((x)=><article className="panel training-row" key={x[0]}><div><strong>{x[0]}</strong><small>Brecha proyectada · Octubre 2026</small></div><span><b>{x[1]}</b> personas</span><span><b>{x[2]}</b> candidatos</span><i>{x[3]}</i><button>Revisar candidatos →</button></article>)}</div></section>;
}

export default function Home() {
  const [active, setActive] = useState<NavKey>("Resumen");
  const [modal, setModal] = useState(false);
  const [planned, setPlanned] = useState(false);

  const generate = () => { setPlanned(false); setModal(true); };
  const confirm = () => { setPlanned(true); setTimeout(() => setModal(false), 1300); };

  return <main className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><i /><i /><i /></span><div><strong>ORBE</strong><small>Dotación portuaria</small></div></div>
      <nav aria-label="Navegación principal">{navItems.map((item)=><button key={item.label} className={active === item.label ? "active" : ""} onClick={()=>setActive(item.label)}><span>{item.mark}</span>{item.label}</button>)}</nav>
      <div className="side-foot"><div className="system-status"><i /> Sistema actualizado<small>Hoy, 08:42</small></div><button className="profile"><span>MS</span><div><strong>María Soto</strong><small>Planificación</small></div><b>⌄</b></button></div>
    </aside>
    <div className="main-area">
      <header className="topbar"><button className="mobile-brand" onClick={()=>setActive("Resumen")}>ORBE</button><div className="context"><span>Terminal Norte</span><i>/</i><strong>Semana 29</strong></div><div className="top-actions"><button aria-label="Buscar">⌕</button><button aria-label="Notificaciones" className="notification">○<i /></button><div className="live"><i /> Operación en línea</div></div></header>
      <div className="content">
        {active === "Resumen" && <Overview onPlan={generate} />}
        {active === "Planificador" && <Planner onPlan={generate} />}
        {active === "Dotación" && <Workforce />}
        {active === "Vectores" && <Vectors />}
        {active === "Formación" && <Training />}
      </div>
    </div>
    {modal && <div className="modal-backdrop" role="presentation" onMouseDown={(e)=>e.currentTarget===e.target&&setModal(false)}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="modal-close" onClick={()=>setModal(false)} aria-label="Cerrar">×</button>{planned ? <div className="success-state"><span>✓</span><h2 id="modal-title">Planificación creada</h2><p>La propuesta quedó lista para revisión.</p></div> : <><p className="eyebrow">NUEVA PLANIFICACIÓN</p><h2 id="modal-title">Generar propuesta de asignación</h2><p>Usaremos disponibilidad, habilitaciones, descanso y redondillas para construir una cuadrilla factible.</p><div className="modal-fields"><label>Fecha<input type="date" defaultValue="2026-07-16" /></label><label>Turno<select defaultValue="B"><option>A · 06:00–14:00</option><option value="B">B · 14:00–22:00</option><option>C · 22:00–06:00</option></select></label><label>Vector<select><option>Nave eólica</option><option>Full container</option><option>Carga general</option></select></label><label>Manos<select defaultValue="2"><option>1</option><option>2</option><option>3</option></select></label></div><div className="modal-note"><span>i</span><p><strong>40 personas requeridas</strong><br/>La disponibilidad actual permite una cobertura estimada del 90%.</p></div><button className="dark-btn modal-submit" onClick={confirm}>Generar asignación <span>→</span></button></>}</section></div>}
  </main>;
}
