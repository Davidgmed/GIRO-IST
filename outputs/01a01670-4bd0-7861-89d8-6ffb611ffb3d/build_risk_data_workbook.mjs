import fs from "node:fs/promises";
import { Workbook, SpreadsheetFile } from "@oai/artifact-tool";

const outputDir = "C:/Users/Quantum-Malloco/Documents/Nombrada/outputs/01a01670-4bd0-7861-89d8-6ffb611ffb3d";
await fs.mkdir(outputDir, { recursive: true });

const wb = Workbook.create();
const summary = wb.worksheets.add("Resumen");
const sourceSheet = wb.worksheets.add("Fuentes");
const fieldsSheet = wb.worksheets.add("Campos del Modelo");
const derivedSheet = wb.worksheets.add("Variables Derivadas");
const mvp = wb.worksheets.add("Modelo MVP");
const privacy = wb.worksheets.add("Reglas y Privacidad");
const quality = wb.worksheets.add("Llaves y Calidad");
const methodology = wb.worksheets.add("Metodología");
const navy = "#17353D";
const teal = "#3F786B";
const paleTeal = "#E5F0EC";
const blue = "#315F70";
const paleBlue = "#E4EDF1";
const amber = "#8A672F";
const paleAmber = "#F3EBDD";
const red = "#934C47";
const paleRed = "#F3E3E1";
const gray = "#68787C";
const paleGray = "#F3F6F5";
const line = "#D9E2DF";

function title(sheet, titleText, subtitle, lastCol) {
  sheet.showGridLines = false;
  sheet.getRange(`A1:${lastCol}1`).merge();
  sheet.getRange("A1").values = [[titleText]];
  sheet.getRange("A1").format = { fill: navy, font: { color: "#FFFFFF", bold: true, size: 18 }, rowHeight: 34, verticalAlignment: "center" };
  sheet.getRange(`A2:${lastCol}2`).merge();
  sheet.getRange("A2").values = [[subtitle]];
  sheet.getRange("A2").format = { fill: "#EAF0EE", font: { color: navy, italic: true, size: 10 }, rowHeight: 30, wrapText: true, verticalAlignment: "center" };
}

function tableHeader(range) {
  range.format = { fill: navy, font: { color: "#FFFFFF", bold: true, size: 10 }, wrapText: true, verticalAlignment: "center", borders: { preset: "outside", style: "thin", color: navy } };
  range.format.rowHeight = 32;
}

function bodyFormat(range) {
  range.format = { font: { color: "#263B40", size: 9 }, verticalAlignment: "top", wrapText: true, borders: { insideHorizontal: { style: "thin", color: line } } };
}

const sources = [
  ["EMP-01","Empleador","Dotación, contratos y turnos","RR.HH. y Operaciones","Trabajador–turno y cuadrilla–turno","Cargo, jornada, descansos, disponibilidad y composición de cuadrilla.","Fatiga, cobertura y compatibilidad.","Diaria","Operacional","Predictor previo al turno","No penalizar por tipo de contrato."],
  ["EMP-02","Empleador","Matriz de peligros y evaluación de riesgos","Prevención de Riesgos","Tarea–puesto–proceso","Peligros, exposición, consecuencia, probabilidad y controles.","Criticidad intrínseca y riesgo residual.","Anual y ante cambios","Operacional","Base causal","Diferenciar jerarquía y efectividad de controles."],
  ["EMP-03","Empleador","Incidentes, accidentes y sucesos peligrosos","Jefatura, Comité Paritario y Prevención","Evento","Lugar, momento, tarea, causas, barreras y medidas.","Tendencias y precursores de alto potencial.","Por evento","Restringido","Resultado histórico agregado","No convertir el historial individual en puntaje personal."],
  ["EMP-04","Empleador","Inspecciones y controles operacionales","Supervisión y Prevención","Control–tarea–turno","Checklist, control crítico, hallazgo, cierre y verificación.","Efectividad real de barreras.","Por turno","Operacional","Predictor previo al turno","Un control documentado no equivale a un control efectivo."],
  ["EMP-05","Empleador","Inducción y capacitación interna","RR.HH. y Prevención","Persona–competencia","Curso, vigencia, evaluación práctica y tarea asociada.","Cobertura de competencias por rol.","Según programa","Operacional","Predictor previo al turno","Usar umbrales de competencia, no puntajes lineales."],
  ["IST-01","IST","Calificación de accidente o enfermedad laboral","IST, organismo administrador","Caso denunciado","Resultado de calificación, evento general, agente y días perdidos.","Etiqueta confirmada y tasas agregadas.","Por denuncia","Restringido","Resultado posterior","Evitar fuga de información: no usar para predecir el mismo evento."],
  ["IST-02","IST","Atención y prestaciones médicas laborales","Red asistencial IST","Caso laboral","Estado administrativo, reintegro y adaptación funcional pertinente.","Retorno seguro y análisis agregado.","Por caso","Restringido","Uso mínimo y administrativo","Excluir diagnóstico, tratamiento y ficha clínica."],
  ["IST-03","IST","Prescripciones y asistencia técnica","Prevención IST","Prescripción–peligro","Medida, prioridad, plazo, cumplimiento y verificación.","Reglas obligatorias y debilidad de controles.","Según evaluación","Operacional","Regla dura o predictor","Una prescripción crítica vencida no debe compensarse con otros factores."],
  ["IST-04","IST","Capacitaciones y certificaciones IST","IST","Persona–curso","Curso, aprobación, vigencia y competencia asociada.","Cobertura de habilitaciones y competencias.","Por actividad","Operacional","Predictor previo al turno","Relacionar siempre curso con peligro o tarea."],
  ["MIX-01","Mixta","Vigilancia de la salud ocupacional","Empleador identifica exposición; IST evalúa","Persona–agente–periodo","Exposición, incorporación, fechas, seguimiento y conclusión funcional mínima.","Cumplimiento de vigilancia y control de exposición.","Según protocolo","Restringido","Predictor de exposición y cumplimiento","No usar resultados médicos ni diagnósticos."],
  ["MIX-02","Mixta","Investigación de accidentes","Empleador y Comité Paritario con asistencia IST","Evento investigado","Causas, barreras, acciones, plazos y efectividad.","Recurrencia causal y aprendizaje organizacional.","Por evento","Restringido","Antecedente agregado","Clasificación automática debe tener revisión humana."],
  ["MIX-03","Mixta","Evaluaciones de higiene y ergonomía","Empleador aporta contexto; IST mide o asesora","Medición–agente–grupo de exposición","Valor, unidad, método, duración, límite, incertidumbre y controles.","Nivel de exposición y necesidad de vigilancia.","Según riesgo","Agregado","Predictor técnico","Registrar representatividad y vigencia de la medición."],
  ["MIX-04","Mixta","Evaluación de riesgos psicosociales","Empleador implementa; IST asiste","Unidad de análisis–periodo","Resultados agregados, participación y medidas.","Condiciones organizacionales colectivas.","Según protocolo","Agregado","Predictor contextual agregado","Nunca usar respuestas o inferencias individuales."],
  ["EXT-01","Externa","Fiscalización y normativa oficial","SUSESO, DT, SEREMI y autoridad sectorial","Norma–obligación–entidad","Vigencia, obligación, fiscalización, hallazgo y cumplimiento.","Reglas de cumplimiento y actualización del modelo.","Ante publicación o visita","Operacional","Motor de reglas","Las obligaciones no deben aprenderse como simples correlaciones."],
];

const fieldGroups = {
  "EMP-01": [
    ["funcion_asignada","Función a ejecutar en el turno","Categoría","Catálogo de roles","Trabajador–turno","No","Alta"],
    ["funcion_habitual","Función desempeñada normalmente","Categoría","Catálogo de roles","Trabajador","No","Media"],
    ["inicio_turno_planificado","Inicio previsto","Fecha-hora","ISO 8601","Trabajador–turno","No","Alta"],
    ["fin_turno_planificado","Término previsto","Fecha-hora","ISO 8601","Trabajador–turno","No","Alta"],
    ["inicio_fin_turno_real","Inicio y término efectivamente realizados","Fecha-hora","ISO 8601","Trabajador–turno","No","Alta"],
    ["horas_extra","Horas extraordinarias acumuladas","Número","Horas","Trabajador–periodo","No","Alta"],
    ["descanso_entre_turnos","Tiempo real entre turnos","Número","Horas","Trabajador–turno","No","Alta"],
    ["turnos_consecutivos","Cantidad de turnos sin día de descanso","Entero","Turnos","Trabajador–turno","No","Alta"],
    ["noches_consecutivas","Cantidad de turnos nocturnos consecutivos","Entero","Turnos","Trabajador–turno","No","Alta"],
    ["cambio_dia_noche","Cambio reciente de ciclo diurno/nocturno","Booleano","Sí/No","Trabajador–turno","No","Alta"],
    ["pausas_planificadas_realizadas","Pausas previstas y cumplidas","Número","Minutos","Trabajador–turno","No","Media"],
    ["reemplazo_ultima_hora","Cambio posterior al cierre de planificación","Booleano","Sí/No","Trabajador–turno","No","Media"],
    ["dotacion_requerida_rol","Personas requeridas por función","Entero","Personas","Cuadrilla–turno–rol","No","Alta"],
    ["dotacion_disponible_rol","Personas disponibles y compatibles","Entero","Personas","Cuadrilla–turno–rol","No","Alta"],
    ["antiguedad_funcion","Tiempo efectivo en la función","Número","Meses","Trabajador–función","No","Media"],
    ["experiencia_tarea_especifica","Participaciones previas en la tarea","Entero","Operaciones","Trabajador–tarea","No","Alta"],
    ["historial_trabajo_conjunto","Operaciones previas de la misma cuadrilla","Entero","Operaciones","Cuadrilla","No","Media"],
    ["tipo_contrato","Vínculo laboral para análisis de cobertura y equidad","Categoría","Catálogo laboral","Trabajador","Sí: dato laboral","Baja como predictor"]
  ],
  "EMP-02": [
    ["proceso_id","Proceso productivo","Identificador","Código","Proceso","No","Alta"],["tarea_id","Tarea evaluada","Identificador","Código","Tarea","No","Alta"],["puesto_id","Puesto de trabajo","Identificador","Código","Puesto","No","Alta"],["peligro_codigo","Peligro identificado","Categoría","Taxonomía de peligros","Tarea–peligro","No","Alta"],["agente_factor","Agente o factor de riesgo","Categoría","Físico/químico/ergonómico/etc.","Tarea–peligro","No","Alta"],["evento_no_deseado","Evento que podría materializarse","Texto estructurado","Catálogo + descripción","Tarea–peligro","No","Alta"],["grupo_expuesto","Grupo o rol expuesto","Categoría","Rol/GES","Tarea–peligro","No","Alta"],["frecuencia_exposicion","Frecuencia de contacto con el peligro","Número/Categoría","Veces o banda","Tarea–peligro","No","Alta"],["duracion_exposicion","Tiempo expuesto","Número","Minutos u horas","Tarea–peligro","No","Alta"],["probabilidad_inicial","Probabilidad antes de controles","Ordinal","Escala documentada","Tarea–peligro","No","Alta"],["consecuencia_potencial","Mayor consecuencia razonablemente posible","Ordinal","Menor/seria/grave/fatal","Tarea–peligro","No","Alta"],["control_id","Control asociado","Identificador","Código","Tarea–peligro–control","No","Alta"],["jerarquia_control","Nivel de la jerarquía preventiva","Categoría","Eliminación a EPP","Control","No","Alta"],["efectividad_esperada","Efectividad documentada del control","Ordinal","Alta/media/baja","Control","No","Alta"],["control_critico","Indica si evita una consecuencia grave o fatal","Booleano","Sí/No","Control","No","Alta"],["riesgo_residual","Riesgo luego de controles","Ordinal/Número","Escala documentada","Tarea–peligro","No","Alta"],["fecha_ultima_revision","Última actualización de la matriz","Fecha","yyyy-mm-dd","Tarea","No","Alta"],["cambio_desde_revision","Cambio operacional posterior a la evaluación","Booleano","Sí/No","Tarea","No","Alta"]
  ],
  "EMP-03": [
    ["evento_id","Identificador del evento","Identificador","Código","Evento","Sí","Alta"],["fecha_hora_evento","Momento de ocurrencia","Fecha-hora","ISO 8601","Evento","No","Alta"],["lugar_area","Ubicación operacional","Categoría","Área","Evento","No","Alta"],["tarea_fase","Tarea y fase de la operación","Categoría","Catálogo","Evento","No","Alta"],["turno","Turno de ocurrencia","Categoría","A/B/C","Evento","No","Alta"],["tipo_evento","Incidente, accidente o suceso peligroso","Categoría","Catálogo","Evento","No","Alta"],["agente_material","Objeto, sustancia o equipo involucrado","Categoría","Catálogo","Evento","No","Alta"],["mecanismo","Forma de ocurrencia","Categoría","Taxonomía","Evento","No","Alta"],["consecuencia_real","Daño efectivamente producido","Ordinal","Escala","Evento","Sí","Alta"],["consecuencia_potencial","Daño máximo razonablemente posible","Ordinal","Escala","Evento","No","Alta"],["personas_expuestas","Personas bajo la misma condición","Entero","Personas","Evento","No","Media"],["control_esperado","Barrera que debía operar","Identificador","Control ID","Evento–control","No","Alta"],["estado_control","Presente, ausente, omitido o fallido","Categoría","Catálogo","Evento–control","No","Alta"],["condicion_ambiental","Entorno al momento del evento","Categoría/Texto","Catálogo","Evento","No","Media"],["causa_inmediata","Causa observable próxima","Categoría","Taxonomía","Evento","No","Alta"],["causa_organizacional","Factor básico o sistémico","Categoría","Taxonomía","Evento","No","Alta"],["accion_correctiva","Medida recomendada","Texto estructurado","Catálogo + texto","Evento–acción","No","Alta"],["cierre_verificado","Fecha y evidencia de cierre efectivo","Fecha/Booleano","Fecha + Sí/No","Evento–acción","No","Alta"]
  ],
  "EMP-04": [
    ["inspeccion_id","Identificador de inspección","Identificador","Código","Inspección","No","Alta"],["programada","Inspección incluida en programa","Booleano","Sí/No","Inspección","No","Media"],["fecha_hora","Momento de inspección","Fecha-hora","ISO 8601","Inspección","No","Alta"],["area_tarea_turno","Contexto inspeccionado","Identificadores","Códigos","Inspección","No","Alta"],["responsable","Rol que verificó","Categoría","Rol","Inspección","No","Media"],["version_checklist","Versión del instrumento","Texto","Versión","Inspección","No","Media"],["control_critico_id","Control verificado","Identificador","Control ID","Inspección–control","No","Alta"],["resultado","Conforme, no conforme o no aplica","Categoría","C/NC/NA","Inspección–control","No","Alta"],["criticidad_hallazgo","Gravedad del incumplimiento","Ordinal","Baja/media/alta/crítica","Hallazgo","No","Alta"],["evidencia","Documento, fotografía o registro","Referencia","URI/ID","Hallazgo","Puede contener datos","Media"],["medida_inmediata","Acción adoptada en el momento","Texto","Descripción","Hallazgo","No","Alta"],["responsable_correccion","Rol responsable","Categoría","Rol","Acción","No","Media"],["fecha_compromiso","Plazo de corrección","Fecha","yyyy-mm-dd","Acción","No","Alta"],["fecha_cierre","Fecha declarada de cierre","Fecha","yyyy-mm-dd","Acción","No","Alta"],["verificacion_efectividad","Resultado de la verificación","Categoría","Efectiva/no efectiva/pendiente","Acción","No","Alta"],["reincidencia","Hallazgo equivalente anterior","Booleano","Sí/No","Hallazgo","No","Alta"]
  ],
  "EMP-05": [
    ["competencia_id","Competencia o curso","Identificador","Código","Persona–competencia","No","Alta"],["peligro_tarea_asociada","Aplicación operacional","Identificador","Tarea/peligro ID","Competencia","No","Alta"],["modalidad","Teórica, práctica o mixta","Categoría","Catálogo","Actividad","No","Media"],["fecha_realizacion","Fecha de formación","Fecha","yyyy-mm-dd","Persona–competencia","No","Alta"],["resultado","Aprobado, pendiente o no aprobado","Categoría","Catálogo","Persona–competencia","No","Alta"],["evaluacion_practica","Demostración observada de competencia","Categoría","Competente/condicional/no competente","Persona–competencia","No","Alta"],["fecha_vencimiento","Fin de vigencia","Fecha","yyyy-mm-dd","Persona–competencia","No","Alta"],["requiere_refuerzo","Necesidad documentada de refuerzo","Booleano","Sí/No","Persona–competencia","No","Media"],["observacion_terreno","Verificación en operación real","Categoría","Conforme/observación","Persona–competencia","No","Media"],["version_contenido","Versión del procedimiento enseñado","Texto","Versión","Actividad","No","Media"],["cambio_procedimiento_posterior","Cambio ocurrido después del curso","Booleano","Sí/No","Persona–competencia","No","Alta"]
  ],
  "IST-01": [
    ["caso_id","Identificador pseudonimizado","Identificador","Código","Caso","Sí","Alta"],["fecha_denuncia","Ingreso DIAT/DIEP","Fecha","yyyy-mm-dd","Caso","Sí","Alta"],["tipo_denuncia","Accidente o enfermedad","Categoría","Catálogo","Caso","Sí","Alta"],["fecha_calificacion","Resolución del origen","Fecha","yyyy-mm-dd","Caso","Sí","Alta"],["resultado_calificacion","Laboral, común u otra resolución","Categoría","Catálogo oficial","Caso","Sí","Alta"],["tipo_evento_general","Clase general no clínica","Categoría","Catálogo","Caso","Sí","Media"],["agente","Agente relacionado","Categoría","Catálogo","Caso","Sí","Media"],["mecanismo","Mecanismo del evento","Categoría","Catálogo","Caso","Sí","Media"],["tarea_lugar","Contexto operacional","Identificadores","Códigos","Caso","Sí","Alta"],["gravedad_administrativa","Categoría de gravedad","Ordinal","Escala oficial","Caso","Sí","Alta"],["dias_perdidos","Ausencia asociada","Entero","Días","Caso","Sí","Alta"],["medidas_preventivas","Medidas asociadas a la resolución","Referencia","IDs","Caso","Sí","Media"]
  ],
  "IST-02": [
    ["caso_laboral_activo","Existencia administrativa de caso cubierto","Booleano","Sí/No","Caso","Sí","Media"],["fecha_inicio_cierre","Periodo administrativo","Fechas","yyyy-mm-dd","Caso","Sí","Media"],["estado_reintegro","Estado general de retorno laboral","Categoría","Pendiente/en curso/completo","Caso","Sí","Media"],["indicacion_funcional","Indicación laboral estrictamente pertinente","Categoría","Código funcional","Persona–periodo","Sí","Alta"],["restriccion_funcional","Limitación expresada sin diagnóstico","Categoría","Catálogo funcional","Persona–periodo","Sí","Alta"],["vigencia_restriccion","Periodo autorizado de la medida","Fechas","yyyy-mm-dd","Persona–periodo","Sí","Alta"],["adaptacion_puesto","Adaptación requerida","Categoría","Catálogo","Persona–puesto","Sí","Alta"],["dias_perdidos_agregados","Ausencia consolidada por tarea/agente","Entero","Días","Grupo–periodo","Agregado","Media"],["casos_agregados_tarea","Número de casos sin identidad","Entero","Casos","Tarea–periodo","Agregado","Media"],["seguimiento_reintegro","Estado administrativo del seguimiento","Categoría","Catálogo","Caso","Sí","Media"]
  ],
  "IST-03": [
    ["prescripcion_id","Identificador de medida","Identificador","Código","Prescripción","No","Alta"],["peligro_agente","Origen de la medida","Categoría","Taxonomía","Prescripción","No","Alta"],["tarea_proceso_area","Alcance operacional","Identificadores","Códigos","Prescripción","No","Alta"],["medida_indicada","Control requerido","Texto estructurado","Catálogo + texto","Prescripción","No","Alta"],["jerarquia_control","Nivel preventivo","Categoría","Jerarquía","Prescripción","No","Alta"],["prioridad_criticidad","Importancia y urgencia","Ordinal","Baja/media/alta/crítica","Prescripción","No","Alta"],["fecha_emision","Inicio de obligación","Fecha","yyyy-mm-dd","Prescripción","No","Alta"],["fecha_plazo","Fecha límite","Fecha","yyyy-mm-dd","Prescripción","No","Alta"],["responsable_cumplimiento","Rol responsable","Categoría","Rol","Prescripción","No","Media"],["estado","Pendiente, ejecución, implementada o verificada","Categoría","Catálogo","Prescripción","No","Alta"],["evidencia","Respaldo de implementación","Referencia","URI/ID","Prescripción","Puede contener datos","Media"],["resultado_verificacion","Comprobación de efectividad","Categoría","Efectiva/no efectiva/pendiente","Prescripción","No","Alta"]
  ],
  "IST-04": [
    ["curso_id","Curso o certificación","Identificador","Código","Persona–curso","No","Alta"],["competencia_asociada","Capacidad acreditada","Identificador","Código","Curso","No","Alta"],["peligro_tarea_asociada","Aplicación preventiva","Identificador","Código","Curso","No","Alta"],["fecha_realizacion","Fecha del curso","Fecha","yyyy-mm-dd","Persona–curso","No","Alta"],["resultado","Aprobación","Categoría","Catálogo","Persona–curso","No","Alta"],["fecha_vencimiento","Fin de vigencia","Fecha","yyyy-mm-dd","Persona–curso","No","Alta"],["entidad_emisora","Emisor","Categoría","IST","Curso","No","Media"],["version_contenido","Versión impartida","Texto","Versión","Curso","No","Media"],["componente_practico","Incluye demostración práctica","Booleano","Sí/No","Curso","No","Media"],["requisito_funcion","Rol para el cual se exige","Categoría","Rol","Curso","No","Alta"]
  ],
  "MIX-01": [
    ["agente_factor","Riesgo sujeto a vigilancia","Categoría","Catálogo","Persona–agente","Sí","Alta"],["grupo_exposicion_similar","GES aplicable","Identificador","Código","GES","Agregado","Alta"],["puesto_funcion","Contexto laboral","Identificadores","Códigos","Persona–agente","Sí","Alta"],["inicio_exposicion","Comienzo del periodo expuesto","Fecha","yyyy-mm-dd","Persona–agente","Sí","Alta"],["termino_exposicion","Fin del periodo expuesto","Fecha","yyyy-mm-dd","Persona–agente","Sí","Alta"],["categoria_exposicion","Nivel ambiental o cualitativo","Ordinal","Categoría protocolar","Persona/GES","Sí","Alta"],["incorporado_programa","Ingreso formal a vigilancia","Booleano","Sí/No","Persona–agente","Sí","Alta"],["fecha_ultima_evaluacion","Último control ocupacional","Fecha","yyyy-mm-dd","Persona–agente","Sí","Alta"],["fecha_proxima_evaluacion","Próximo control requerido","Fecha","yyyy-mm-dd","Persona–agente","Sí","Alta"],["evaluacion_pendiente","Control vencido o no realizado","Booleano","Sí/No","Persona–agente","Sí","Alta"],["estado_seguimiento","Estado administrativo","Categoría","Catálogo","Persona–agente","Sí","Alta"],["conclusion_funcional_minima","Conclusión necesaria para gestionar el trabajo","Categoría","Catálogo autorizado","Persona–periodo","Sí","Alta"],["medida_puesto_exposicion","Control o adaptación requerida","Categoría","Código","Persona/GES","Sí","Alta"],["vigencia_medida","Periodo de aplicación","Fechas","yyyy-mm-dd","Persona/GES","Sí","Alta"]
  ],
  "MIX-02": [
    ["investigacion_id","Identificador","Identificador","Código","Investigación","Sí","Alta"],["evento_id","Evento investigado","Identificador","Código","Investigación","Sí","Alta"],["metodologia","Método utilizado","Categoría","Catálogo","Investigación","No","Media"],["tarea_condiciones","Contexto del evento","Identificadores/Texto","Códigos","Investigación","Sí","Alta"],["causas_inmediatas","Causas próximas","Categoría","Taxonomía","Investigación","Sí","Alta"],["causas_basicas","Causas organizacionales","Categoría","Taxonomía","Investigación","Sí","Alta"],["barreras_ausentes","Controles inexistentes","IDs","Control ID","Investigación","No","Alta"],["barreras_fallidas","Controles que no funcionaron","IDs","Control ID","Investigación","No","Alta"],["recomendacion","Cambio recomendado","Texto estructurado","Catálogo + texto","Acción","No","Alta"],["responsable","Rol responsable","Categoría","Rol","Acción","No","Media"],["plazo","Fecha compromiso","Fecha","yyyy-mm-dd","Acción","No","Alta"],["estado_implementacion","Avance de la medida","Categoría","Catálogo","Acción","No","Alta"],["efectividad_verificada","Comprobación posterior","Categoría","Sí/no/pendiente","Acción","No","Alta"]
  ],
  "MIX-03": [
    ["medicion_id","Identificador","Identificador","Código","Medición","No","Alta"],["agente","Agente físico, químico o ergonómico","Categoría","Catálogo","Medición","No","Alta"],["metodo_protocolo","Método aplicado","Categoría","Código/versión","Medición","No","Alta"],["equipo","Equipo de medición","Identificador","Código","Medición","No","Media"],["calibracion","Estado y fecha de calibración","Fecha/Categoría","yyyy-mm-dd","Medición","No","Alta"],["fecha_hora","Momento de la medición","Fecha-hora","ISO 8601","Medición","No","Alta"],["ubicacion","Punto o área","Identificador","Código","Medición","No","Alta"],["puesto_ges","Puesto o GES representado","Identificador","Código","Medición","Agregado","Alta"],["tarea_observada","Actividad durante la medición","Identificador","Código","Medición","No","Alta"],["valor","Resultado numérico","Número","Según agente","Medición","Agregado","Alta"],["unidad","Unidad del resultado","Categoría","dB(A), mg/m³, etc.","Medición","No","Alta"],["duracion_muestra","Tiempo representado","Número","Minutos/horas","Medición","No","Alta"],["limite_referencia","Límite aplicable","Número","Misma unidad","Medición","No","Alta"],["fuente_limite","Norma del límite","Referencia","Norma/URL","Medición","No","Alta"],["incertidumbre","Incertidumbre declarada","Número","% o unidad","Medición","No","Media"],["condiciones_ambientales","Condiciones durante la medición","Texto estructurado","Catálogo","Medición","No","Media"],["controles_activos","Controles presentes durante la muestra","IDs","Control ID","Medición","No","Alta"],["representatividad","Validez para el escenario actual","Ordinal","Alta/media/baja","Medición","No","Alta"]
  ],
  "MIX-04": [
    ["centro_trabajo","Centro evaluado","Identificador","Código","Aplicación","Agregado","Alta"],["unidad_analisis","Grupo válido de reporte","Identificador","Código","Unidad–periodo","Agregado","Alta"],["periodo_aplicacion","Ventana de medición","Fechas","yyyy-mm-dd","Unidad–periodo","Agregado","Alta"],["tasa_respuesta","Participación válida","Número","%","Unidad–periodo","Agregado","Alta"],["dimension","Dimensión CEAL-SM","Categoría","Catálogo oficial","Unidad–periodo","Agregado","Alta"],["nivel_dimension","Nivel agregado de riesgo","Ordinal","Bajo/medio/alto","Unidad–periodo","Agregado","Alta"],["prevalencia","Distribución agregada","Número","%","Unidad–periodo","Agregado","Media"],["nivel_centro","Resultado general","Ordinal","Escala oficial","Centro–periodo","Agregado","Alta"],["medida_acordada","Intervención organizacional","Texto estructurado","Catálogo + texto","Unidad–medida","Agregado","Alta"],["responsable_plazo","Responsable y fecha","Categoría/Fecha","Rol + yyyy-mm-dd","Unidad–medida","Agregado","Alta"],["estado_reevaluacion","Avance y próxima medición","Categoría/Fecha","Estado + fecha","Unidad–medida","Agregado","Alta"]
  ],
  "EXT-01": [
    ["norma_id","Norma o instrucción","Identificador","Código","Norma","No","Alta"],["version","Versión aplicable","Texto","Versión","Norma","No","Alta"],["fecha_publicacion","Publicación","Fecha","yyyy-mm-dd","Norma","No","Media"],["entrada_vigencia","Inicio de exigibilidad","Fecha","yyyy-mm-dd","Norma","No","Alta"],["alcance","Empresa, proceso o tarea afectada","Texto estructurado","Catálogo","Norma–alcance","No","Alta"],["obligacion","Requisito exigible","Texto estructurado","Catálogo + texto","Norma–obligación","No","Alta"],["control_requerido","Control o evidencia exigida","Texto estructurado","Catálogo + texto","Obligación","No","Alta"],["fiscalizacion_id","Visita o revisión","Identificador","Código","Fiscalización","Puede ser reservado","Media"],["hallazgo","Incumplimiento detectado","Categoría/Texto","Catálogo","Fiscalización","Puede ser reservado","Alta"],["gravedad","Nivel del hallazgo","Ordinal","Escala oficial","Hallazgo","No","Alta"],["fecha_plazo","Plazo de subsanación","Fecha","yyyy-mm-dd","Hallazgo","No","Alta"],["estado_cumplimiento","Situación actual","Categoría","Catálogo","Obligación","No","Alta"]
  ],
  "OPS-01": [
    ["tipo_carga","Tipo de operación o carga","Categoría","Catálogo","Tarea–turno","No","Alta"],["peso_carga","Peso total","Número","kg o t","Tarea–turno","No","Alta"],["dimensiones","Dimensiones principales","Números","m","Tarea–turno","No","Alta"],["centro_gravedad","Condición conocida o estimada","Categoría/Número","Código/coordenadas","Tarea–turno","No","Alta"],["metodo_maniobra","Método de izaje o transferencia","Categoría","Catálogo","Tarea–turno","No","Alta"],["equipo_id","Equipo principal","Identificador","Código","Tarea–turno","No","Alta"],["capacidad_nominal","Capacidad del equipo","Número","kg o t","Equipo","No","Alta"],["porcentaje_utilizacion","Carga respecto de capacidad","Número","%","Tarea–equipo","No","Alta"],["mantenimiento_pendiente","Orden crítica abierta","Booleano","Sí/No","Equipo–turno","No","Alta"],["maniobras_simultaneas","Operaciones concurrentes","Entero","Operaciones","Área–turno","No","Alta"],["congestion_area","Nivel de interferencia","Ordinal","Baja/media/alta","Área–turno","No","Alta"],["iluminacion","Nivel o suficiencia","Número/Categoría","lux/estado","Área–turno","No","Alta"],["viento_rafaga","Viento sostenido y máximo","Números","km/h o m/s","Área–turno","No","Alta"],["lluvia","Precipitación","Número/Categoría","mm/estado","Área–turno","No","Media"],["visibilidad","Distancia o condición","Número/Categoría","m/estado","Área–turno","No","Alta"],["estado_superficie","Condición de piso o terreno","Categoría","Catálogo","Área–turno","No","Alta"],["presion_temporal","Atraso o compresión del programa","Número/Categoría","Minutos/estado","Tarea–turno","No","Media"]
  ]
};

const derived = [
  ["EMP-01","horas_ultimas_24h","SUMA de duración efectiva en ventana de 24 h","Fatiga operacional","Predictor","Alta"],["EMP-01","horas_ultimas_48h","SUMA de duración efectiva en 48 h","Fatiga operacional","Predictor","Alta"],["EMP-01","horas_ultimos_7d","SUMA de duración efectiva en 168 h","Fatiga operacional","Predictor","Alta"],["EMP-01","descanso_minimo_horas","MÍNIMO descanso entre turnos recientes","Fatiga operacional","Regla/ predictor","Alta"],["EMP-01","turnos_consecutivos","Conteo sin descanso completo","Fatiga operacional","Predictor","Alta"],["EMP-01","noches_consecutivas","Conteo de noches seguidas","Fatiga operacional","Predictor","Alta"],["EMP-01","cambio_ciclo_circadiano","Indicador de transición día/noche","Fatiga operacional","Predictor","Alta"],["EMP-01","brecha_dotacion_por_rol","Requeridos menos disponibles compatibles","Competencia colectiva","Regla/ predictor","Alta"],["EMP-01","porcentaje_cuadrilla_nueva","Personas con baja experiencia / total","Competencia colectiva","Predictor","Media"],["EMP-01","estabilidad_cuadrilla","Miembros con operaciones conjuntas / total","Competencia colectiva","Predictor","Media"],
  ["EMP-02","criticidad_tarea","Combinación documentada de consecuencia y exposición","Criticidad intrínseca","Predictor","Alta"],["EMP-02","peligros_criticos_count","Conteo de peligros con consecuencia grave/fatal","Criticidad intrínseca","Predictor","Alta"],["EMP-02","dependencia_administrativos","Controles administrativos / controles totales","Efectividad de controles","Predictor","Alta"],["EMP-02","dependencia_epp","Controles EPP / controles totales","Efectividad de controles","Predictor","Alta"],["EMP-02","dias_desde_revision","Fecha turno menos última revisión","Calidad/incertidumbre","Predictor","Alta"],["EMP-02","cambio_sin_revision","Cambio operacional y matriz no actualizada","Calidad/incertidumbre","Regla","Alta"],["EMP-02","cobertura_controles_criticos","Controles críticos definidos / requeridos","Efectividad de controles","Predictor","Alta"],
  ["EMP-03","tasa_eventos_10000h","Eventos / horas expuestas × 10.000","Historial contextual","Predictor agregado","Alta"],["EMP-03","dias_desde_evento_similar","Recencia por tarea–mecanismo","Historial contextual","Predictor agregado","Media"],["EMP-03","recurrencia_causa","Eventos con misma causa en ventana","Historial contextual","Predictor agregado","Alta"],["EMP-03","fallas_barrera_critica","Frecuencia de falla por control","Efectividad de controles","Predictor agregado","Alta"],["EMP-03","acciones_vencidas_pct","Acciones vencidas / acciones abiertas","Efectividad de controles","Predictor","Alta"],["EMP-03","eventos_alto_potencial","Conteo de sucesos con potencial grave/fatal","Resultado","Etiqueta auxiliar","Alta"],
  ["EMP-04","controles_criticos_verificados_pct","Conformes verificados / requeridos","Efectividad de controles","Predictor","Alta"],["EMP-04","hallazgos_criticos_abiertos","Conteo activo al momento del turno","Efectividad de controles","Regla/ predictor","Alta"],["EMP-04","dias_atraso_promedio","Promedio de atraso de acciones","Efectividad de controles","Predictor","Media"],["EMP-04","tasa_reincidencia","Hallazgos repetidos / hallazgos totales","Efectividad de controles","Predictor","Alta"],["EMP-04","dias_desde_inspeccion","Antigüedad de última verificación","Calidad/incertidumbre","Predictor","Alta"],["EMP-04","control_confidence_score","Cobertura, recencia, cierre y reincidencia","Efectividad de controles","Predictor explicable","Alta"],
  ["EMP-05","cobertura_competencias_rol","Personas competentes / requeridas por rol","Competencia colectiva","Regla/ predictor","Alta"],["EMP-05","certificaciones_vencidas","Conteo en funciones asignadas","Competencia colectiva","Regla","Alta"],["EMP-05","dias_hasta_vencimiento_min","Menor vigencia dentro de la cuadrilla","Competencia colectiva","Predictor","Media"],["EMP-05","procedimiento_posterior_curso","Cambio no cubierto por capacitación","Competencia colectiva","Regla/ predictor","Alta"],
  ["IST-01","tasa_accidentabilidad","Accidentados / dotación × 100","Resultado","Indicador agregado","Alta"],["IST-01","tasa_frecuencia","Lesionados / horas trabajadas × 1.000.000","Resultado","Indicador agregado","Alta"],["IST-01","tasa_gravedad","Días perdidos / horas trabajadas × 1.000.000","Resultado","Indicador agregado","Alta"],["IST-01","etiqueta_evento_laboral","Calificación laboral confirmada","Resultado","Etiqueta entrenamiento","Alta"],
  ["IST-03","prescripciones_criticas_vencidas","Conteo crítico fuera de plazo","Efectividad de controles","Regla dura","Alta"],["IST-03","cumplimiento_prescripciones_pct","Verificadas / emitidas aplicables","Efectividad de controles","Predictor","Alta"],["IST-03","dias_atraso_max","Mayor atraso aplicable al escenario","Efectividad de controles","Regla/ predictor","Alta"],["IST-03","reiteracion_prescripcion","Número de emisiones equivalentes","Efectividad de controles","Predictor","Alta"],
  ["IST-04","cobertura_certificacion_ist","Vigentes / requeridas","Competencia colectiva","Predictor","Alta"],["IST-04","funciones_sin_respaldo","Roles críticos sin certificación aplicable","Competencia colectiva","Regla","Alta"],
  ["MIX-01","expuestos_incorporados_pct","Expuestos incorporados / nómina expuesta","Exposición","Predictor agregado","Alta"],["MIX-01","evaluaciones_vencidas_pct","Pendientes vencidas / personas en vigilancia","Exposición","Regla/ predictor","Alta"],["MIX-01","tiempo_exposicion_acumulado","Duración acumulada por agente","Exposición","Predictor","Alta"],["MIX-01","brecha_nomina_vigilancia","Expuestos no incorporados","Exposición","Regla","Alta"],
  ["MIX-02","similitud_accidentes_previos","Coincidencia tarea–agente–mecanismo–barrera","Historial contextual","Predictor agregado","Media"],["MIX-02","causas_recurrentes","Frecuencia por taxonomía","Historial contextual","Predictor agregado","Alta"],["MIX-02","acciones_sin_verificacion","Acciones cerradas sin prueba de efectividad","Efectividad de controles","Predictor","Alta"],
  ["MIX-03","razon_exposicion_limite","Valor medido / límite aplicable","Exposición","Regla/ predictor","Alta"],["MIX-03","porcentaje_jornada_expuesta","Duración expuesta / duración jornada","Exposición","Predictor","Alta"],["MIX-03","dias_desde_medicion","Antigüedad del antecedente","Calidad/incertidumbre","Predictor","Alta"],["MIX-03","confianza_medicion","Representatividad, calibración e incertidumbre","Calidad/incertidumbre","Predictor","Alta"],
  ["MIX-04","nivel_psicosocial_unidad","Nivel agregado por dimensión y unidad válida","Entorno organizacional","Predictor agregado","Alta"],["MIX-04","medidas_psicosociales_vencidas","Medidas fuera de plazo","Entorno organizacional","Predictor agregado","Alta"],["MIX-04","participacion_valida","Tasa de respuesta y validez del reporte","Calidad/incertidumbre","Control de calidad","Alta"],
  ["EXT-01","obligaciones_incumplidas","Conteo aplicable al escenario","Cumplimiento","Regla dura","Alta"],["EXT-01","hallazgos_graves_abiertos","Fiscalizaciones graves sin cierre","Cumplimiento","Regla dura","Alta"],["EXT-01","norma_desactualizada","Regla interna basada en versión no vigente","Calidad/incertidumbre","Regla","Alta"],
  ["OPS-01","utilizacion_capacidad_pct","Peso operativo / capacidad nominal","Criticidad intrínseca","Regla/ predictor","Alta"],["OPS-01","entorno_fuera_limite","Viento, visibilidad u otra condición excedida","Entorno","Regla dura","Alta"],["OPS-01","simultaneidad_operacional","Número ponderado de interferencias","Entorno","Predictor","Alta"],["OPS-01","presion_temporal_score","Atraso, ventanas y replanificaciones","Entorno organizacional","Predictor","Media"]
];

title(summary, "Datos para un modelo de riesgo operacional", "Mapa de fuentes, campos, variables derivadas y resguardos para evaluar escenarios cuadrilla–tarea–turno.", "H");
summary.getRange("A4:H4").merge();
summary.getRange("A4").values = [["Principio rector: evaluar el escenario operacional, no clasificar a la persona como riesgosa."]];
summary.getRange("A4").format = { fill: paleAmber, font: { bold: true, color: amber, size: 12 }, rowHeight: 28, verticalAlignment: "center" };
summary.getRange("A6:B6").values = [["Procedencia","Conjuntos"]];
summary.getRange("A7:A11").values = [["Empleador"],["IST"],["Mixta"],["Externa"],["Total"]];
summary.getRange("B7:B10").formulas = [["=COUNTIF('Fuentes'!$B$5:$B$18,A7)"],["=COUNTIF('Fuentes'!$B$5:$B$18,A8)"],["=COUNTIF('Fuentes'!$B$5:$B$18,A9)"],["=COUNTIF('Fuentes'!$B$5:$B$18,A10)"]];
summary.getRange("B11").formulas = [["=SUM(B7:B10)"]];
tableHeader(summary.getRange("A6:B6")); bodyFormat(summary.getRange("A7:B11"));
summary.getRange("D6:H6").merge(); summary.getRange("D6").values = [["Resultado que debería estimarse para el próximo turno"]]; tableHeader(summary.getRange("D6:H6"));
summary.getRange("D7:H10").merge(true);
summary.getRange("D7:D10").values = [["1. Probabilidad de incidente o suceso de alto potencial."],["2. Consecuencia potencial máxima."],["3. Probabilidad de ausencia o falla de controles críticos."],["4. Nivel de incertidumbre por datos incompletos o vencidos."]];
bodyFormat(summary.getRange("D7:H10")); summary.getRange("D7:H10").format.rowHeight = 24;
summary.getRange("A13:H13").merge(); summary.getRange("A13").values = [["Dimensiones recomendadas para la primera versión"]]; tableHeader(summary.getRange("A13:H13"));
summary.getRange("A14:H20").values = [
  ["Dimensión","Pregunta","Variables principales","Naturaleza","Reglas duras","Uso de datos personales","Prioridad","Observación"],
  ["Criticidad intrínseca","¿Qué podría ocurrir y con qué consecuencia?","Carga, energía, altura, complejidad, peligros críticos","Escenario","Sí","No","Alta","No cambia por la identidad de la persona."],
  ["Exposición","¿Cuánto, con qué frecuencia y a cuántas personas?","Duración, frecuencia, razón exposición/límite, GES","Escenario/grupo","Sí","Sólo exposición necesaria","Alta","Separar exposición de condición de salud."],
  ["Fatiga operacional","¿Existe carga horaria o alteración de descanso?","Horas 24/48/168 h, descanso, noches y cambios de turno","Persona–turno","Sí","Pseudonimizado","Alta","No inferir diagnósticos ni estados clínicos."],
  ["Competencia colectiva","¿La cuadrilla cubre todos los roles críticos?","Vigencia, experiencia en tarea y cobertura por rol","Cuadrilla","Sí","Pseudonimizado","Alta","Evaluar cobertura, no etiquetar personas."],
  ["Entorno","¿Las condiciones aumentan la complejidad?","Viento, iluminación, visibilidad, congestión y horario","Área–turno","Sí","No","Alta","Debe provenir de fuentes fechadas."],
  ["Efectividad de controles","¿Las barreras existen y funcionan?","Inspecciones, hallazgos, prescripciones y verificación","Control–escenario","Sí","No","Crítica","Dimensión que no debe omitirse."]
];
tableHeader(summary.getRange("A14:H14")); bodyFormat(summary.getRange("A15:H20"));
summary.getRange("A22:H22").merge(); summary.getRange("A22").values = [["Modelo sugerido: reglas duras → puntaje explicable → modelo estadístico calibrado, siempre con revisión profesional."]];
summary.getRange("A22").format = { fill: paleTeal, font: { color: teal, bold: true, size: 11 }, rowHeight: 28, wrapText: true };
summary.getRange("A24:H26").merge(true); summary.getRange("A24:A26").values = [["Marco: Ley N.º 16.744 — https://www.bcn.cl/leychile/navegar?i=28650&t=0"],["Gestión preventiva: Decreto Supremo N.º 44 — https://www.bcn.cl/leychile/navegar?idNorma=1205298"],["Confidencialidad CEAL-SM/SUSESO — https://cealsm.suseso.cl/Manual_Metodo_Cuestionario_CEAL_vigente.pdf"]];
summary.getRange("A24:H26").format = { fill: paleGray, font: { color: gray, size: 9 }, wrapText: true };
const summaryWidths = [22,18,34,18,20,24,14,32]; summaryWidths.forEach((w,i)=>summary.getRangeByIndexes(0,i,1,1).format.columnWidth=w); summary.freezePanes.freezeRows(4);

title(sourceSheet, "Fuentes y función dentro del modelo", "Los 14 conjuntos identificados, más su uso correcto, granularidad y principal cautela.", "L");
const sourceHeaders = ["ID","Procedencia","Conjunto","Productor","Granularidad","Información base","Uso preventivo","Periodicidad","Acceso","Rol en modelo","Cautela","Fuente normativa"];
sourceSheet.getRange("A4:L4").values = [sourceHeaders];
const sourceRows = sources.map(row => [...row, row[0].startsWith("MIX-04") ? "https://cealsm.suseso.cl/Manual_Metodo_Cuestionario_CEAL_vigente.pdf" : "https://www.bcn.cl/leychile/navegar?idNorma=1205298"]);
sourceSheet.getRange(`A5:L${4 + sourceRows.length}`).values = sourceRows;
tableHeader(sourceSheet.getRange("A4:L4")); bodyFormat(sourceSheet.getRange(`A5:L${4 + sourceRows.length}`));
sourceSheet.tables.add(`A4:L${4 + sourceRows.length}`, true, "FuentesModelo").style = "TableStyleMedium2";
sourceSheet.freezePanes.freezeRows(4); sourceSheet.freezePanes.freezeColumns(3);
const sourceWidths = [11,13,30,25,21,38,34,17,14,24,38,42]; sourceWidths.forEach((w,i)=>sourceSheet.getRangeByIndexes(0,i,1,1).format.columnWidth=w);
sourceSheet.getRange("B5:B18").conditionalFormats.add("containsText", { text: "Empleador", format: { fill: paleTeal, font: { color: teal, bold: true } } });
sourceSheet.getRange("B5:B18").conditionalFormats.add("containsText", { text: "IST", format: { fill: paleBlue, font: { color: blue, bold: true } } });
sourceSheet.getRange("B5:B18").conditionalFormats.add("containsText", { text: "Mixta", format: { fill: paleAmber, font: { color: amber, bold: true } } });
sourceSheet.getRange("I5:I18").conditionalFormats.add("containsText", { text: "Restringido", format: { fill: paleRed, font: { color: red, bold: true } } });

title(fieldsSheet, "Diccionario de campos específicos", "Una fila por dato requerido. OPS-01 agrupa información operacional adicional indispensable.", "J");
const fieldHeaders = ["Set ID","Procedencia","Conjunto","Campo","Definición","Tipo","Unidad o catálogo","Granularidad","Sensibilidad","Prioridad"];
fieldsSheet.getRange("A4:J4").values = [fieldHeaders];
const sourceMap = Object.fromEntries(sources.map(r=>[r[0],{owner:r[1],name:r[2]}]));
sourceMap["OPS-01"] = {owner:"Empleador/Externa",name:"Contexto operacional y ambiental"};
const fieldRows = Object.entries(fieldGroups).flatMap(([id, rows]) => rows.map(r => [id,sourceMap[id].owner,sourceMap[id].name,...r]));
fieldsSheet.getRange(`A5:J${4+fieldRows.length}`).values = fieldRows;
tableHeader(fieldsSheet.getRange("A4:J4")); bodyFormat(fieldsSheet.getRange(`A5:J${4+fieldRows.length}`));
fieldsSheet.tables.add(`A4:J${4+fieldRows.length}`, true, "CamposModelo").style = "TableStyleMedium2";
fieldsSheet.freezePanes.freezeRows(4); fieldsSheet.freezePanes.freezeColumns(4);
[11,15,29,29,42,15,20,22,18,14].forEach((w,i)=>fieldsSheet.getRangeByIndexes(0,i,1,1).format.columnWidth=w);
fieldsSheet.getRange(`I5:I${4+fieldRows.length}`).conditionalFormats.add("containsText", { text: "Sí", format: { fill: paleRed, font: { color: red } } });
fieldsSheet.getRange(`J5:J${4+fieldRows.length}`).conditionalFormats.add("containsText", { text: "Alta", format: { fill: paleTeal, font: { color: teal, bold: true } } });

title(derivedSheet, "Variables derivadas propuestas", "Indicadores calculados a partir de los campos brutos; deben poder auditarse y reproducirse.", "G");
derivedSheet.getRange("A4:G4").values = [["Set ID","Conjunto","Variable","Cálculo conceptual","Dimensión","Uso","Prioridad"]];
const derivedRows = derived.map(r=>[r[0],sourceMap[r[0]]?.name ?? "Contexto operacional y ambiental",...r.slice(1)]);
derivedSheet.getRange(`A5:G${4+derivedRows.length}`).values = derivedRows;
tableHeader(derivedSheet.getRange("A4:G4")); bodyFormat(derivedSheet.getRange(`A5:G${4+derivedRows.length}`));
derivedSheet.tables.add(`A4:G${4+derivedRows.length}`, true, "VariablesDerivadas").style = "TableStyleMedium2";
derivedSheet.freezePanes.freezeRows(4); derivedSheet.freezePanes.freezeColumns(3);
[11,30,29,43,24,22,13].forEach((w,i)=>derivedSheet.getRangeByIndexes(0,i,1,1).format.columnWidth=w);
derivedSheet.getRange(`F5:F${4+derivedRows.length}`).conditionalFormats.add("containsText", { text: "Regla", format: { fill: paleRed, font: { color: red, bold: true } } });

title(mvp, "Diseño mínimo viable del modelo", "Qué se puede construir primero, con trazabilidad y sin depender de información clínica.", "H");
mvp.getRange("A4:H4").values = [["Capa","Objetivo","Entradas mínimas","Salida","Tratamiento","¿Bloquea?","Validación","Prioridad"]];
mvp.getRange("A5:H11").values = [
  ["1. Reglas duras","Detectar condiciones incompatibles","Habilitaciones, dotación crítica, límites ambientales, prescripciones y controles críticos","Alerta obligatoria con causa","Regla explícita y versionada","Puede impedir autorización según norma/procedimiento","Revisión experta y pruebas por regla","Primera"],
  ["2. Puntaje explicable","Ordenar escenarios que requieren atención","Seis dimensiones normalizadas y calidad del dato","0–100 + contribución por dimensión","Ponderadores documentados","No; orienta revisión","Casos retrospectivos + panel experto","Primera"],
  ["3. Modelo estadístico","Calibrar probabilidades con historia real","Fotografías preturno + eventos + horas de exposición","Probabilidad calibrada por horizonte","Modelo interpretable inicialmente","No","Validación temporal y externa","Posterior"],
  ["Objetivo A","Anticipar evento relevante","Datos disponibles antes del turno","Probabilidad de evento","Binaria calibrada","No","Sensibilidad, precisión y calibración","Alta"],
  ["Objetivo B","Dimensionar consecuencia potencial","Peligros, energía, exposición y barreras","Menor/seria/grave/fatal","Clasificación ordinal","No","Matriz de confusión ponderada","Alta"],
  ["Objetivo C","Anticipar falla de control crítico","Inspecciones, reincidencia y acciones","Probabilidad de falla/ausencia","Binaria por control","Puede activar regla","Validación por observación en terreno","Alta"],
  ["Objetivo D","Expresar incertidumbre","Antigüedad, ausencia y representatividad","Alta/media/baja","Regla de calidad","Puede exigir revisión","Cobertura y estabilidad","Alta"]
];
tableHeader(mvp.getRange("A4:H4")); bodyFormat(mvp.getRange("A5:H11"));
mvp.getRange("A13:H13").merge(); mvp.getRange("A13").values = [["Definición recomendada del resultado compuesto"]]; tableHeader(mvp.getRange("A13:H13"));
mvp.getRange("A14:H14").merge(); mvp.getRange("A14").values = [["evento_relevante = accidente laboral OR incidente de alto potencial OR falla de control crítico OR detención preventiva justificada"]];
mvp.getRange("A14").format = { fill: paleTeal, font: { color: teal, bold: true, size: 11 }, rowHeight: 30, wrapText: true };
mvp.getRange("A16:H20").values = [
  ["Principio","Aplicación","Razón","Riesgo evitado","Responsable","Evidencia","Frecuencia","Estado sugerido"],
  ["Fotografía preturno","Congelar entradas en t0","Evita usar información posterior","Fuga de información","Data/Prevención","Snapshot versionado","Cada turno","Obligatorio"],
  ["Validación temporal","Entrenar en pasado y probar en futuro","Simula uso real","Sobreajuste","Equipo analítico","Reporte de validación","Cada versión","Obligatorio"],
  ["Calibración","Comparar probabilidad predicha y observada","Hace interpretable el riesgo","Probabilidades engañosas","Equipo analítico","Curva/Brier score","Cada versión","Obligatorio"],
  ["Revisión profesional","Persona responsable confirma decisión","Preserva juicio preventivo","Automatización indebida","Prevención/Operaciones","Registro de decisión","Cada alerta","Obligatorio"]
];
tableHeader(mvp.getRange("A16:H16")); bodyFormat(mvp.getRange("A17:H20"));
[22,34,36,25,24,25,17,18].forEach((w,i)=>mvp.getRangeByIndexes(0,i,1,1).format.columnWidth=w);
mvp.freezePanes.freezeRows(4);

title(privacy, "Reglas, privacidad y límites de uso", "Separación entre reglas preventivas obligatorias, datos permitidos y datos que no deben alimentar el puntaje.", "H");
privacy.getRange("A4:H4").values = [["Tipo","Elemento","Dato permitido","Dato excluido","Acción del sistema","Nivel","Justificación","Fuente"]];
privacy.getRange("A5:H17").values = [
  ["Regla dura","Habilitación obligatoria","Estado y vigencia","Notas personales","Alertar/no autorizar según procedimiento","Crítico","Requisito no compensable","Norma/procedimiento"],
  ["Regla dura","Dotación de rol crítico","Requeridos y disponibles compatibles","Motivos personales de ausencia","Alertar brecha","Crítico","Control operacional","Matriz/procedimiento"],
  ["Regla dura","Límite ambiental","Valor, unidad, límite y vigencia","Datos clínicos","Alertar/detener según protocolo","Crítico","Exposición objetiva","Protocolo/norma"],
  ["Regla dura","Prescripción vencida","Medida, plazo y verificación","Antecedentes médicos del caso","Escalar cumplimiento","Crítico","Obligación preventiva","IST"],
  ["Regla dura","Control crítico no verificado","Estado y evidencia","Identidad innecesaria","Exigir verificación","Crítico","Barrera indispensable","Matriz/inspección"],
  ["Privacidad","Atención médica","Estado administrativo o adaptación funcional mínima","Diagnóstico, tratamiento, medicamentos y ficha clínica","Restringir acceso","Restringido","Dato sensible y confidencial","SUSESO"],
  ["Privacidad","Vigilancia de salud","Agente, incorporación, fechas y medida laboral","Resultados médicos detallados","Usar cumplimiento y exposición","Restringido","Minimización","DS 44/SUSESO"],
  ["Privacidad","CEAL-SM","Unidad válida, nivel agregado y medidas","Respuestas o inferencias individuales","Sólo reporte agregado","Agregado","Anonimato y confidencialidad","CEAL-SM/SUSESO"],
  ["Equidad","Sexo","Uso en auditoría de desempeño y exposición","Uso automático para aumentar riesgo personal","Monitorear sesgo","Restringido","Perspectiva de género sin discriminación","DS 44"],
  ["Equidad","Tipo de contrato","Cobertura y análisis de brechas","Penalización directa","Auditar diferencias","Restringido","Evitar proxy de vulnerabilidad","Gobernanza"],
  ["Conducta prohibida","Historial individual de accidentes","No usar como predictor personal","Conteo personal para selección","Bloquear variable","Prohibido","Evitar culpabilización","Gobernanza"],
  ["Conducta prohibida","Salud mental individual","Ninguno para puntaje operacional","Respuesta, diagnóstico o inferencia","Bloquear y auditar","Prohibido","No clínico y no vigilancia personal","CEAL-SM/SUSESO"],
  ["Gobernanza","Decisión automática","Recomendación explicada","Bloqueo opaco sin norma","Exigir responsable humano","Obligatorio","Rendición de cuentas","Política del modelo"]
];
tableHeader(privacy.getRange("A4:H4")); bodyFormat(privacy.getRange("A5:H17"));
privacy.tables.add("A4:H17", true, "ReglasPrivacidad").style = "TableStyleMedium2";
privacy.getRange("F5:F17").conditionalFormats.add("containsText", { text: "Crítico", format: { fill: paleRed, font: { color: red, bold: true } } });
privacy.getRange("F5:F17").conditionalFormats.add("containsText", { text: "Prohibido", format: { fill: "#E9C6C2", font: { color: "#7D302B", bold: true } } });
[20,28,35,38,30,15,35,29].forEach((w,i)=>privacy.getRangeByIndexes(0,i,1,1).format.columnWidth=w);
privacy.freezePanes.freezeRows(4);

title(quality, "Llaves, trazabilidad y controles de calidad", "Estructura mínima para relacionar conjuntos y saber si un dato es utilizable antes de cada turno.", "G");
quality.getRange("A4:G4").values = [["Campo transversal","Definición","Tipo","Ejemplo","Obligatorio","Control de calidad","Uso"]];
quality.getRange("A5:G20").values = [
  ["empresa_id","Entidad empleadora","ID","EMP001","Sí","No nulo y catálogo vigente","Segregación"],["centro_trabajo_id","Terminal, planta o faena","ID","CT_VALPO","Sí","Pertenece a empresa","Contexto"],["area_id","Muelle, patio o bodega","ID","MUELLE_1","Sí","Catálogo espacial","Contexto"],["proceso_id","Proceso productivo","ID","DESCARGA","Sí","Catálogo vigente","Relación causal"],["tarea_id","Tarea específica","ID","IZAJE_001","Sí","Relacionada con matriz","Unidad de riesgo"],["vector_id","Operación o carga","ID","NAVE_EOLICA","Según caso","Catálogo operacional","Criticidad"],["turno_id","Ventana de evaluación","ID","2026-07-16-B","Sí","Inicio/fin coherentes","Horizonte"],["cuadrilla_id","Composición colectiva","ID","NE-B-01","Sí","Miembros vigentes en t0","Unidad de riesgo"],["trabajador_id_pseudo","Vínculo sin exponer identidad","ID","P_9842","Cuando se requiere","Pseudonimización estable","Vigencias"],["fecha_hora_evento","Momento efectivo","Fecha-hora","2026-07-16T14:00","Sí","No futura respecto del registro","Temporalidad"],["fecha_hora_registro","Ingreso al sistema","Fecha-hora","2026-07-16T13:45","Sí","Medir latencia","Calidad"],["vigente_desde","Inicio de validez","Fecha","2026-01-01","Sí","Menor o igual a vigencia fin","Vigencia"],["vigente_hasta","Fin de validez","Fecha","2026-12-31","Según dato","No anterior a inicio","Vigencia"],["fuente","Origen del antecedente","Categoría","IST","Sí","Catálogo controlado","Trazabilidad"],["calidad_dato","Completo, parcial, estimado o no validado","Categoría","Completo","Sí","Regla de asignación","Incertidumbre"],["responsable_validacion","Rol que confirma","Categoría","Prevencionista","Sí","Rol autorizado","Gobernanza"]
];
tableHeader(quality.getRange("A4:G4")); bodyFormat(quality.getRange("A5:G20"));
quality.getRange("A22:G22").values = [["Chequeo","Fórmula conceptual","Resultado esperado","Acción si falla","Frecuencia","Responsable","Severidad"]];
quality.getRange("A23:G31").values = [
  ["Completitud","Campos obligatorios presentes","100%","Marcar incertidumbre o impedir cálculo","Cada snapshot","Data owner","Alta"],["Vigencia","t0 dentro de vigencia","Verdadero","No usar antecedente vencido","Cada snapshot","Sistema","Alta"],["Temporalidad","dato disponible antes de t0","Verdadero","Excluir predictor","Entrenamiento y operación","Equipo analítico","Crítica"],["Consistencia","IDs relacionados existen","100%","Enviar a conciliación","Diaria","Data steward","Alta"],["Unidad","Valor y límite comparten unidad","Verdadero","Bloquear razón de exposición","Cada medición","Higiene","Crítica"],["Representatividad","Medición representa tarea actual","Alta/media","Aumentar incertidumbre","Cada uso","Especialista","Alta"],["Duplicados","Evento/registro único","0 duplicados","Deduplicar con auditoría","Diaria","Data steward","Media"],["Latencia","registro - evento bajo SLA","Dentro SLA","Marcar dato tardío","Cada carga","Fuente","Media"],["Deriva","Distribución estable frente a referencia","Dentro umbral","Revisar modelo y proceso","Mensual","Equipo analítico","Alta"]
  ];
tableHeader(quality.getRange("A22:G22")); bodyFormat(quality.getRange("A23:G31"));
[24,40,20,25,18,30,22].forEach((w,i)=>quality.getRangeByIndexes(0,i,1,1).format.columnWidth=w);
quality.freezePanes.freezeRows(4);

title(methodology, "Metodología de desarrollo y validación", "Secuencia recomendada para pasar desde una matriz experta hacia un modelo calibrado y gobernado.", "H");
methodology.getRange("A4:H4").values = [["Etapa","Pregunta","Actividad","Entregable","Métrica","Criterio de avance","Riesgo","Mitigación"]];
methodology.getRange("A5:H15").values = [
  ["1. Definir unidad","¿Qué se evalúa?","Fijar cuadrilla–tarea–turno–área","Contrato de datos","Cobertura de IDs","≥95% de turnos vinculables","Mezclar granularidades","Modelo dimensional"],
  ["2. Definir horizonte","¿Cuándo debe anticipar?","Congelar snapshot antes del turno","t0 documentado","Latencia","Datos disponibles antes de decisión","Fuga de información","Time-stamping"],
  ["3. Definir resultado","¿Qué evento cuenta?","Combinar lesión, alto potencial y falla crítica","Diccionario de etiquetas","Consistencia interevaluador","Acuerdo experto suficiente","Etiqueta rara o sesgada","Comité de revisión"],
  ["4. Reglas duras","¿Qué no admite compensación?","Codificar obligaciones y límites","Catálogo versionado","Cobertura de reglas","100% casos críticos probados","Omisión normativa","Pruebas unitarias"],
  ["5. Puntaje experto","¿Qué explica la alerta?","Normalizar seis dimensiones","Scorecard explicable","Concordancia experta","Utilidad en piloto","Ponderación arbitraria","Calibración y revisión"],
  ["6. Piloto sombra","¿Qué habría alertado?","Ejecutar sin intervenir decisiones","Registro de alertas","Precisión, sensibilidad, carga","Carga operativa aceptable","Fatiga de alertas","Umbrales por acción"],
  ["7. Modelo estadístico","¿Mejora la estimación?","Entrenar modelo interpretable","Probabilidad calibrada","Brier/AUC-PR/calibración","Supera baseline","Sobreajuste","Regularización"],
  ["8. Validación temporal","¿Funciona en el futuro?","Separar periodos de entrenamiento y prueba","Reporte temporal","Calibración futura","Estabilidad por periodo","Deriva","Monitoreo"],
  ["9. Validación externa","¿Generaliza?","Probar otra área/faena","Reporte externo","Desempeño por centro","Desempeño aceptable","Contexto distinto","Recalibración"],
  ["10. Equidad","¿Afecta desigualmente?","Comparar alertas y errores por subgrupos","Informe de equidad","FPR/FNR/calibración","Sin brechas injustificadas","Discriminación","Retirar proxies"],
  ["11. Operación gobernada","¿Quién decide?","Registrar recomendación, decisión y motivo","Bitácora auditable","Overrides y resultados","Revisión periódica","Automatización opaca","Responsable humano"]
];
tableHeader(methodology.getRange("A4:H4")); bodyFormat(methodology.getRange("A5:H15"));
methodology.getRange("A17:H17").merge(); methodology.getRange("A17").values = [["Métricas recomendadas"]]; tableHeader(methodology.getRange("A17:H17"));
methodology.getRange("A18:H23").values = [
  ["Métrica","Qué mide","Por qué importa","Nivel","Periodicidad","Umbral inicial","Limitación","Acción"],
  ["Sensibilidad alto riesgo","Proporción de eventos relevantes alertados","No omitir escenarios críticos","Modelo","Mensual","Definir con expertos","Puede elevar falsas alertas","Ajustar umbral"],
  ["Precisión de alertas","Alertas con evento/precursor","Controla fatiga operativa","Modelo","Mensual","Baseline + mejora","Eventos raros","Segmentar acciones"],
  ["Brier score","Error de probabilidad","Evalúa calibración","Modelo","Por versión","Menor que baseline","Depende prevalencia","Recalibrar"],
  ["Falsos positivos por 100 turnos","Carga innecesaria","Mide costo operacional","Operación","Semanal","Acordado en piloto","No mide gravedad","Revisar causas"],
  ["FNR por subgrupo","Eventos omitidos por grupo","Audita equidad","Gobernanza","Trimestral","Sin brecha material","Muestras pequeñas","Agrupar periodos"]
];
tableHeader(methodology.getRange("A18:H18")); bodyFormat(methodology.getRange("A19:H23"));
[22,30,40,25,24,25,28,30].forEach((w,i)=>methodology.getRangeByIndexes(0,i,1,1).format.columnWidth=w);
methodology.freezePanes.freezeRows(4);

for (const sheet of [summary, sourceSheet, fieldsSheet, derivedSheet, mvp, privacy, quality, methodology]) {
  const used = sheet.getUsedRange();
  used.format.font.name = "Aptos";
  used.format.verticalAlignment = "top";
}

const inspections = [];
for (const [sheetName, range] of [["Resumen","A1:H26"],["Fuentes","A1:L18"],["Campos del Modelo",`A1:J${4+fieldRows.length}`],["Variables Derivadas",`A1:G${4+derivedRows.length}`],["Modelo MVP","A1:H20"],["Reglas y Privacidad","A1:H17"],["Llaves y Calidad","A1:G31"],["Metodología","A1:H23"]]) {
  const check = await wb.inspect({ kind: "table", range: `${sheetName}!${range.split("!").pop()}`, include: "values,formulas", tableMaxRows: 6, tableMaxCols: 12, maxChars: 3000 });
  inspections.push({ sheetName, ok: Boolean(check.ndjson) });
  const preview = await wb.render({ sheetName, autoCrop: "all", scale: 1, format: "png" });
  await fs.writeFile(`${outputDir}/preview_${sheetName.replaceAll(" ", "_")}.png`, new Uint8Array(await preview.arrayBuffer()));
}

const errors = await wb.inspect({ kind: "match", searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A", options: { useRegex: true, maxResults: 300 }, summary: "final formula error scan" });
const xlsx = await SpreadsheetFile.exportXlsx(wb);
const outputPath = `${outputDir}/Modelo_Datos_Riesgo_Operacional.xlsx`;
await xlsx.save(outputPath);
console.log(JSON.stringify({ outputPath, sheets: inspections, formulaErrors: errors.ndjson, counts: { sources: sourceRows.length, fields: fieldRows.length, derived: derivedRows.length } }, null, 2));
