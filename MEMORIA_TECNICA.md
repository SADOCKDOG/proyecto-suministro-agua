# Memoria técnica de la solución definitiva mejorada

Cálculos, justificación de mejoras y ajustes de la [propuesta interactiva](https://sadockdog.github.io/proyecto-suministro-agua/), del [esquema completo animado de 28 equipos](https://sadockdog.github.io/proyecto-suministro-agua/equipos.html) y del [pliego técnico A4 para instalador y pocero](https://sadockdog.github.io/proyecto-suministro-agua/instalador.html). No sustituye al proyecto/memoria reglamentaria ni a la verificación en campo.

## 1. Arquitectura adoptada y mejoras de fiabilidad

- **Inversor:** `Deye SUN-6K-SG05LP1-EU-AM2-P` (6 kW monofásico aislado, batería litio 48 V / 628 Ah; modelo confirmado en la etiqueta). **Pendiente:** el tubo de cables entra por el pasacables de `GEN`, y los de `LOAD` y `GRID` están vacíos; abrir y confirmar que el grupo electrógeno está en `GEN` y la casa en `LOAD`.
  - **Alimentación de bombas:** desde `LOAD`, en un circuito propio repartido antes del cuadro de la casa. El borne `GEN` queda para el grupo electrógeno: el manual prohíbe conectar a la vez el grupo y una carga inteligente en `GEN`. El corte por batería baja lo hace **solo Home Assistant** (arranque con ≥ `88 %`, sol a más de 10° y al menos 500 W solares, o batería ≥ `97 %`; parada por debajo del `80 %`). Si la central falla, la orden caduca en 25 min; en manual no hay corte por batería. *Alternativa no adoptada:* pasar el grupo a `GRID` (*GEN connect to grid input*) y usar `GEN` como *Smart Load*; exigiría confirmación de Deye de que ambas funciones trabajan a la vez en aislada.
  - **Telemetría local:** conversor aislado **`USB-RS485`** conectado al puerto Modbus del Deye para lectura directa cada 5 s desde Home Assistant (100 % local, inmune a caídas de Internet o bloqueos de nube).
- **Cuadro único en sala de baterías (circuito de control y circuito de bombas, ambos desde `LOAD`):**
  - **Circuito de control 24/7 (`LOAD` → magnetotérmico `2P 6A`):** alimenta `Shelly Pro EM-50`, `Shelly Pro 2` y un **Mini-SAI DC con salidas de 12 V** (`Home Assistant Green`) **y 5 V** (`Dragino LPS8v2`). Garantiza medida continua de la vivienda con referencia exacta de tensión/fase y protege la memoria eMMC de la central ante cortes.
  - **Circuito de bombas:** magnetotérmico `2P` ≤ 32 A, protector de sobretensión/subtensión ajustable (40 A, ~255 V), **dos diferenciales independientes de 30 mA** (superinmunizado en Bomba 1; **Tipo F** en Pozo 2 para soportar filtro EMC + capacitancia de 185 m de cable enterrado sin disparos intempestivos ni pérdida simultánea de ambos pozos), magnetotérmicos independientes, contactores `K1`/`K2` (25 A) con bloqueo cruzado NC y **conmutador rotativo de 4 posiciones en tapa (`0 — AUTO — MAN B1 — MAN P2`)**. Los contactos secos de `EM-50` y `Pro 2` actúan solo sobre el mando de los contactores. La pinza A del `EM-50` abraza únicamente la rama de la casa; si abrazara toda la salida `LOAD`, contaría la bomba dos veces.
- **Bomba 1:** se conserva; su corte en vacío lo ejecuta localmente `Shelly Pro EM-50` ([`configuracion/shelly-em50-doble-perfil.js`](configuracion/shelly-em50-doble-perfil.js)) vigilando tanto potencia activa como **factor de potencia ($\cos\varphi$)** tras `15 s` de arranque.
- **Pozo 2 (estándar universal, sin bloqueo propietario):**
  - **Opción A (reutilización):** si el aforo y la etiqueta confirman que la bomba actual del Pozo 2 es **trifásica de 230 V** (un motor monofásico con condensador no es compatible con un variador de salida trifásica) y alcanza ~95–105 m.c.a., se conserva instalando un **Variador de Frecuencia (VFD) estándar IP65 (`1~230 V`, 1,5–2,2 kW)** en boca de pozo.
  - **Opción B (renovación estándar):** bomba sumergible multicelular en acero inoxidable / Noryl certificado para agua potable **`3~230 V` (1,1–1,5 kW)** (*Pedrollo 4SR 2/17-S*, 108 m a 1,8 m³/h y 94 m a 2,4 m³/h; motor de serie a 400 V, **pedirlo a 230 V**) gobernada por **VFD estándar entrada `1~230 V` → salida `3~230 V`** (o *Grundfos SQ* `1~230 V` con electrónica integrada, sin variador y elegida por curva para ~98 m a 2,4 m³/h). Ambos garantizan arranque automático por contacto/puente físico al recibir 230 V, rampa suave sin pico de corriente ni golpe de ariete y repuesto en 24 h en España.
- **Depósito unificado (0 W, 1 sola radio/pila) y enlace 868 MHz:**
  - Un único nodo **Dragino PS-LB-I5** mide altura de agua (sonda `0–5 m`), cuenta en **`GPIO_EXTI` (`AT+INTMOD=4,0`, firmware ≥ 1.2.1)** los pulsos de un **contador de agua potable en latón certificado MID `1¼" (DN32)` chorro múltiple (`1 pulso / 10 L`)**, y vigila en **`IN2`** una boya Reed de contacto normalmente cerrado (96 %), decodificado mediante [`configuracion/chirpstack-ps-lb-codec.js`](configuracion/chirpstack-ps-lb-codec.js).
  - El gateway **Dragino LPS8v2** (con servidor LoRaWAN **ChirpStack v4** local integrado) saca mediante coaxial de baja pérdida (`LMR-200`, 4–6 m) una **antena exterior omnidireccional 868 MHz (5 dBi)** al brazo metálico existente en el tejado, superando muros y encinar y alargando la vida de la pila (el fabricante indica hasta 5 años).

## 2. Distancias (KML original en [`cartografia/emplazamiento-original.kml`](cartografia/emplazamiento-original.kml))

| Tramo | Longitud en planta |
| :--- | ---: |
| Cable sala de baterías – arqueta – Pozo 2 | 51 + 124 = 176 m (adquirir ~185 m) |
| Tubería nueva Pozo 2 – arqueta – unión Bomba 1 | 124 + 64 = 188 m |
| Tubería existente compartida Bomba 1 – Depósito | ~166–171 m |
| Zanja total (compartiendo tramo Pozo 2 – arqueta con cable) | 124 + 64 + 51 = 240 m |
| Alternativa con tubería 100 % independiente: tubo / zanja | 348 m / 399 m |

*Nota:* Verificar en campo los metros interiores desde el punto KML de entrada de agua a la vivienda hasta la ubicación exacta del inversor en la sala de baterías.

## 3. Hidráulica del Pozo 2 y protección de la unión

Altura manométrica total:
$$H_{\text{total}} = 53{,}5\text{ m (desnivel)} + 3{,}0\text{ m (entrada superior)} + H_{\text{din pozo}} + 2{,}5\text{ m (accesorios/contador DN32)} + h_f$$

Pérdidas por Hazen-Williams ($C = 145$) en ~360 m totales (`188 m nuevos + 172 m existentes`). Si el tramo nuevo es `PE100 Ø40 PN16` ($\varnothing_{\text{int}} = 32{,}6\text{ mm}$) — o mejora opcional `PE100 Ø50 PN16` ($\varnothing_{\text{int}} = 40{,}8\text{ mm}$, que baja un 67 % la fricción en los 188 m nuevos por ~140 € más):

| Caudal | Pérdida total (todo Ø40) | Pérdida (188 m Ø50 + 172 m Ø40) | $H_{\text{total}}$ requerida (agua a 30 m) | Bomba tipo 1,1–1,5 kW (curva ref.) |
| ---: | ---: | ---: | ---: | ---: |
| 1,8 m³/h | 5,1 m | 3,3 m | 94 m | ~120 m |
| 2,4 m³/h | 8,7 m | 5,7 m | 98 m | ~102 m |
| 3,0 m³/h | 13,2 m | 8,7 m | 102 m | ~83 m |

Punto de trabajo diseño: **~2,2 – 2,5 m³/h** (el contador `DN32 / 1¼"` introduce $< 0{,}2\text{ m}$ de pérdida frente a $> 1{,}5\text{ m}$ de una turbina de `1"`).

**Equipamiento obligatorio en la unión (`Bomba 1`):**
1. **Presión máxima a caudal nulo:** Una bomba para ~100 m de trabajo alcanza 145–165 m a válvula cerrada. Con nivel a 30 m y +12 m hasta la unión, la presión estática máxima en la Te puede rondar **10,5 – 12,3 bar** (superior a un tubo `PN10`). Es obligatorio realizar **prueba hidráulica previa** de la tubería existente e instalar **válvula de seguridad (alivio)** conectada directamente a la Te, sin filtro ni llave delante. Tarado inicial **8 bar**: por encima de la presión normal (~5 bar = 41 m de desnivel + 5,5 m de entrada y accesorios + ~4 m de fricción) y por debajo de la presión admisible probada.
2. **Doble antirretorno en el ramal del Pozo 2:** Antirretorno `PN16` en boca del Pozo 2 **y segundo antirretorno de muelle inox `PN16` justo antes de la Te de unión en Bomba 1**, evitando que la Bomba 1 presurice a contracorriente los 188 m del ramal del Pozo 2.
3. **Filtro en "Y" y ventosa bifuncional (`PN16`):** El filtro se monta en la llegada del Pozo 2, antes del 2.º antirretorno, y retiene la arena (nunca en el ramal de la válvula de seguridad, porque al atascarse la anularía); la ventosa purga bolsas de aire acumuladas y amortigua el golpe de ariete en paradas bruscas de la Bomba 1.

## 4. Sección de cable al Pozo 2 (230 V monofásico, $\kappa = 48$)

$$\Delta U\,(\%) = \frac{2 \cdot L \cdot P}{\kappa \cdot S \cdot U^2} \cdot 100$$

Con $L = 185\text{ m}$ y potencia absorbida de entrada al variador de $1.500\text{–}1.700\text{ W}$ ($\cos\varphi \approx 0{,}95$ con etapa rectificadora/VFD y arranque progresivo sin pico de corriente):

| Sección `RV-K 0,6/1 kV` | Caída a 1.500 W | Caída a 1.700 W | Observación |
| ---: | ---: | ---: | :--- |
| `3G4 mm²` | 5,5 % | 6,2 % | Excede el 5 % reglamentario REBT para fuerza |
| **`3G6 mm²`** | **3,6 %** | **4,1 %** | **Cumple `< 5 %` REBT gracias al arranque suave del VFD** |
| `3G10 mm²` | 2,2 % | 2,5 % | Recomendada si la bomba del Pozo 2 supera 1,5 kW nominales o arranca sin VFD |

*Advertencia importante:* Si al revisar la bomba existente del Pozo 2 se decidiera arrancarla **directamente a 230 V sin variador (VFD)**, el pico de arranque (30–45 A, $\cos\varphi \approx 0{,}6$) provocaría una caída transitoria $> 11\%$ en `3G6`, por lo que el **VFD (o bomba con arranque suave integrado)** es condición obligatoria para mantener la sección `3G6 mm²`.

## 5. Balance energético solar

- **Batería:** $48\text{ V} \times 628\text{ Ah} = 30{,}1\text{ kWh}$ nominales ($32{,}1\text{ kWh}$ a $51{,}2\text{ V}$ LiFePO4).
- **Histórico invernal (diciembre 2026, Deye Cloud):** $273\text{ kWh}$ producidos ($8{,}8\text{ kWh/día}$) y $228{,}3\text{ kWh}$ consumidos por la vivienda ($7{,}4\text{ kWh/día}$).
- **Coste energético específico del agua:** A ~95 m.c.a. y rendimiento global $\eta \approx 45\%$, elevar $1\text{ m}^3$ consume $\approx 0{,}58\text{ kWh}$. Reponer un consumo diario típico de $1.000\text{–}2.000\text{ L/día}$ requiere solo **$0{,}6\text{–}1{,}2\text{ kWh/día}$**, plenamente cubiertos por la energía solar que hoy se pierde por recorte a partir del mediodía (el 31/12 la producción cayó de $4{,}7\text{ kW}$ a $\sim 0{,}2\text{ kW}$ a las 14:00 h al llegar al 100 % SoC).
- **Consumo de telecontrol 24/7:** `Home Assistant Green` (~3 W) + `LPS8v2` (~2,5 W) + `2× Shelly Pro` (~2,5 W) = **~8 W continuos** ($\approx 0{,}19\text{ kWh/día}$, menos del 0,7 % de la batería).

## 6. Tabla de parámetros y consignas iniciales

| Parámetro | Valor inicial | Equipo responsable |
| :--- | :--- | :--- |
| Corte por batería baja | Arranca con ≥ `88 %` y para por debajo del `80 %` | Home Assistant |
| Puerto `GEN` | `Generator Input` (grupo electrógeno), sin cambios | Inversor Deye |
| `off grid immediately off` (si existe en firmware) | **Desmarcado** | Inversor Deye |
| Corte por sobretensión / subtensión | `> 255 V` / `< 190 V` (rearme auto 30 s) | Protector carril DIN |
| Deslastre por consumo total (casa + bomba) | `> 5,3 kW` durante `10 s` (rearme tras `3 min` `< 3,5 kW`) | `Shelly Pro EM-50` ([script](configuracion/shelly-em50-doble-perfil.js)) |
| Vacío **Perfil Bomba 1** (motor directo) | Tras `15 s`: $P < P_{\text{mín,B1}}$ **o** $\cos\varphi < \text{PF}_{\text{mín,B1}}$ durante `5 s` | `Shelly Pro EM-50` + `Pro 2` |
| Bomba sin corriente (protector de tensión, diferencial o térmico abiertos) | Tras `15 s`: $P < 4\text{ W}$ durante `5 s`. Se apaga y avisa; espera `15 min`, no cuenta como pozo seco | `Shelly Pro EM-50` + Home Assistant |
| Vacío **Perfil Pozo 2** (con VFD) | Tras `60 s` de rampa: $P < P_{\text{mín,P2}}$ (900 W iniciales, calibrar con agua) durante `8 s`. El Optidrive E3 no incluye detección de pozo seco | `Shelly Pro EM-50` + `Pro 2` |
| Variador del Pozo 2 | Puente 1–2, `P-30 = Auto-0`, `P-07/P-08/P-09` según etiqueta; rampa por confirmar con el fabricante del motor | Optidrive E3 |
| Recuperación de pozo tras vacío | `3 horas` de descanso (se guarda la hora de fin y resiste reinicios) y relevo al otro pozo tras `2 min` | Home Assistant ([YAML](configuracion/home-assistant-agua.yaml)) |
| Nivel depósito: arranque / parada normal | `75 %` (28.300 L) / `92 %` (34.700 L) | Home Assistant |
| Permiso solar para arrancar / seguir | Sol > `10°`, batería ≥ `88 %` y ≥ `500 W` solares (o batería ≥ `97 %`) / sol > `5°` y batería ≥ `80 %` | Home Assistant |
| Dato del depósito caducado | `25 min` sin mensajes: para y avisa | Home Assistant |
| Boya de seguridad nivel muy alto | `96 %` (36.200 L, entrada `IN2` de `PS-LB-I5`) | `Dragino PS-LB-I5` → Parada y alerta en el siguiente envío (≤ 10 min, ~420 L) |
| Intervalo radio nivel + pulsos caudal (`GPIO_EXTI`) | Cada `10 min` (`AT+INTMOD=4,0` cuenta pulsos continuamente) | `Dragino PS-LB-I5` |
| Caducidad autónoma de orden (*Watchdog*) | `25 min` (`toggle_after = 1500 s`, que la central renueva cada `5 min`) | `Shelly Pro 2` |
| Tiempo muerto entre cambio de bombas | `2 min` | Home Assistant + `Shelly Pro 2` |

*Modo manual:* con el selector en `MAN` no actúan los cortes automáticos por vacío, depósito lleno, batería baja ni consumo de la casa; el EM-50 solo avisa. Usarlo con vigilancia.

*Seguridad volumétrica ante caída total de radio:* A $2{,}5\text{ m}^3/\text{h}$, en los 25 minutos máximos de caducidad entran $\sim 1.040\text{ L}$ ($\sim 2.080\text{ L}$ si además el último dato ya tenía 25 minutos), frente a los $\sim 3.000\text{ L}$ libres entre el 92 % y el rebosadero (100 %).

## 7. Seguridad eléctrica y prescripciones REBT

- **Régimen de neutro en aislada:** Verificar puente/relé neutro-tierra (*Signal Island Mode*) del Deye para garantizar el disparo efectivo de ambos diferenciales de 30 mA.
- **Selectividad y separación:** Magnetotérmico general de 40 A en la salida `LOAD` (6 mm² según manual SG05LP1; máximo del inversor, 28,7 A), con reparto hacia la casa y hacia el circuito de bombas, este último dividido en dos líneas independientes, cada una con su propio diferencial de 30 mA (Tipo A-SI en Bomba 1; **Tipo F** en Pozo 2 con variador) y su magnetotérmico calibrado a la placa de cada motor/VFD.
- **Separación de circuitos:** control y bombas comparten origen (`LOAD`), pero no protecciones: no cruzar sus neutros aguas abajo de los diferenciales. Ninguna carga en `GEN` mientras lo use el grupo.
- **Tierras:** Conductor de protección continuo en toda la línea y pica local en Pozo 2 medida con telurómetro.

## 8. Programación entregada y pendiente de campo

**Entregado y probado solo en simulación, en [`configuracion/`](configuracion/):** script mJS de doble perfil y deslastre para `Shelly Pro EM-50`; decodificador JavaScript ChirpStack v4 para `Dragino PS-LB-I5`; paquete completo de `Home Assistant` con Modbus RS485 Deye, reparto de m³ por pozo y automatizaciones; y [conexionado borne a borne](conexionado.html) y [pliego técnico A4 imprimible](instalador.html) con lista de referencias comerciales.

**Pendiente de verificar en visita de obra:** puerto RS485 del Deye y que sus registros coinciden con la pantalla; que repetir la orden reinicia los 25 min del Shelly Pro 2; consumo del variador en espera (umbral de 4 W); polaridad de la boya; etiqueta del inversor y de la Bomba 1; aforo del Pozo 2, etiqueta de datos de su bomba actual y analítica sanitaria; diámetro nominal y prueba hidráulica de presión de la tubería existente de la Bomba 1; metros exactos de coaxial hasta el brazo del tejado; revisión administrativa de pozos y trazado de zanja entre encinas.
