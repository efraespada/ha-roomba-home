# Correcciones de la auditoría UI/UX de 0.107.0

Auditoría y propuesta del 30 de noviembre de 2026. Las correcciones se publican en
0.108.0. La comprobación del panel instalado se registra por separado en Validación.
Los recorridos de acciones se prueban con respuestas sintéticas y los componentes
reales de las tarjetas. No se envían órdenes a robots físicos.

La tarjeta conserva el mapa, los banners independientes de error y mantenimiento
y los indicadores visibles de la base. La jerarquía es estado → avisos → mapa →
base → controles → navegación. El selector muestra el plan antes del inicio y se
sustituye por los mandos durante una misión. Gonk conserva sus mandos sin mapa.
Los detalles técnicos del historial siguen siendo desplegables.

```text
Aida                           100 %
En la base · Requiere atención

[ Error 517 · Ver ayuda            > ]
[ Limpieza pendiente · Ver guía    > ]
[ Planta principal                > ]
[        Vista previa del mapa      ]
Agua limpia     Agua sucia     Bolsa
Sin avisos      Sin avisos     Sin avisos

[Rutina seleccionada: Normal       ▾]
Cocina → Salón · Aspirar y fregar
Orden indicado · Aprox. 47 min
[         Iniciar limpieza          ]
Revisa el error antes de iniciar.

Mapa    Rutinas    Historial    Ajustes
Mantenimiento          1 tarea pendiente
```

## Matriz de los 19 hallazgos

| ID | Problema observado en 0.107.0 | Cambio aplicado | Verificación observable |
|---|---|---|---|
| F01 | Iniciar la última elección no explicaba destinos ni ajustes; se podía confundir con la última ejecución. | Plan con nombres disponibles, modos, orden y estimación; documentación explícita de la última selección local. | Elegir una rutina muestra el plan sin despachar; iniciar envía exactamente su ID. Pruebas de presentación y fixture. |
| F02 | La tarjeta Max no permitía actuar sobre la misión en curso. | Pausa/reanudación, cancelación y base según capacidades; revisión de misión para acciones terminales. | Tras iniciar en el fixture, el selector desaparece y aparecen los mandos. Una revisión caducada no envía órdenes. |
| F03 | Error 517 sin suficiente orientación ni urgencia en la cabecera. | «Requiere atención», diagnóstico del lavado de mopa para `sluice_overflow`, orientación prudente y enlace al código en Ayuda. | Abrir «Revisar error» conserva el robot y selecciona la guía disponible; sin guía específica se informa claramente. |
| F04 | El filtro Historial se comprimía hasta ocultar su valor a 320px. | Ancho mínimo del selector y salto de línea del checkbox. | «Últimos 10 días» completo, sin chevrón superpuesto ni desbordamiento a 320/360px. |
| F05 | Enlaces de mantenimiento y botones con contraste insuficiente. | Texto principal del tema, subrayado y acento oscurecido para acciones con texto blanco. | Medir colores calculados en tema claro/oscuro y tema primario claro; no depender del fallback de ha-ui. |
| F06 | Mandos Classic deshabilitados sin explicación; solo lectura ambiguo. | Motivos visibles para estado, permisos, conectividad y actualización; «Cancelar» expresa el fin de misión. | Gonk pausado ofrece reanudar/cancelar/base; en base explica por qué no pausa/cancela; solo lectura no puede despachar. |
| F07 | Un solo aviso ocultaba otros; prioridad fija de recambio y contador ambiguo. | Banners de error y mantenimiento simultáneos; lista de avisos adicionales sin duplicados y cuenta explícita de tareas. | Con dos errores y dos tareas se ven ambos banners principales y «Otros avisos (2)» permite acceder a los restantes. |
| F08 | Tarjetas densas y orden visual diferente del orden de lectura. | Mapa e indicadores de base visibles, orden de lectura uniforme y navegación directa; ejemplo de dashboard con una sección por robot. | Conservar el mapa como contexto visual y mantener el orden de robots al pasar de escritorio a móvil. La distribución del dashboard instalado requiere aplicar el ejemplo. |
| F09 | Selección e inicio compartían patrones ambiguos y controles repetidos. | Un selector visible y una acción de inicio independiente; eliminado el botón duplicado de desplegar selección. | Sin elección no hay botón de inicio; seleccionar solo cambia el plan. |
| F10 | Rutinas era una pantalla de acceso a otro gestor; editor largo y acciones mal ubicadas. | Lista directa con plan, Iniciar y Editar; Crear separado; ajustes por área plegados; título y pie del editor persistentes, secundarios en «Más acciones». | A 320px Guardar/Cancelar permanecen visibles y caben en el pie; Editar abre la rutina elegida. |
| F11 | Pestañas sin URL ni comportamiento de Atrás; pérdida de contexto. | Parámetros de robot/vista, historial de navegación, restauración de foco/posición de origen con session storage. | Recargar Historial conserva robot/vista; Atrás/Adelante recorre pestañas y vuelve a la tarjeta de origen. |
| F12 | Historial usaba un diálogo no modal y perdía el foco al abrirse. | Panel inline; los diálogos se reservan para tareas modales. | Activar Historial con teclado mantiene un foco útil; no se llama a `dialog.show()`. |
| F13 | Un fallo de actualización borraba el estado y no ofrecía recuperación clara. | Última lectura etiquetada con antigüedad y reintento explícito; controles invalidados. La geometría interactiva se retira si deja de ser fiable. | Provocar fallo tras una lectura correcta conserva el nombre/estado anterior, impide órdenes y permite reintentar. |
| F14 | Español literal e indicadores de base sin traducir. | Mopa, fregar, base, potencia, recambio, fechas/decimales locales; traducción de ambos estados de los controles de base. | Revisar en español los escenarios del fixture; prueba de llegada asíncrona del catálogo. |
| F15 | País sin alcance claro ni explicación uniforme de la validación fallida. | País activo, número de robots, alcance de cuenta/región, texto de validación, rollback en todos los errores y nombres de ausentes. | Fallar validación deja el país anterior y el intento en el formulario; pruebas de identidad y opciones conservadas. |
| F16 | Historial dominado por telemetría y tiempos aparentemente contradictorios. | Resultado/duración/área/fechas primero; detalles técnicos plegados y aviso sobre tiempos parciales. | Un informe con actividad parcial explica que las etapas pueden no sumar la duración total. No se inventan tiempos. |
| F17 | Medidor verde con uso al 100 %. | Semántica del medidor invertida hacia uso alto, y texto explícito de mantenimiento/recambio vencido. | Uso 100 % aparece como vencido y nunca como estado óptimo. |
| F18 | Enlaces de cuidado demasiado pequeños. | Enlaces y disclosures con altura mínima de 44px y foco visible. | Medir área interactiva y recorrer enlaces con Tab. |
| F19 | Padding anidado, campos desalineados y contexto del mapa demasiado dominante. | Padding de workspace coherente, eliminación del doble padding en grupos, etiquetas sobre campos, información del suelo plegada, mapa limitado por altura conservando escala y selección. | Alinear encabezado/cuerpo/acciones; sin solapamiento a 320/360px; nombres seleccionados completos en el resumen. |

## Comprobaciones y límites

- Suite Home Assistant: 2.959 pruebas, cobertura de líneas y ramas 100 %.
- Suite frontend: 141 pruebas de selección/inicio, permisos, fallos, misión caducada,
  localización y panel Historial; lint Python, sintaxis JS, catálogo y privacidad.
- Navegador: componentes reales con servicios simulados, escritorio y 320/360px;
  selección/inicio, pausa/cancelación, Gonk pausado/reanudado, editor, historial,
  navegación y acceso de solo lectura. Sin errores de consola en estos recorridos.
- Contraste del botón principal en el tema claro sintético: 6,68:1. Enlaces y
  disclosures medidos con altura de 44px; botón principal de 46px. El cierre de
  ayuda abierta por URL devuelve el foco al botón «Ayuda del robot».
- Las capturas originales y los planos reales permanecen fuera del repositorio.
  El fixture está descrito en [Desarrollo](development.md#browser-ui-regression-fixture).
- No se ha hecho una prueba con VoiceOver/NVDA ni un despliegue de esta revisión.
  La causa de los tiempos parciales de iRobot sigue siendo una hipótesis; solo
  se explica la limitación. Contraste y orden final deben comprobarse con el tema
  y la configuración del dashboard donde se instale.

## Seguimiento de ha-ui

La [issue upstream #45](https://github.com/vypdev/ha-ui/issues/45) solicita revisar
contención/tamaño mínimo del select, contraste de fallbacks de botones y una API
de disclosure accesible. Incluye una observación del árbol de accesibilidad de
campos pendiente de confirmar. Los errores de layout, foco y textos propios
de Roomba Home se corrigen aquí; no se atribuyen a la librería sin evidencia.

El adaptador de presentación conserva navegación, botones y campos de ha-ui
donde aportan consistencia. Usa disclosures nativos para expandir detalles y
un panel normal para Historial. Los ajustes locales no dependen de que upstream
publique una versión nueva.
