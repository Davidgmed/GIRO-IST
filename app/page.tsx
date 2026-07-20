"use client";

import { useMemo, useState } from "react";

type NavKey = "Resumen" | "Planificador" | "Riesgo" | "Dotación" | "Vectores" | "Formación";

const navItems: { label: NavKey; mark: string }[] = [
  { label: "Resumen", mark: "⌂" },
  { label: "Planificador", mark: "▦" },
  { label: "Riesgo", mark: "◈" },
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

type WeightKey = "vector" | "fatiga" | "experiencia" | "habilitacion" | "entorno";

const riskCrews = [
  { id: "NE-B-01", title: "Nave eólica · Mano 1", meta: "Hoy · Turno B · Muelle 1", people: 20, factors: [22, 18, 14, 12, 7] },
  { id: "CG-C-02", title: "Carga general · Mano 2", meta: "Hoy · Turno C · Muelle 2", people: 12, factors: [18, 12, 10, 8, 6] },
  { id: "FC-B-01", title: "Full container · Mano 1", meta: "Hoy · Turno B · Patio", people: 16, factors: [12, 8, 10, 5, 4] },
];

const riskFactors: { key: WeightKey; label: string; description: string; defaultWeight: number }[] = [
  { key: "vector", label: "Criticidad del vector", description: "Izaje de componentes sobredimensionados", defaultWeight: 30 },
  { key: "fatiga", label: "Fatiga y carga semanal", description: "6 personas sobre 5 turnos acumulados", defaultWeight: 25 },
  { key: "experiencia", label: "Experiencia de cuadrilla", description: "35% con menos de 12 meses en la función", defaultWeight: 20 },
  { key: "habilitacion", label: "Habilitaciones", description: "2 certificaciones próximas a vencer", defaultWeight: 15 },
  { key: "entorno", label: "Entorno y horario", description: "Viento moderado · transición a turno nocturno", defaultWeight: 10 },
];

function riskLevel(score: number) {
  if (score >= 75) return { label: "Crítico", tone: "critical" };
  if (score >= 55) return { label: "Alto", tone: "high" };
  if (score >= 35) return { label: "Moderado", tone: "moderate" };
  return { label: "Bajo", tone: "low" };
}

function RiskCenter() {
  const [selectedId, setSelectedId] = useState("NE-B-01");
  const [selectedHeat, setSelectedHeat] = useState("1-2");
  const [replacement, setReplacement] = useState("none");
  const [supervisor, setSupervisor] = useState(false);
  const [pause, setPause] = useState(false);
  const [settings, setSettings] = useState(false);
  const [alertFilter, setAlertFilter] = useState("Todas");
  const [alertStates, setAlertStates] = useState<Record<string, string>>({ a1: "Pendiente", a2: "Pendiente", a3: "Pendiente" });
  const [decision, setDecision] = useState("Medidas aplicadas");
  const [justification, setJustification] = useState("");
  const [savedDecision, setSavedDecision] = useState(false);
  const [weights, setWeights] = useState<Record<WeightKey, number>>({ vector: 30, fatiga: 25, experiencia: 20, habilitacion: 15, entorno: 10 });
  const crew = riskCrews.find((item) => item.id === selectedId) ?? riskCrews[0];
  const reduction = replacement === "paula" ? 12 : replacement === "luis" ? 8 : replacement === "camila" ? 10 : 0;
  const contributions = riskFactors.map((factor, index) => Math.round(crew.factors[index] * weights[factor.key] / factor.defaultWeight));
  const baseline = 5 + contributions.reduce((sum, value) => sum + value, 0);
  const score = Math.max(12, baseline - reduction - (supervisor ? 11 : 0) - (pause ? 5 : 0));
  const level = riskLevel(score);
  const delta = baseline - score;
  const totalWeight = Object.values(weights).reduce((sum, value) => sum + value, 0);
  const heat = [[31,44,62,38,54,29,22],[46,58,78,61,69,52,35],[52,66,71,57,63,48,41]];
  const alerts = [
    { id: "a1", severity: "Crítica", title: "Fatiga elevada en cuadrilla NE-B-01", detail: "3 trabajadores alcanzan el sexto turno y uno requiere excepción.", action: "Simular reemplazo" },
    { id: "a2", severity: "Preventiva", title: "Supervisión insuficiente", detail: "La operación eólica recomienda ratio 1:10; actualmente es 1:20.", action: "Aplicar control" },
    { id: "a3", severity: "Preventiva", title: "Habilitaciones próximas a vencer", detail: "Dos operadores de grúa vencen en los próximos 21 días.", action: "Ver personas" },
  ];
  const visibleAlerts = alerts.filter((alert) => alertFilter === "Todas" || alert.severity === alertFilter);

  const applyAlertAction = (id: string) => {
    setSavedDecision(false);
    if (id === "a1") { setReplacement("paula"); setAlertStates((current) => ({ ...current, [id]: "Medida propuesta" })); }
    if (id === "a2") { setSupervisor(true); setAlertStates((current) => ({ ...current, [id]: "Medida aplicada" })); }
    if (id === "a3") setAlertStates((current) => ({ ...current, [id]: "Derivada a Prevención" }));
  };

  const pickHeatCrew = (value: number, cellId: string) => {
    setSelectedHeat(cellId);
    if (value >= 70) setSelectedId("NE-B-01");
    else if (value >= 55) setSelectedId("CG-C-02");
    else setSelectedId("FC-B-01");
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

    <section className="risk-main-grid">
      <article className="panel risk-map-panel">
        <div className="panel-head compact"><div><p className="eyebrow">MAPA SEMANAL</p><h2>Exposición estimada por turno</h2></div><div className="risk-scale"><span>Bajo</span><i /><i /><i /><i /><span>Crítico</span></div></div>
        <div className="risk-heatmap">
          <div className="heat-corner">Turno</div>{["Lun 14","Mar 15","Mié 16","Jue 17","Vie 18","Sáb 19","Dom 20"].map((d)=><div className="heat-day" key={d}>{d}</div>)}
          {heat.map((row, rowIndex) => <div className="heat-row" key={rowIndex}><b>{["A","B","C"][rowIndex]}</b>{row.map((value, index) => { const tone = riskLevel(value).tone; const cellId = `${rowIndex}-${index}`; return <button key={index} className={`heat-cell heat-${tone} ${selectedHeat === cellId ? "selected" : ""}`} onClick={() => pickHeatCrew(value, cellId)} aria-pressed={selectedHeat === cellId} aria-label={`Turno ${["A","B","C"][rowIndex]}, riesgo ${value}`}><strong>{value}</strong><small>{value >= 70 ? "Crítico" : value >= 55 ? "Alto" : value >= 35 ? "Moderado" : "Bajo"}</small></button>})}</div>)}
        </div>
        <div className="map-caption"><span>Los puntajes combinan vector, fatiga, experiencia, habilitaciones y entorno.</span><button onClick={() => setSettings(true)}>Ver metodología →</button></div>
      </article>

      <aside className="panel crews-panel">
        <div className="panel-head compact"><div><p className="eyebrow">CUADRILLAS PRIORITARIAS</p><h2>Revisión requerida</h2></div><span className="count-badge">3</span></div>
        <div className="crew-risk-list">{riskCrews.map((item) => { const itemScore = 5 + item.factors.reduce((a,b)=>a+b,0); const itemLevel = riskLevel(itemScore); return <button key={item.id} onClick={() => { setSelectedId(item.id); setReplacement("none"); setSupervisor(false); setPause(false); setSavedDecision(false); }} className={selectedId === item.id ? "active" : ""}><span className={`risk-orb ${itemLevel.tone}`}>{itemScore}</span><div><strong>{item.title}</strong><small>{item.meta}</small></div><i>{itemLevel.label}</i></button>})}</div>
      </aside>
    </section>

    <section className="risk-detail-grid">
      <article className="panel explain-panel">
        <div className="panel-head compact"><div><p className="eyebrow">RIESGO EXPLICABLE</p><h2>{crew.title}</h2><span className="subline">{crew.meta} · {crew.people} personas</span></div><div className={`detail-score ${level.tone}`}><strong>{score}</strong><span>{level.label}</span></div></div>
        <div className="factor-list">{riskFactors.map((factor, index) => <div className="factor-row" key={factor.key}><div className={`factor-icon factor-${index}`}>{index + 1}</div><div className="factor-copy"><strong>{factor.label}</strong><small>{factor.description}</small><div className="factor-track"><i style={{width:`${Math.min(100, contributions[index] * 4)}%`}} /></div></div><b>+{contributions[index]}</b></div>)}</div>
        <div className="explain-note"><span>i</span><p><strong>Cómo leer este resultado</strong> El puntaje genera avisos para orientar la gestión. No bloquea la operación ni reemplaza la evaluación profesional.</p></div>
      </article>

      <article className="panel simulator-panel">
        <div className="panel-head compact"><div><p className="eyebrow">SIMULADOR</p><h2>Reducir exposición</h2></div>{delta > 0 && <span className="improvement">−{delta} puntos</span>}</div>
        <label className="sim-field">Reemplazo sugerido<select value={replacement} onChange={(e)=>{setReplacement(e.target.value);setSavedDecision(false)}}><option value="none">Sin reemplazo</option><option value="paula">Paula Henríquez · 12 años exp.</option><option value="luis">Luis Araya · certificación vigente</option><option value="camila">Camila Torres · turno 3 de 6</option></select></label>
        <div className="control-list"><button className={supervisor ? "active" : ""} onClick={()=>{setSupervisor(!supervisor);setSavedDecision(false)}}><span>{supervisor ? "✓" : "+"}</span><div><strong>Supervisor adicional</strong><small>Mejora el ratio de supervisión a 1:10</small></div><b>−11</b></button><button className={pause ? "active" : ""} onClick={()=>{setPause(!pause);setSavedDecision(false)}}><span>{pause ? "✓" : "+"}</span><div><strong>Pausa preventiva reforzada</strong><small>Control para exposición y fatiga acumulada</small></div><b>−5</b></button></div>
        <div className="risk-comparison"><div><span>Inicial</span><strong>{baseline}</strong><i className={riskLevel(baseline).tone} /></div><span>→</span><div><span>Residual</span><strong>{score}</strong><i className={level.tone} /></div><span>→</span><div className={savedDecision ? "accepted" : "pending"}><span>Aceptado</span><strong>{savedDecision ? score : "—"}</strong><i className={savedDecision ? level.tone : ""} /></div></div>
        <button className="dark-btn" onClick={()=>document.getElementById("risk-decision")?.scrollIntoView({behavior:"smooth"})}>Gestionar este escenario <span>→</span></button>
      </article>
    </section>

    <section className="panel risk-alerts-panel">
      <div className="panel-head compact"><div><p className="eyebrow">ACCIONES RECOMENDADAS</p><h2>Alertas explicables</h2></div><div className="filter-row risk-filter">{["Todas","Crítica","Preventiva"].map((item)=><button key={item} className={alertFilter === item ? "active" : ""} onClick={()=>setAlertFilter(item)}>{item}</button>)}</div></div>
      <div className="risk-alert-list">{visibleAlerts.map((alert)=><div className={`risk-alert ${alertStates[alert.id] !== "Pendiente" ? "managed" : ""}`} key={alert.id}><span className={`severity ${alert.severity === "Crítica" ? "critical" : "preventive"}`}>{alert.severity === "Crítica" ? "!" : "◌"}</span><div><strong>{alert.title}</strong><small>{alert.detail}</small></div><select aria-label={`Estado de ${alert.title}`} value={alertStates[alert.id]} onChange={(e)=>setAlertStates({...alertStates,[alert.id]:e.target.value})}><option>Pendiente</option><option>Medida propuesta</option><option>Medida aplicada</option><option>Riesgo aceptado</option><option>Derivada a Prevención</option></select><button onClick={()=>applyAlertAction(alert.id)}>{alert.action} →</button></div>)}</div>
    </section>

    <section className="panel risk-decision-panel" id="risk-decision">
      <div className="decision-summary"><p className="eyebrow">CIERRE DE GESTIÓN</p><h2>Registrar decisión preventiva</h2><p>La operación puede continuar con el nivel residual calculado. Registra la medida, aceptación o derivación para mantener trazabilidad.</p><div className="decision-score-flow"><div><span>Riesgo inicial</span><strong>{baseline}</strong><small>{riskLevel(baseline).label}</small></div><b>−{delta}</b><div><span>Riesgo residual</span><strong>{score}</strong><small>{level.label}</small></div></div></div>
      <div className="decision-form"><label>Resultado de la gestión<select value={decision} onChange={(e)=>{setDecision(e.target.value);setSavedDecision(false)}}><option>Medidas aplicadas</option><option>Riesgo aceptado</option><option>Derivado a Prevención</option><option>Revisión adicional</option></select></label><label>Observación<textarea value={justification} onChange={(e)=>{setJustification(e.target.value);setSavedDecision(false)}} placeholder="Ej.: Se incorpora supervisor adicional y pausa a mitad del turno." /></label><button className="dark-btn" onClick={()=>setSavedDecision(true)}>{savedDecision ? "Gestión registrada" : "Registrar gestión"}<span>{savedDecision ? "✓" : "→"}</span></button>{savedDecision && <div className="decision-confirmed"><span>✓</span><p><strong>{decision}</strong><br/>Responsable: María Soto · Hoy, 09:18{justification && <> · {justification}</>}</p></div>}</div>
    </section>

    {settings && <div className="modal-backdrop" onMouseDown={(e)=>e.currentTarget===e.target&&setSettings(false)}><section className="modal risk-settings" role="dialog" aria-modal="true" aria-labelledby="risk-settings-title"><button className="modal-close" onClick={()=>setSettings(false)} aria-label="Cerrar">×</button><p className="eyebrow">CONFIGURACIÓN DEMOSTRATIVA</p><h2 id="risk-settings-title">Ponderadores del modelo</h2><p>Ajusta el peso relativo de cada dimensión. Los puntajes de la maqueta se recalculan inmediatamente.</p><div className="weight-list">{riskFactors.map((factor)=><label key={factor.key}><div><span>{factor.label}</span><b>{weights[factor.key]}%</b></div><input type="range" min="5" max="45" value={weights[factor.key]} onChange={(e)=>setWeights({...weights,[factor.key]:Number(e.target.value)})} /></label>)}</div><div className={`weight-total ${totalWeight === 100 ? "valid" : ""}`}><span>Suma de ponderadores</span><strong>{totalWeight}%</strong></div><button className="dark-btn" onClick={()=>setSettings(false)}>Guardar configuración <span>✓</span></button></section></div>}
  </section>;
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
        {active === "Riesgo" && <RiskCenter />}
        {active === "Dotación" && <Workforce />}
        {active === "Vectores" && <Vectors />}
        {active === "Formación" && <Training />}
      </div>
    </div>
    {modal && <div className="modal-backdrop" role="presentation" onMouseDown={(e)=>e.currentTarget===e.target&&setModal(false)}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="modal-close" onClick={()=>setModal(false)} aria-label="Cerrar">×</button>{planned ? <div className="success-state"><span>✓</span><h2 id="modal-title">Planificación creada</h2><p>La propuesta quedó lista para revisión.</p></div> : <><p className="eyebrow">NUEVA PLANIFICACIÓN</p><h2 id="modal-title">Generar propuesta de asignación</h2><p>Usaremos disponibilidad, habilitaciones, descanso y redondillas para construir una cuadrilla factible.</p><div className="modal-fields"><label>Fecha<input type="date" defaultValue="2026-07-16" /></label><label>Turno<select defaultValue="B"><option>A · 06:00–14:00</option><option value="B">B · 14:00–22:00</option><option>C · 22:00–06:00</option></select></label><label>Vector<select><option>Nave eólica</option><option>Full container</option><option>Carga general</option></select></label><label>Manos<select defaultValue="2"><option>1</option><option>2</option><option>3</option></select></label></div><div className="modal-note"><span>i</span><p><strong>40 personas requeridas</strong><br/>La disponibilidad actual permite una cobertura estimada del 90%.</p></div><button className="dark-btn modal-submit" onClick={confirm}>Generar asignación <span>→</span></button></>}</section></div>}
  </main>;
}
