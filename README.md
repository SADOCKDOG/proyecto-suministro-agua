# Abastecimiento de agua en la finca — Cortijo Miracielo

Solución definitiva mejorada para automatizar el llenado de un depósito de **37.700 litros** desde **dos pozos**, integrada en local con un inversor aislado **Deye de 6 kW**. Económica, reparable en 24 h con equipos estándar universales, con un único cuadro de maniobra y un único sensor a pilas en el depósito.

### ▶ [1. Abrir la propuesta interactiva y calculadora](https://sadockdog.github.io/proyecto-suministro-agua/)
### ▶ [2. Abrir el esquema completo animado (5 zonas · 28 equipos · todos los flujos)](https://sadockdog.github.io/proyecto-suministro-agua/equipos.html)
### ▶ [3. Abrir / Imprimir el Pliego Técnico A4 para Instalador y Pocero (con BOM comercial)](https://sadockdog.github.io/proyecto-suministro-agua/instalador.html)
### ▶ [4. Descargar scripts y programación llave en mano (`configuracion/`)](configuracion/)

**Contenido:** [Hoy](#así-funciona-hoy) · [Solución mejorada](#así-funcionará) · [Esquema completo 28 equipos](#esquema-completo-de-las-5-zonas-y-28-equipos) · [7 mejoras técnicas](#mejoras-técnicas-incorporadas) · [Alcance detallado](#alcance-detallado) · [Fases y coste](#fases-y-coste) · [Estructura del repositorio](#estructura-del-repositorio)

---

## Así funciona hoy

![Animación del sistema actual: un programador horario enciende la Bomba 1, el agua baja a casa por gravedad y el Pozo 2 sigue sin conectar](assets/animacion-sistema-actual.gif)

Un programador horario da corriente a la Bomba 1 a ciegas. Nadie sabe el nivel del depósito, no hay parada cuando se llena ni protección si el pozo se seca. El Pozo 2 tiene bomba movida con un generador de gasolina y no está conectado al depósito.

## Así funcionará

![Animación de la solución definitiva mejorada: Smart Load + RS485, cuadro con doble diferencial, antena 868 MHz en tejado, unión reforzada y VFD en Pozo 2](assets/animacion-sistema-propuesto.gif)

| Corte o protección automática | Quién lo hace |
| :--- | :--- |
| Batería baja o falta de sol | Salida **Smart Load (`GEN`)** del inversor Deye (`ON 88–90 %` / `OFF 78 %`, `Power 0 W`) + **Home Assistant**, que por lectura **RS485** impide bombear de noche |
| Consumo alto en la casa (> 5,3 kW) | Medidor **Shelly Pro EM-50** (alimentado 24/7 desde `LOAD`, corta fase `GEN`) |
| Depósito lleno (92 % o boya al 96 %) | **Sonda sumergible Dragino PS-LB-I5** con boya de nivel alto, a pilas y por radio. Sin datos durante 25 min, tampoco se bombea |
| Sobretensión (> 255 V) o fuga a tierra | Protector de tensión + **2 diferenciales independientes** (uno por pozo, Tipo F en Pozo 2) |
| Bomba en vacío (doble perfil) | **Shelly Pro EM-50** vigila potencia y $\cos\varphi$ en Bomba 1, y potencia en Pozo 2; pasa a la otra bomba |

## Esquema completo de las 5 zonas y 28 equipos

![Esquema sinóptico completo animado con las 5 zonas, los 28 equipos y todos los flujos](assets/animacion-esquema-equipos.gif)

En **[equipos.html](https://sadockdog.github.io/proyecto-suministro-agua/equipos.html)** puedes filtrar cada capa (*Solo agua*, *Fuerza 230 V*, *Control 24/7*, *Radio + RS485*), alternar los 8 escenarios operativos y pulsar cualquiera de las **28 insignias (`D1–D4`, `S1–S9`, `P1–P5`, `Z1–Z5`, `B1–B5`)** para inspeccionar su función. Los equipos nuevos abren la página de su producto en una ventana nueva.

El mismo cuadro tiene un selector de vista: **Esquema 2D** y dos vistas [en 3D](https://sadockdog.github.io/proyecto-suministro-agua/equipos.html#esquema-3d). **Demo 3D** reproduce los 8 escenarios sobre la finca, con explicación por voz opcional (en Microsoft Edge, la voz de Manuel; en otros navegadores, la voz masculina en español que haya), y **Recorrer zonas 3D** sigue el agua desde los pozos hasta la casa y explica los 28 equipos de cerca. Es una ilustración: las distancias están acortadas y los equipos pequeños, ampliados.

---

## Mejoras técnicas incorporadas

Respecto a la primera versión de cuadro único, esta revisión resuelve siete puntos críticos de campo:

1. **`Smart Load` sin bloqueo por recorte solar + lectura directa `USB-RS485`:** En aislada, fijar `500 W` de sol mínimo apaga `GEN` cuando la batería llega al 100 % con bombas paradas (porque el Deye recorta placas al consumo de la casa). Se ajusta `Power = 0 W` (o mínimo `100 W`) con ventana `ON 88–90 % / OFF 78 %` y cable `USB-RS485` aislado a Home Assistant.
2. **Separación Control (`LOAD` 24/7) y Fuerza (`GEN`) + doble perfil de vacío:** `Shelly Pro EM-50` y `Shelly Pro 2` se alimentan desde `LOAD` (`2P 6A`) para no apagarse cada noche ni perder referencia de fase, conmutando por contacto libre de potencial solo la fase `GEN`. El script local ([`shelly-em50-doble-perfil.js`](configuracion/shelly-em50-doble-perfil.js)) distingue **Bomba 1** (potencia + $\cos\varphi$ tras `15 s`) de **Pozo 2** (`60 s` de rampa del variador, sin falsos disparos en arranque).
3. **Dos diferenciales independientes (`2× RCBO`) + conmutador de 4 posiciones (`0 / Auto / Man B1 / Man P2`):** Una derivación en un pozo no deja fuera de servicio al otro; el Tipo F evita disparos por filtro EMC + 185 m de cable; y el mando manual permite elegir cualquiera de los dos pozos sin poder encenderlos juntos.
4. **Un solo nodo LoRaWAN en el depósito + contador sanitario `1¼" (DN32)`:** Sustituye el segundo transmisor `SW3L-LB 1"` por un contador de chorro múltiple certificado para agua potable cableado a la entrada contadora (`GPIO_EXTI`) del `PS-LB-I5` (ahorra 55–80 €, evita pérdidas de carga y deja una sola pila que mantener).
5. **Antena exterior 868 MHz en el brazo del tejado + Mini-SAI DC 12 V:** Saca la antena fuera de los muros de la sala de baterías para atravesar el encinar con señal limpia (pila de hasta unos 5 años en el depósito, según el fabricante) y protege la memoria de Home Assistant ante cortes bruscos sin el consumo de un SAI de 230 V.
6. **Hidráulica reforzada en la unión:** Añade un **2.º antirretorno** en la llegada del ramal del Pozo 2 a la Te de Bomba 1, **filtro en "Y"** delante de él, **ventosa bifuncional** contra bolsas de aire/golpe de ariete y **válvula de seguridad** directa a la Te (8 bar iniciales).
7. **Bomba y variador universales en el Pozo 2:** Aprovecha la bomba actual del Pozo 2 si da la altura y es trifásica de 230 V, o emplea bombas inox potables y variadores estándar con repuesto en 24 h en cualquier almacén, manteniendo el arranque suave y el cable económico `RV-K 3G6`.

---

## Alcance detallado

### 1. Objeto
Automatizar el llenado del depósito de ~37.700 L desde la Bomba 1 y el Pozo 2, aprovechando los excedentes solares del inversor Deye de 6 kW y protegiendo baterías, inversor, tuberías y bombas. Toda la automatización funciona **100 % en local sin Internet**.

### 2. Punto de partida

| Elemento | Situación actual | Qué se hace |
| :--- | :--- | :--- |
| Inversor | Deye de 6 kW, aislado, con batería de 48 V / 628 Ah. Modelo SUN-6K-SG04LP1-EU, por confirmar en etiqueta | Se conserva, se activa `GEN` como Smart Load y se lee por RS485 local |
| Bomba 1 | En servicio, enchufada con un programador horario junto al inversor | Se conserva y pasa al circuito 1 del cuadro nuevo |
| Pozo 2 | Con bomba actual movida por generador de gasolina y sin tubería al depósito | Se mide/aprovecha la bomba actual con VFD (o nueva inox + VFD), cable y tubería |
| Depósito | Unos 37.700 litros, a 281 m (+47 m), sin electricidad | Sonda LoRaWAN `PS-LB-I5` a pilas + boya + contador potable `1¼"` por pulsos |
| Bajada a la casa | Tubería de PVC por gravedad (275 m) | Sin cambios. Nunca se bombea por ella |

### 3. Trabajos incluidos

- **A. Inversor y sala de baterías:** Verificación de etiqueta, salida `GEN` (`SmartLoad Output`, `0 W`, `88/78 %`), unión neutro-tierra, circuito `2P 6A` desde `LOAD` para control 24/7 + Mini-SAI 12 V y cable aislado `USB-RS485`.
- **B. Cuadro único de control:** Etiqueta de doble alimentación (`LOAD`/`GEN`), protector 255 V, **dos diferenciales independientes de 30 mA** (Tipo A-SI en Bomba 1 y **Tipo F** en Pozo 2), magnetotérmicos, `Shelly Pro EM-50`, `Shelly Pro 2`, contactores `K1`/`K2` (25 A) con bloqueo NC y selector rotativo `0 / Auto / Man B1 / Man P2`.
- **C. Depósito y comunicaciones:** Sonda `Dragino PS-LB-I5` + boya alta Reed NC (`IN2`, 96 %) + contador agua potable latón MID `1¼" (DN32)` (`GPIO_EXTI`, `1 pulso/10 L`), gateway `Dragino LPS8v2` con coaxial `LMR-200` a antena exterior 868 MHz en tejado, `Home Assistant Green` y revisión de rebosadero.
- **D. Pozo 2:** Aforo, analítica sanitaria y aprovechamiento de su bomba actual, si es trifásica de 230 V, con **Variador VFD estándar IP65 (`1~230 V`)** (Opción 3A) o **bomba inox potable `3~230 V` (1,1–1,5 kW) + VFD estándar** / *Grundfos SQ* (Opción 3B), antirretorno, manómetro y pica de tierra.
- **E. Zanja y unión hidráulica:** 240 m de zanja alejada de raíces de encinas, 188 m `PE100 Ø40 PN16` (opc. `Ø50`), 185 m `RV-K 3G6 mm²`, 176 m tubo rojo `Ø63` + cinta aviso, prueba previa de presión de la tubería actual (~170 m) y unión `Te PN16` con **filtro «Y», 2.º antirretorno, ventosa bifuncional y válvula de seguridad directa a la Te**.
- **F. Programación entregada:** Scripts probados en simulación, pendientes de ajuste en la finca, en [`configuracion/`](configuracion/) y pliego imprimible en [`instalador.html`](instalador.html).

### 4. Pruebas de aceptación

- [ ] `GEN` se mantiene activo cuando la batería llega al 100 % con sol y corta al bajar del 78 %.
- [ ] La bomba para al simular depósito lleno, tanto por sonda (92 %) como levantando la boya (96 %).
- [ ] De noche, con la batería por encima del 88 % y el depósito bajo, no arranca ninguna bomba.
- [ ] Una bomba en marcha más de 30 minutos seguidos no se detiene por caducidad: la orden se renueva.
- [ ] Al abrir el diferencial de una bomba en marcha, avisa «no recibe corriente» y no la da por pozo seco.
- [ ] La bomba se pausa cuando la casa supera el consumo fijado (> 5,3 kW totales).
- [ ] El protector de tensión corta en el umbral ajustado y cada diferencial dispara solo su pozo correspondiente.
- [ ] El Pozo 2 completa su rampa suave de arranque (> 25 s) sin disparo en falso del `Shelly Pro EM-50`.
- [ ] Al simular pozo seco en cualquiera de las bombas, corta, avisa y conmuta automáticamente a la otra.
- [ ] El selector `0 / Auto / Man B1 / Man P2` arranca cada pozo por separado en manual y nunca permite las dos a la vez.
- [ ] Al desconectar la central o el gateway, la bomba en marcha se detiene sola antes de 25 minutos.
- [ ] Los litros contados por el contador `1¼"` coinciden con la subida geométrica de nivel del depósito (~125,7 L/cm).
- [ ] La tubería compartida supera la prueba de presión, la ventosa purga aire y la válvula de seguridad abre al tarado fijado.

---

## Fases y coste

| Fase | Qué se hace | Termina cuando |
| :--- | :--- | :--- |
| 1. Smart Load y lectura Deye | El Deye habilita `GEN` (`88/78 %`, `0 W`) y se conecta lectura RS485 | La Bomba 1 solo bombea con excedente solar sin bloqueos al 100 % |
| 2. Cuadro único, antena tejado y depósito | Cuadro completo, antena 868 MHz exterior, sonda `PS-LB-I5` + boya + contador `1¼"` | Todos los cortes, caudales y avisos funcionan con la Bomba 1 sin abrir zanjas |
| 3. Medir y aforar (4–8 semanas) | Consumo real de agua, caudal de Bomba 1 y prueba de la bomba actual del Pozo 2 | Se decide entre conservar bomba Pozo 2 + VFD o bomba inox nueva + VFD |
| 4. Obra y conexión Pozo 2 | Zanja de 240 m, tubería, cable `3G6`, unión reforzada y VFD en Pozo 2 | Ambos pozos alternan automáticamente y hacen respaldo mutuo (*failover*) |

| Partida (IVA incluido) | Estimación |
| :--- | ---: |
| **1. Control, cuadro único, antena exterior, Mini-SAI y depósito unificado** | **1.400 – 1.900 €** |
| **2. Conectar el Pozo 2** *(zanja por cuenta propia, tubería, cable 3G6, unión reforzada, boletín y analítica)* | **2.100 – 3.850 €** |
| *Subtotal infraestructura y control (sin equipo de bombeo Pozo 2)* | *3.500 – 5.750 €* |
| **3A. Equipo Pozo 2 si sirve su bomba actual** *(variador Invertek Optidrive E3 IP66)* | **450 – 700 €** |
| **3B. Equipo Pozo 2 con bomba nueva** *(Pedrollo 4SR 2/17-S a 230 V trifásica + el mismo variador)* | **1.250 – 1.600 €** |
| **TOTAL PROYECTO COMPLETO (con Pozo 2 equipado)** | **3.950 – 6.450 €** *(3A)* / **4.750 – 7.300 €** *(3B)* |

> Recalculado el 1 de enero de 2027 con las referencias del esquema, IVA incluido y sin portes. Parte sale de precios de tiendas en línea y parte sigue siendo estimación: el detalle está en la [web](https://sadockdog.github.io/proyecto-suministro-agua/#dinero). Contratar la excavación completa a terceros añade ~3.000 – 5.300 €. Subir los 188 m de tubería nueva de `Ø40` a `Ø50 PN16` añade solo ~140 € y reduce a un tercio la fricción de ese tramo.

---

## Estructura del repositorio

| Ruta | Contenido |
| :--- | :--- |
| [`index.html`](index.html) | **Web interactiva principal:** animaciones, plano con capa satélite/3D real, cuadro animado, calculadora Ø40/Ø50, presupuesto y hoja de campo móvil exportable. |
| [`equipos.html`](equipos.html) | **Esquema sinóptico completo animado:** las 5 zonas, los 28 equipos (`D1–B5`) y filtros de flujo en una sola animación interactiva. |
| [`assets/esquema-3d.js`](assets/esquema-3d.js) y [`esquema-3d-datos.js`](assets/esquema-3d-datos.js) | **Visor 3D** de `equipos.html` (WebGL, sin librerías externas), con la narración de cada escenario, y datos del modelo. |
| [`conexionado.html`](conexionado.html) | **Esquema de conexionado borne a borne:** fuerza, mando, control y datos, Pozo 2 y depósito, con cables numerados e imprimible. |
| [`guia-home-assistant.html`](guia-home-assistant.html) | **Guía paso a paso de Home Assistant Green** para quien empieza de cero: diez pasos con lista de tareas, comprobaciones y solución de problemas. |
| [`instalador.html`](instalador.html) | **Pliego Técnico A4 imprimible (PDF):** esquema unifilar REBT, croquis hidráulico PN16, referencias comerciales cerradas (BOM) y acta de pruebas. |
| [`MEMORIA_TECNICA.md`](MEMORIA_TECNICA.md) | Cálculos hidráulicos, eléctricos, energéticos, consignas y prescripciones REBT. |
| [`configuracion/`](configuracion/) | **Código llave en mano:** script mJS `Shelly Pro EM-50`, codec ChirpStack `Dragino PS-LB-I5` y paquete YAML de `Home Assistant`. |
| [`cartografia/`](cartografia/) | KML de la solución definitiva ([`trazado-solucion-definitiva.kml`](cartografia/trazado-solucion-definitiva.kml)), KML original, ortofoto satélite y vista 3D. |
| [`propuesta-gemini/`](propuesta-gemini/) | Archivo histórico del estudio comparativo previo (arquitectura distribuida Ubiquiti/PLC vs LoRaWAN). |
