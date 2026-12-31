# Abastecimiento de agua en la finca

Proyecto para llenar un depósito de unos **37.700 litros** de forma automática, con energía solar y desde **dos pozos**. Una sonda mide el agua, la vivienda decide cuándo bombear y cada pozo se protege por sí mismo.

### ▶ [Abrir la propuesta interactiva](https://sadockdog.github.io/proyecto-suministro-agua/PROPUESTA%20CLAUDE/)

Incluye animaciones paso a paso, plano a escala, calculadora, fases, presupuesto y hoja de campo.

## Así funciona hoy

![Animación del sistema actual: la Bomba 1 llena el depósito, el agua baja a casa por gravedad y el Pozo 2 sigue sin conectar](PROPUESTA%20CLAUDE/animacion-sistema-actual.gif)

La Bomba 1 sube el agua al depósito y desde allí baja a casa por gravedad. No hay medida de nivel, parada automática ni protección si el pozo se seca. El Pozo 2 depende de un generador y no está conectado.

## Así funcionará

![Animación del sistema propuesto: la sonda informa por radio, la vivienda decide y el controlador de cada pozo arranca o para su bomba](PROPUESTA%20CLAUDE/animacion-sistema-propuesto.gif)

| Elemento | Dónde | Qué hace |
| :--- | :--- | :--- |
| Sonda sumergible y boya, a pilas | Depósito | Envía el nivel cada 10 minutos por radio LoRaWAN |
| Antena, mini-PC y lectura del inversor | Vivienda | Decide según nivel, sol, batería y consumo de la casa |
| Controlador UC300 (hace de PLC) | Cada pozo | Arranca y para la bomba y cuenta los litros |
| Vigilec | Cada pozo | Corta la bomba si falta agua, sin depender de la radio |
| Selector manual / 0 / automático | Cada pozo | Permite bombear a mano si falla la electrónica |

- **Nunca bombean los dos pozos a la vez**, por eso pueden compartir la tubería de subida.
- **Las órdenes caducan a los 25 minutos.** Si se pierde la radio, la bomba se para sola.
- **La casa tiene prioridad.** Si el consumo total supera 5,3 kW, el bombeo se detiene.

### ▶ [Diagrama animado de equipos](https://sadockdog.github.io/proyecto-suministro-agua/PROPUESTA%20CLAUDE/equipos.html)

Todos los elementos de cada ubicación, con su modelo y lo que hace cada uno.

## Fases y coste

| Fase | Qué se hace | Material y obra, con IVA |
| :--- | :--- | ---: |
| 0. Medir | Placas de las bombas, prueba de la tubería y analítica del Pozo 2 | 100 – 250 € |
| 1. Automatizar | Depósito, Bomba 1 y vivienda, sin abrir zanjas | 1.650 – 2.300 € |
| 2. Conectar el Pozo 2 | 240 m de zanja, 188 m de tubería, cable, cuadro, mano de obra y boletín | 7.650 – 12.600 € |
| 3. Reparto y pruebas | Turnos entre pozos y simulacros de fallo | Sin material nuevo |
| | **Total aproximado** | **9.400 – 15.200 €** |

> Es una estimación para decidir, no una oferta. Faltan datos de campo, y compartir la tubería depende de que supere una prueba de presión. La parte eléctrica debe validarla un instalador autorizado.

## Documentos

- [Propuesta interactiva](https://sadockdog.github.io/proyecto-suministro-agua/PROPUESTA%20CLAUDE/)
- [Memoria técnica con los cálculos](PROPUESTA%20CLAUDE/MEMORIA_TECNICA.md)
- [Trazado para Google Earth](PROPUESTA%20CLAUDE/Propuesta_Claude.kml)
- [KML original del emplazamiento](Proyecto%20Deposito%20de%20agua%20y%20suministros.kml), [mapa](MAPA%201.png) y [vista 3D](MAPA%203D.png)

## Propuesta alternativa (Gemini)

Referencia de la propuesta anterior: [visualizador interactivo](https://sadockdog.github.io/proyecto-suministro-agua/propuesta-gemini/), [alcance](Alcance_del_Proyecto_Abastecimiento_Agua.md), [memoria](Proyecto_Mejora_Abastecimiento_Agua.md), [comparativa de comunicaciones](Comparativa_Arquitecturas_Ubiquiti_vs_LoRaWAN.md) y [KML](Proyecto_Agua_Telecontrol_GoogleEarth.kml).
