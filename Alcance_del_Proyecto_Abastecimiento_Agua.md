# Documento de Alcance del Proyecto
## Mejora, Electrificación, Telecontrol e Integración Solar del Sistema de Abastecimiento de Agua

| Campo | Detalle |
| :--- | :--- |
| **Emplazamiento** | Finca rural — Cortijo Miracielo, Arroyomolinos de León (~38,027°N, 6,454°W) |
| **Sistema eléctrico base** | Instalación fotovoltaica 100% aislada (*off-grid*): **Inversor híbrido Deye 6 kW monofásico (230 V / 50 Hz)** + **6 kWp PV** (2 strings) + **Batería Litio 48 V / 628 Ah (~32 kWh útiles)** |
| **Depósito de almacenamiento** | Cilíndrico, altura ~3 m × radio ~2 m → capacidad total **~37.700 litros** (~125,7 L/cm) |
| **Conectividad vivienda** | Internet por satélite + WiFi doméstico + brazo metálico en tejado con visión directa a los 3 puntos remotos |
| **Visualizador interactivo** | [https://sadockdog.github.io/proyecto-suministro-agua/propuesta-gemini/](https://sadockdog.github.io/proyecto-suministro-agua/propuesta-gemini/) |
| **Repositorio técnico** | [https://github.com/SADOCKDOG/proyecto-suministro-agua](https://github.com/SADOCKDOG/proyecto-suministro-agua) |

---

## 1. Objeto y Objetivos del Proyecto

El presente documento define el **alcance técnico, funcional y operativo** para modernizar el sistema actual de abastecimiento de agua de la finca, partiendo de la infraestructura ya existente e integrando el control del agua directamente con el inversor fotovoltaico **Deye 6 kW**.

Los objetivos concretos que debe resolver la instalación son:

1. **Incorporar el Pozo 2 al suministro del depósito**, sustituyendo el actual grupo electrógeno de gasolina por una acometida eléctrica estable de 230 V y una nueva línea de impulsión independiente.
2. **Dotar de protección contra trabajo en vacío por hardware local** a ambas bombas (Bomba 1 actual y Pozo 2), evitando averías por marcha en seco sin depender de las comunicaciones.
3. **Medir y controlar automáticamente el llenado del depósito (~37.700 L)** con lectura continua de nivel (0–100% y litros reales), arranque/paro automático y seguridad física anti-desbordamiento, respetando la **electricidad limitada** del depósito (consumo **0 W**).
4. **Medir el caudal real aportado por cada pozo (L/min y m³ acumulados)** y ejecutar un **balanceo automático** entre Bomba 1 y Pozo 2, con conmutación automática (*failover*) si uno de los pozos entra en vacío.
5. **Integrar el bombeo directamente con el inversor Deye 6 kW** para aprovechar excedentes solares diurnos, impedir el arranque simultáneo de ambas bombas y pausar el bombeo si la vivienda se acerca al límite de 6 kW.
6. **Supervisar y operar toda la finca de forma remota** desde móvil/PC sobre el acceso a Internet por satélite, manteniendo la operación automática **100% en local** aunque caiga Internet.

---

## 2. Punto de Partida: Estado Actual e Infraestructura Reutilizada

A partir del levantamiento cartográfico (`Proyecto Deposito de agua y suministros.kml`) y los datos confirmados de la instalación:

| Punto | Cota (m s.n.m.) | Distancia / Azimut desde Vivienda | Qué existe actualmente (Se aprovecha) | Carencia actual que resuelve el proyecto |
| :--- | :---: | :---: | :--- | :--- |
| **Vivienda (Base)** | 639,2 m | 0 m (Base) | Inversor Deye 6 kW + 6 kWp + 32 kWh Litio (Solarman/RS485), Internet satélite, WiFi y **brazo metálico en tejado** con visión directa a los 3 puntos (apertura total 90,8°). | Sin sistema de control de agua ni enlace con los pozos y el depósito. |
| **Bomba 1 (Pozo actual)** | 644,6 m | 110 m · 208,8° (SSO) | Pozo en producción, bomba sumergible, **acometida 230 V existente** e **impulsión de 166 m** (+41,6 m desnivel) al depósito. | Sin protección en vacío, sin medición de caudal y sin arranque/paro ni supervisión remota. |
| **Pozo 2 (Nuevo pozo)** | 632,6 m | 132 m · 299,5° (ONO) | Pozo perforado con bomba actual *(reutilizable si su placa confirma 230 V y altura ≥ 95–105 m.c.a.)*. | Funciona con grupo de gasolina; sin electricidad, sin impulsión al depósito (+53,5 m desnivel), sin protección ni control. |
| **Depósito de Agua** | 686,2 m | 281 m · 211,8° (SSO) | Depósito cilíndrico de **~37.700 L** en cota alta (+46,9 m sobre vivienda → ~4,7 bar estáticos) y **bajada PVC de 275 m** a casa. | Electricidad limitada; sin medición de nivel ni corte automático de llenado. |
| **Arqueta registro** | 640,4 m | 51 m · 229,2° (SO) | Arqueta existente en el trazado de bajada PVC hacia la vivienda. | Se aprovecha como punto de paso de la zanja compartida (Propuesta 2) y opcionalmente para detector de fugas. |

---

## 3. Cribado Tecnológico Aplicado (Criterio de Integración Deye 6 kW)

Al establecer como requisito que el control del agua esté **integrado directamente con el inversor Deye 6 kW**, se aplica el siguiente cribado técnico:

- **Soluciones desestimadas (fuera de alcance):**
  - **4× PLC Siemens LOGO! 8.4 independientes (~1.870 €):** No integran de forma directa/nativa los datos del inversor Deye/Solarman, duplican el hardware de lógica al exigir igualmente una pasarela para el Deye y encarecen el proyecto.
  - **Ubiquiti + Kit Solar y Batería en el Depósito:** Descartado por coste (~550 €), mantenimiento de baterías en cota alta y consumo continuo (~12 W 24/7) frente a sensores LoRaWAN de **0 W** con pila de 5–10 años.
  - **Control dependiente de nubes cerradas (Solarman Cloud / Milesight Cloud):** Descartado; toda la automatización debe correr **100% en local** dentro de la vivienda sin depender de la conexión por satélite.
- **Arquitectura retenida (2 opciones finalistas 100% compatibles con Deye 6 kW):**
  - **Cerebro común obligatorio:** **Mini-PC (Home Assistant + Node-RED) + SAI 800 VA**, conectado en local al inversor **Deye 6 kW** mediante **conversor USB-to-RS485 aislado** (o integración local WiFi Solarman).
  - **Finalista 1 (Recomendada por defecto):** **LoRaWAN 868 MHz completo** (Gateway en tejado + nodos Clase C en pozos + sensor a pilas 0 W en depósito). Menor coste, menor consumo (~9–11 W) y señal 868 MHz que atraviesa encinas a 360°.
  - **Finalista 2 (Solo si se desean cámaras IP / WiFi en los pozos):** **Híbrida** — Ubiquiti airMAX (`LAP-120` + 2× `Loco5AC`) + módulos **Waveshare Modbus TCP (B)** en ambos pozos (donde hay 230 V), manteniendo **LoRaWAN a pilas (0 W)** en el depósito.

---

## 4. Alcance Detallado por Especialidades

### 4.1. Partida A — Obra Civil y Red Hidráulica

1. **Trazado de nueva impulsión Pozo 2 → Depósito (Propuesta 2 vía Arqueta — Recomendada):**
   - Apertura de zanja única de **~350–360 m totales**, aprovechando los **~125 m iniciales** (tramo Pozo 2 → zona Arqueta/Vivienda) para compartir trazado con la acometida eléctrica 230 V (respetando separación normativa de 20–30 cm y señalización).
   - Tendido de tubería independiente de polietileno de alta densidad **PE100 Ø50 mm PN10/PN16** (~348 m; recomendable PN16 en el tramo inferior más cercano al pozo) hasta la entrada superior del depósito.
   - **Restricción crítica obligatoria:** En ningún caso se inyectará el bombeo en la tubería de PVC existente de bajada por gravedad hacia la vivienda, para evitar sobrepresiones y golpes de ariete.
2. **Equipamiento hidráulico en boca de Bomba 1 y Pozo 2 (estandarizado):**
   - En cada pozo: válvula antirretorno reforzada (crítica en Pozo 2 por columna estática de +53,5 m), válvula de corte de bola, filtro de malla en "Y" previo al contador, manómetro con glicerina (0–16 bar), ventosa/purgador de aire y **caudalímetro de chorro múltiple DN32/40 con emisor de pulsos reed** (1 pulso / 1 L ó 10 L).
3. **Equipamiento hidráulico de seguridad en Depósito:**
   - Instalación de **interruptor de nivel por boya ("Nivel Muy Alto")** ajustado al ~96% (~2,85 m) y verificación/acondicionamiento de rebosadero mecánico seguro.

---

### 4.2. Partida B — Electrificación del Pozo 2 y Protección Eléctrica

1. **Nueva acometida subterránea 230 V (Vivienda → Pozo 2, ~145–150 m):**
   - Salida protegida desde el cuadro general de la vivienda (salida `UPS` del Deye 6 kW) con magnetotérmico y diferencial dedicado.
   - Tendido de cable subterráneo de cobre **RV-K 0,6/1 kV 3G16 mm²** *(dimensionado para ejemplo de bomba monofásica de 1,5–2,2 kW con caída de tensión < 3,5% según REBT; reajustable a 3G10 mm² si la bomba real fuera ≤ 1,1 kW)* bajo tubo corrugado rojo doble pared Ø63–75 mm con cinta de señalización eléctrica.
2. **Cuadros eléctricos estancos IP65 y protección contra trabajo en vacío (Bomba 1 y Pozo 2):**
   - En **Pozo 2** (cuadro nuevo) y **Bomba 1** (adecuación): envolvente estanca IP65, diferencial **30 mA superinmunizado (Tipo A-SI)** para evitar disparos por tormentas rurales, magnetotérmico curva C/D, protector contra sobretensiones transitorias **SPD Tipo 2** y toma de tierra local con pica.
   - **Protección hardware local contra marcha en seco (ambos pozos):** Cuadro electrónico **Toscano Vigilec V1M / V1N** (detección de trabajo en vacío sin sondas por factor de potencia $\cos\varphi$ / bajacarga, rearme temporizado automático, entrada de mando remoto libre de potencial y salida de contacto de alarma).
   - *Mejora recomendada en Pozo 2:* Valorar sustitución del Vigilec por un **Variador de Frecuencia (VFD 2,2 kW con detección de vacío)** para arrancar suavemente la bomba, eliminando el pico de arranque sobre el inversor Deye de 6 kW y los golpes de ariete en los 348 m de tubería.
3. **Depósito de agua:**
   - **Cero actuaciones eléctricas** (se respeta la limitación eléctrica actual).

---

### 4.3. Partida C — Instrumentación, Comunicaciones y Telecontrol

#### Equipamiento común en Vivienda (Cerebro + Integración Deye 6 kW)
- **Conversor industrial USB-to-RS485 con aislamiento galvánico** (ej. Waveshare) conectado del puerto RS485/Modbus del Deye 6 kW al Mini-PC *(alternativa sin cable: lectura local WiFi Solarman)*.
- **Mini-PC Intel N100** (~8 W) ejecutando **Home Assistant + Node-RED** 100% en local.
- **SAI (UPS) 800 VA** respaldando Router satélite + Mini-PC + Antena/Gateway del tejado.
- **Acceso remoto seguro:** VPN saliente **Tailscale** (funciona bajo CGNAT de Internet satélite sin abrir puertos) + alertas instantáneas vía Telegram / App móvil Home Assistant.

#### Equipamiento de campo según opción finalista elegida

| Punto | Finalista 1 (Recomendada): LoRaWAN 868 MHz | Finalista 2 (Con Cámaras IP): Híbrida |
| :--- | :--- | :--- |
| **Vivienda (Tejado)** | 1× **Gateway LoRaWAN 868 MHz** (`Milesight UG65` IP65 o `RAK7268V2/Dragino LPS8v2` + antena ext. 5 dBi) en brazo metálico. | 1× **Ubiquiti `LAP-120`** (sectorial 120° al azimut 254°) + `ETH-SP-G2` en brazo tejado + 1× **Mini-Gateway LoRaWAN** (`LPS8v2/RAK7268`) para el depósito. |
| **Bomba 1 (110 m)** | 1× **Controlador LoRaWAN Clase C** (`Milesight UC300` industrial con reglas IF-THEN o `Dragino LT-22222-L`) + fuente 24 V + antena ext. 868 MHz. | 1× **Ubiquiti `Loco5AC`** + PoE 24 V + `ETH-SP-G2` + 1× **Waveshare `Modbus POE ETH Relay (B)`** + fuente 24 V. |
| **Pozo 2 (132 m)** | 1× **Controlador LoRaWAN Clase C** (`Milesight UC300` o `Dragino LT-22222-L`) + fuente 24 V + antena ext. 868 MHz. | 1× **Ubiquiti `Loco5AC`** + PoE 24 V + `ETH-SP-G2` + 1× **Waveshare `Modbus POE ETH Relay (B)`** + fuente 24 V. |
| **Depósito (281 m · 0 W)** | 1× **Sensor LoRaWAN a pila (5–10 años)**: `Dragino DDS75-LB` (ultrasónico en tapa) o `Milesight EM500-SWL` (sonda sumergible 0–5 m). | **Idéntico a Finalista 1** (`Dragino DDS75-LB` o `Milesight EM500-SWL`, 0 W sin placa solar ni batería externa). |

---

### 4.4. Partida D — Lógica Funcional, Gestión Solar Deye y Seguridad *Fail-Safe*

1. **Integración en tiempo real con Deye 6 kW:**
   - **Bombeo prioritario con excedentes solares:** Llena el depósito de 37.700 L automáticamente entre consignas configurables (ej. arranque < 65%, parada 95%) cuando **producción PV > consumo casa + 1,5 kW** o **batería SoC ≥ 88%**.
   - **Protección de potencia del inversor (6 kW):**
     - **Enclavamiento estricto:** Impide el arranque simultáneo de Bomba 1 y Pozo 2.
     - **Deslastre automático (*Load Shedding*):** Si el consumo doméstico en `UPS` supera **3,8 kW** (electrodomésticos de alto consumo), pausa la bomba activa y la reanuda automáticamente cuando baje la carga.
   - **Respaldo nocturno de emergencia:** Fuera de horas solares solo permite bombear si el depósito baja de un umbral crítico (ej. < 25%) y la batería está por encima del 40% SoC.
   - **Puerto `GEN / Smart Load` del Deye:** Se mantiene libre para eventual grupo electrógeno de respaldo (o utilizable opcionalmente para corte físico por hardware de baterías).
2. **Balanceo inteligente de ambos pozos:**
   - Modos seleccionables desde la app móvil: **alternancia por ciclos**, **equilibrio por horas de trabajo** o **reparto por volumen real bombeado (m³)** (ej. 50/50 o 65/35).
   - **Conmutación automática por pozo seco (*Failover*):** Si el Vigilec dispara por vacío (o el caudalímetro marca 0 L/min durante > 45 s con bomba en marcha), el sistema para ese pozo, aplica un tiempo configurable de recuperación del acuífero (ej. 3 h), envía alerta al móvil y **arranca automáticamente el otro pozo**.
3. **Triple capa de seguridad *Fail-Safe*:**
   - **Capa 1 (Hardware local en pozo):** El cuadro **Toscano Vigilec** corta físicamente el motor ante marcha en seco o sobrecarga sin depender del PLC ni de la radio.
   - **Capa 2 (Watchdog de comunicaciones):** Cada nodo remoto en los pozos recibe una orden temporizada renovada periódicamente; si pierde comunicación con la vivienda (> 60–120 s) o si el dato del depósito queda obsoleto, **el relé abre solo y para la bomba**.
   - **Capa 3 (Seguridad física en depósito):** Boya de nivel muy alto + rebosadero mecánico.

---

## 5. Plan de Ejecución en 4 Fases (Sin Interrumpir el Suministro Actual)

| Fase | Actuaciones principales | Condición de paso / Hito |
| :--- | :--- | :--- |
| **Fase 1: Verificación previa en campo** | Toma de datos de placa de **Bomba 1** y **Pozo 2** (kW, A, tensión, altura manométrica y caudal), verificación de diámetro tubería Bomba 1 y decisión entre **Finalista 1** vs **Finalista 2**. | Lista de compra definitiva (BOM) cerrada. |
| **Fase 2: Obra civil, hidráulica y 230 V Pozo 2** | Apertura de zanja compartida (Propuesta 2), tendido PE100 Ø50 (348 m) + tubo corrugado RV-K 3G16 mm² (150 m), instalación de válvulas, caudalímetros y cuadros Vigilec/VFD. *(Bomba 1 sigue llenando normalmente).* | Ambos pozos operativos en modo manual local con protección en vacío y medida de caudal. |
| **Fase 3: Comunicaciones, Depósito y Deye 6 kW** | Montaje de antena en brazo tejado, instalación del sensor 0 W en depósito (15 min), conexión USB-RS485 al Deye 6 kW + Mini-PC Home Assistant y puesta en línea de los nodos de Bomba 1 y Pozo 2. | Lectura en vivo en Home Assistant de Deye + nivel depósito + estado/pulsos de ambos pozos. |
| **Fase 4: Programación y Pruebas de Aceptación** | Programación de reglas solares/balanceo, calibración 0–300 cm ↔ 0–37.700 L, pruebas *fail-safe* (simulacro de pozo seco, desconexión de radio y sobrecarga > 3,8 kW) y alta de acceso móvil VPN Tailscale. | Entrega del sistema operativo en automático 24/7 con alertas activas. |

---

## 6. Exclusiones y Partidas Condicionadas

Quedan **fuera del presupuesto base de materiales** y sujetas a contratación/confirmación aparte:
1. **Excavación, cama de arena y tapado de zanja (~360 m totales):** a valorar con maquinaria/contratista local.
2. **Sustitución de la bomba sumergible del Pozo 2:** solo aplicaría si, tras consultar su placa en Fase 1, no fuera 230 V monofásica o su curva H-Q no alcanzara los ~95–105 m.c.a. requeridos.
3. **Mano de obra de instalación, fontanería, montaje de cuadros y legalización/boletín REBT** de la nueva línea subterránea de 230 V.
4. **Ampliaciones opcionales no sumadas:** contador detector de fugas en la Arqueta registro (~135 € + emisor LoRa) y cámaras IP de videovigilancia (posibles solo en Finalista 2).

---

## 7. Resumen Económico Orientativo (Solo Materiales, IVA Incluido)

| Partida | Finalista 1 (Recomendada): Deye + HA + LoRaWAN | Finalista 2 (Con Cámaras IP): Deye + HA + Ubiquiti + LoRa |
| :--- | :---: | :---: |
| **1. Obra hidráulica Pozo 2** (350 m PE100 Ø50 PN10/16, piezas, antirretornos, ventosas, filtros, manómetros) | ~1.050 € | ~1.050 € |
| **2. Electrificación Pozo 2** (150 m RV-K 3G16 mm², corrugado Ø63–75, cuadro IP65, A-SI, SPD, tierra) | ~1.200 € | ~1.200 € |
| **3. Protección bombas + Caudalímetros + Boya** (2× Vigilec, 2× caudalímetro pulsos, 1× boya depósito) | ~790 € | ~790 € |
| **4. Deye RS485 + Cerebro HA/SAI + Coms + Nivel 0 W** | **~775 €** *(Dragino)*<br>**~1.190 €** *(Milesight + DDS75)*<br>**~1.515 €** *(Milesight Sumergible)* | **~1.060 €** *(con DDS75)*<br>**~1.385 €** *(con EM500-SWL)* |
| **TOTAL MATERIAL ORIENTATIVO** *(sin excavación ni mano de obra)* | **~3.815 – 4.555 €** | **~4.100 – 4.425 €** |

*(Las referencias exactas de cada fabricante, documentación técnica oficial y enlaces de compra en Amazon España están disponibles de forma interactiva en [https://sadockdog.github.io/proyecto-suministro-agua/propuesta-gemini/](https://sadockdog.github.io/proyecto-suministro-agua/propuesta-gemini/)).*
