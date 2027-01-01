# Abastecimiento de agua en la finca

Solución definitiva mejorada para llenar un depósito de unos **37.700 litros** desde **dos pozos**, integrada con un inversor **Deye** aislado de la red. Económica, reparable con equipos estándar en 24 h, con un único cuadro de maniobra y sensores sin mantenimiento eléctrico en el depósito.

### ▶ [Abrir la propuesta interactiva](https://sadockdog.github.io/proyecto-suministro-agua/)

### ▶ [Ver el diagrama animado de equipos](https://sadockdog.github.io/proyecto-suministro-agua/PROPUESTA%20CLAUDE/equipos.html)

**Contenido:** [Hoy](#así-funciona-hoy) · [Solución mejorada](#así-funcionará) · [Mejoras clave](#mejoras-técnicas-incorporadas) · [Alcance detallado](#alcance-detallado) · [Fases y coste](#fases-y-coste) · [Documentos](#documentos)

## Así funciona hoy

![Animación del sistema actual: un programador horario enciende la Bomba 1, el agua baja a casa por gravedad y el Pozo 2 sigue sin conectar](PROPUESTA%20CLAUDE/animacion-sistema-actual.gif)

Un programador horario da corriente a la Bomba 1. Nadie sabe el nivel del depósito, no hay parada cuando se llena ni protección si el pozo se seca. El Pozo 2 tiene bomba movida con un generador de gasolina y no está conectado al depósito.

## Así funcionará

![Animación de la solución definitiva: el Deye autoriza, el cuadro elige la bomba y el depósito informa por radio](PROPUESTA%20CLAUDE/animacion-sistema-propuesto.gif)

| Corte o protección automática | Quién lo hace |
| :--- | :--- |
| Batería baja o fin de excedente solar | Salida **Smart Load (`GEN`)** del inversor Deye (`ON 88–90 %` / `OFF 78 %`, `Power 0 W`) + lectura local **RS485** |
| Consumo alto en la casa (> 5,3 kW) | Medidor **Shelly Pro EM-50** (alimentado 24/7 desde `LOAD`, corta fase `GEN`) |
| Depósito lleno (92 % o boya al 96 %) | **Sonda sumergible Dragino PS-LB-I5** con boya de nivel alto, a pilas y por radio |
| Sobretensión (> 255 V) o fuga a tierra | Protector de tensión + **2 diferenciales independientes** (uno por pozo, Tipo F en Pozo 2) |
| Bomba en vacío (doble perfil) | **Shelly Pro EM-50** vigila potencia y $\cos\varphi$ en Bomba 1, y caída a espera del variador en Pozo 2; pasa a la otra bomba |

- **Bomba 1:** se conserva.
- **Pozo 2 (estándar y sin bloqueo propietario):** primero se comprueba la bomba ya instalada en el pozo; si sirve para ~98 m.c.a., se conserva añadiendo un **variador de frecuencia (VFD) estándar IP65** para arranque suave. Si hay que renovarla, se instala **bomba sumergible estándar en acero inoxidable / Noryl potable (`3~230 V`, 1,1–1,5 kW) con variador estándar `1~230 V → 3~230 V`** (o *Grundfos SQ* con arranque suave integrado).
- **Nivel y caudal unificados en el depósito:** un **contador de agua potable en latón certificado MID de `1¼" (DN32)` con emisor de pulsos** conectado directamente a la **sonda Dragino PS-LB-I5**. Una sola radio y una sola pila en el depósito, sin estrangular la tubería.

## Mejoras técnicas incorporadas

Respecto a la primera versión de cuadro único, esta revisión corrige siete puntos críticos de campo sin comprometer el presupuesto:

1. **`Smart Load` sin bloqueo por recorte solar + lectura directa `USB-RS485`:** En aislada, fijar `500 W` de sol mínimo apaga `GEN` cuando la batería llega al 100 % con bombas paradas (porque el Deye recorta placas al consumo de la casa). Se ajusta `Power = 0 W` (o mínimo `100 W`) con ventana `ON 88–90 % / OFF 78 %` y cable `USB-RS485` aislado a Home Assistant.
2. **Separación Control (`LOAD` 24/7) y Fuerza (`GEN`) + doble perfil de vacío:** `Shelly Pro EM-50` y `Shelly Pro 2` se alimentan desde `LOAD` (`2P 6A`) para no apagarse cada noche ni perder referencia de fase, conmutando por contacto libre de potencial solo la fase `GEN`. El script local distingue **Bomba 1** (potencia + $\cos\varphi$ tras `15 s`) de **Pozo 2** (`60 s` de rampa del variador, sin falsos disparos en arranque).
3. **Dos diferenciales independientes (`2× RCBO`) + conmutador de 4 posiciones (`0 / Auto / Man B1 / Man P2`):** Una derivación en un pozo no deja fuera de servicio al otro; el Tipo F evita disparos por filtro EMC + 185 m de cable; y el mando manual permite elegir cualquiera de los dos pozos sin poder encenderlos juntos.
4. **Un solo nodo LoRaWAN en el depósito + contador sanitario `1¼" (DN32)`:** Sustituye el segundo transmisor `SW3L-LB 1"` por un contador de chorro múltiple certificado para agua potable cableado a la entrada contadora `IN1` del `PS-LB-I5` (ahorra 55–80 €, evita pérdidas de carga y deja una sola pila que mantener).
5. **Antena exterior 868 MHz en el brazo del tejado + Mini-SAI DC 12 V:** Saca la antena fuera de los muros de la sala de baterías para atravesar el encinar con señal limpia (`SF7`, hasta 8–10 años de pila en el depósito) y protege la memoria de Home Assistant ante cortes bruscos sin el consumo de un SAI de 230 V.
6. **Hidráulica reforzada en la unión:** Añade un **2.º antirretorno** en la llegada del ramal del Pozo 2 a la Te de Bomba 1, **ventosa bifuncional** contra bolsas de aire/golpe de ariete y **filtro en "Y"** previo a la válvula de seguridad.
7. **Bomba y variador universales en el Pozo 2:** Aprovecha la bomba actual del Pozo 2 si da la altura o emplea bombas inox potables y variadores estándar con repuesto en 24 h en cualquier almacén, manteniendo el arranque suave y el cable económico `RV-K 3G6`.

## Alcance detallado

Este es el alcance vigente. Sustituye a las versiones anteriores enlazadas al final.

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

### 3. Requisitos que debe cumplir

1. **Integración con el Deye:** aprovechar excedente solar y cortar por batería baja o consumo alto en la casa.
2. **Corte automático** por depósito lleno (sonda y boya) o sobretensión/subtensión.
3. **Caudal de cada bomba** con un único contador sanitario `1¼"` en la entrada común del depósito.
4. **Corte por trabajo en vacío** adaptado a cada bomba (motor directo vs variador) y paso automático al otro pozo.
5. **Nunca las dos bombas a la vez**, ni en automático ni en manual.
6. **Avisos en el móvil** y mando manual selector de pozo (`0 / Auto / Man B1 / Man P2`).

### 4. Trabajos incluidos

**A. Inversor y sala de baterías**
- Comprobar etiqueta del inversor, salida `GEN` libre, toma de tierra y unión neutro-tierra en aislada.
- Conectar fuerza de bombas a `GEN` (`SmartLoad Output`, `0 W`, `ON 88–90 %`, `OFF 78 %`) con su magnetotérmico.
- Mantener la casa en `LOAD` y tomar de ahí un circuito `2P 6A` solo para alimentación 24/7 de control/medida y Mini-SAI 12 V.
- Conectar cable `USB-RS485` aislado desde el puerto Modbus del Deye a la central Home Assistant.

**B. Cuadro único de control**
- Etiqueta reglamentaria de doble alimentación (`LOAD` control / `GEN` fuerza bombas).
- Protector de sobretensión y subtensión ajustable (40 A), **dos diferenciales independientes de 30 mA** (superinmunizado en Bomba 1 y **Tipo F** en Pozo 2) y magnetotérmicos por línea.
- Medidor **Shelly Pro EM-50** con dos pinzas (casa `LOAD` y bombas `GEN`) y script local de doble perfil.
- Selector **Shelly Pro 2** (contacto seco sobre fase `GEN`, caducidad 25 min) y dos contactores de 25 A con enclavamiento cruzado NC.
- Conmutador rotativo en tapa de **4 posiciones: `0 — AUTO — MAN B1 — MAN P2`**.

**C. Depósito y comunicaciones**
- Sonda hidrostática LoRaWAN **Dragino PS-LB-I5** (0–5 m, a pilas) leyendo también boya de nivel alto (`IN2`, 96 %) y pulsos de caudal (`IN1`).
- Contador de agua potable en latón **MID chorro múltiple `1¼" (DN32)`** (`1 pulso / 10 L`) en la entrada común.
- Gateway **Dragino LPS8v2** (con servidor ChirpStack v4 local integrado) conectado por coaxial `LMR-200` a **antena exterior 868 MHz** en el brazo del tejado.
- Central **Home Assistant Green** respaldada junto al gateway por **Mini-SAI DC 12 V**.
- Revisión y limpieza del rebosadero con malla antiinsectos.

**D. Pozo 2**
- Medidas geométricas, ensayo de bombeo/aforo, revisión de la bomba ya instalada y analítica del agua.
- **Escenario A (si la bomba actual es apta):** se conserva y se instala **Variador de Frecuencia (VFD) estándar IP65 (`1~230 V`)** junto al pozo para arranque suave, protección en vacío y autoarranque al recibir 230 V.
- **Escenario B (si requiere bomba nueva):** **bomba sumergible estándar inox/Noryl potable `3~230 V` (1,1–1,5 kW, ~98–110 m.c.a.) + VFD estándar `1~230 V → 3~230 V`** (o *Grundfos SQ* `1~230 V` con arranque suave interno).
- Válvula antirretorno en boca de pozo, manómetro de glicerina y pica de tierra local.

**E. Zanja y tuberías**

| Partida | Cantidad |
| :--- | ---: |
| Zanja | 240 m |
| Tubería PE100 Ø40 PN16 *(opcional Ø50 PN16 por +140 €)* | 188 m |
| Cable RV-K 0,6/1 kV 3G6 mm² | 185 m |
| Tubo corrugado rojo doble pared Ø63 y cinta de aviso | 176 m |

- Prueba previa de presión de la tubería existente de la Bomba 1 (~170 m).
- Punto de unión en Bomba 1 con Te `PN16`, **2.º antirretorno** en la llegada del Pozo 2, **ventosa bifuncional**, **filtro en "Y"** y **válvula de seguridad** tarada según prueba de presión.
- Trazado separado de raíces de encinas y alcornoques, con cama de arena/tierra cribada.

**F. Programación y entrega**
- Configuración local de ChirpStack v4 en `LPS8v2`, MQTT en Home Assistant y scripts locales en `Shelly Pro EM-50 / Pro 2`.
- Panel móvil/web (acceso local y remoto vía VPN Tailscale sobre satélite) con nivel, litros por pozo, caudal medio, datos del Deye y avisos.
- Esquema unifilar actualizado, copia de seguridad de configuraciones y guía de uso.

### 5. Funcionamiento previsto

| Situación | Valor inicial | Respuesta |
| :--- | :--- | :--- |
| Excedente solar en batería | Batería ≥ 88–90 % (`Power 0 W`) | El Deye activa `GEN` (sin falsos cortes al llegar al 100 %) |
| Reserva de batería para la noche | Batería ≤ 78 % | El Deye corta físicamente `GEN` |
| Depósito pide agua | Nivel < 75 % | Arranca la bomba que toca por turno o volumen |
| Depósito lleno | 92 %, o boya al 96 % | Para y envía aviso al móvil |
| Consumo casa + bomba | > 5,3 kW durante 10 s | `Shelly Pro EM-50` pausa la bomba y prioriza la casa |
| Sobretensión / subtensión | > 255 V o < 190 V | El protector de carril DIN corta la fuerza y rearma al normalizarse |
| Vacío en Bomba 1 | Tras 15 s: baja potencia o $\cos\varphi$ durante 5 s | Corta Bomba 1, descansa 3 h y entra Pozo 2 |
| Vacío en Pozo 2 | Tras 60 s de rampa: el VFD corta y cae a < 50 W (8 s) | Corta Pozo 2, descansa 3 h y entra Bomba 1 |
| Pérdida de radio o central | 25 minutos sin renovar orden | El temporizador interno del `Shelly Pro 2` apaga la bomba |

### 6. Pruebas de aceptación

El trabajo se da por terminado cuando se ha comprobado en campo que:

- [ ] `GEN` se mantiene activo cuando la batería llega al 100 % con sol y corta al bajar del 78 %.
- [ ] La bomba para al simular depósito lleno, tanto por nivel de sonda (92 %) como levantando la boya (96 %).
- [ ] La bomba se pausa cuando la casa supera el consumo fijado (> 5,3 kW totales).
- [ ] El protector de tensión corta en el umbral ajustado y cada diferencial dispara solo su pozo correspondiente.
- [ ] El Pozo 2 completa su rampa suave de arranque (> 25 s) sin disparo en falso del `Shelly Pro EM-50`.
- [ ] Al simular pozo seco en cualquiera de las bombas, corta, avisa y conmuta automáticamente a la otra.
- [ ] El selector `0 / Auto / Man B1 / Man P2` arranca cada pozo por separado en manual y nunca permite las dos a la vez.
- [ ] Al desconectar la central o el gateway, la bomba en marcha se detiene sola antes de 25 minutos.
- [ ] Los litros contados por el contador `1¼"` coinciden con la subida geométrica de nivel del depósito (~125,7 L/cm).
- [ ] La tubería compartida supera la prueba de presión, la ventosa purga aire y la válvula de seguridad abre al tarado fijado.

### 7. Fuera del alcance

- Sustituir la Bomba 1, el inversor Deye, las baterías o las placas solares.
- Modificar la tubería de PVC de bajada por gravedad a la vivienda.
- Placas solares dedicadas en el Pozo 2 o en el depósito.
- Cámaras de videovigilancia, automatización de riego o potabilización/cloración.
- Conectar un generador en el borne `GEN` mientras esté dedicado a `Smart Load` de bombas.
- Tasas administrativas, permisos de cuenca o autorizaciones ambientales de zanja.

### 8. Condiciones y datos pendientes

| Dato pendiente | Qué decide |
| :--- | :--- |
| Etiqueta y medida con agua de Bomba 1 | Calibre térmico y umbrales de potencia / $\cos\varphi$ en vacío |
| Aforo del Pozo 2 y placa de su bomba actual | Conservar la bomba actual con un VFD (~210 €) o montar bomba inox nueva + VFD |
| Analítica del agua del Pozo 2 | Aptitud sanitaria antes de mezclarla en el depósito |
| Diámetro y prueba de presión de la tubería actual | Compartirla con válvula de seguridad o tender línea independiente (348 m tubo / 399 m zanja) |
| Longitud de coaxial sala de baterías – brazo tejado | Metros exactos de latiguillo `LMR-200` para la antena exterior 868 MHz |
| Permisos y titularidad de parcelas | Fecha de apertura de la zanja evitando raíces de encinas |

### 9. Quién hace cada cosa

| Responsable | Trabajos |
| :--- | :--- |
| Propietario | Toma de datos iniciales, compras, permisos y apertura de zanja si se hace con medios propios |
| Instalador eléctrico autorizado | Conexión `GEN`/`LOAD`, cuadro con doble diferencial, tierras, línea al Pozo 2, VFD y boletín REBT |
| Fontanero o pocero | Revisión/instalación bomba Pozo 2, contador `1¼"`, unión con antirretornos, ventosa, filtro, seguridad y prueba de presión |
| Integrador / configuración | Enlace RS485 Deye, ChirpStack en `LPS8v2`, Home Assistant, scripts de doble perfil Shelly y alertas |

## Fases y coste

| Fase | Qué se hace | Termina cuando |
| :--- | :--- | :--- |
| 1. Smart Load y lectura Deye | El Deye habilita `GEN` (`88/78 %`, `0 W`) y se conecta lectura RS485 | La Bomba 1 solo bombea con excedente solar sin bloqueos al 100 % |
| 2. Cuadro único, antena tejado y depósito | Cuadro completo, antena 868 MHz exterior, sonda `PS-LB-I5` + boya + contador `1¼"` | Todos los cortes, caudales y avisos funcionan con la Bomba 1 sin abrir zanjas |
| 3. Medir y aforar (4–8 semanas) | Consumo real de agua, caudal de Bomba 1 y prueba de la bomba actual del Pozo 2 | Se decide entre conservar bomba Pozo 2 + VFD o bomba inox nueva + VFD |
| 4. Obra y conexión Pozo 2 | Zanja de 240 m, tubería, cable `3G6`, unión reforzada y VFD en Pozo 2 | Ambos pozos alternan automáticamente y hacen respaldo mutuo (*failover*) |

| Partida (IVA incluido) | Estimación |
| :--- | ---: |
| **1. Control, cuadro único, antena exterior, Mini-SAI y depósito unificado** | **820 – 1.205 €** |
| **2. Conectar el Pozo 2** *(zanja por cuenta propia, tubería, cable 3G6, unión reforzada, boletín y analítica)* | **2.145 – 3.455 €** |
| *Subtotal infraestructura y control (sin equipo de bombeo Pozo 2)* | *2.965 – 4.660 €* |
| **3A. Equipo Pozo 2 si sirve su bomba actual** *(solo Variador VFD IP65 estándar)* | **180 – 240 €** |
| **3B. Equipo Pozo 2 con bomba nueva** *(Bomba inox potable 3~230 V + VFD estándar, o Grundfos SQ)* | **520 – 790 €** |
| **TOTAL PROYECTO COMPLETO (con Pozo 2 equipado)** | **3.145 – 4.900 €** *(3A)* / **3.485 – 5.450 €** *(3B)* |

> Estimación orientativa para toma de decisiones, no oferta cerrada. Contratar la excavación completa a terceros añade ~3.000 – 5.300 €. Subir los 188 m de tubería nueva de `Ø40` a `Ø50 PN16` añade solo ~140 € y reduce a un tercio la fricción de ese tramo. La ejecución eléctrica corresponde a un instalador autorizado.

## Documentos

- [Memoria técnica con cálculos, hidráulica y ajustes](PROPUESTA%20CLAUDE/MEMORIA_TECNICA.md)
- [Trazado actualizado para Google Earth](PROPUESTA%20CLAUDE/Propuesta_Claude.kml)
- [KML original del emplazamiento](Proyecto%20Deposito%20de%20agua%20y%20suministros.kml), [mapa](MAPA%201.png) y [vista 3D](MAPA%203D.png)

## Propuesta alternativa inicial (Gemini)

Referencia del estudio comparativo previo (arquitectura distribuida en pozos): [visualizador interactivo](https://sadockdog.github.io/proyecto-suministro-agua/propuesta-gemini/), [alcance](Alcance_del_Proyecto_Abastecimiento_Agua.md), [memoria](Proyecto_Mejora_Abastecimiento_Agua.md), [comparativa Ubiquiti vs LoRaWAN](Comparativa_Arquitecturas_Ubiquiti_vs_LoRaWAN.md) y [KML](Proyecto_Agua_Telecontrol_GoogleEarth.kml).
