# Proyecto de Mejora, Electrificación y Telecontrol del Sistema de Abastecimiento de Agua

**Ubicación:** Finca rural (entorno Cortijo Miracielo, ~38,027°N, 6,454°W)  
**Fuente cartográfica:** `Proyecto Deposito de agua y suministros.kml`, `MAPA 1.png`, `MAPA 3D.png`

---

## 1. Análisis Topográfico y Geométrico del Emplazamiento

A partir de las coordenadas y elevaciones extraídas del archivo KML se obtienen los parámetros exactos de diseño hidráulico, eléctrico y de radioenlace:

| Punto | Cota (m s.n.m.) | Distancia a Vivienda | Azimut desde Vivienda | Elevación desde Vivienda | Estado Eléctrico |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Vivienda (Punto central / mástil)** | 639,2 m | — | — | — | Red eléctrica + Internet Satélite + WiFi |
| **Arqueta registro** | 640,4 m | 51 m | 229,2° (SO) | +1,3° | Sin electricidad |
| **Bomba 1 (Pozo actual)** | 644,6 m | 110 m | 208,8° (SSO) | +2,8° | Dispone de electricidad |
| **Pozo 2 (Pozo nuevo a incorporar)** | 632,6 m | 132 m | 299,5° (ONO) | -2,9° | **Sin electricidad** (grupo gasolina) |
| **Depósito de Agua** | 686,2 m | 281 m | 211,8° (SSO) | +9,5° | **Electricidad limitada** |

### Distancias y desniveles hidráulicos clave

| Tramo | Distancia en línea recta | Longitud trazado KML | Desnivel topográfico ($\Delta z$) | Implicación técnica |
| :--- | :---: | :---: | :---: | :--- |
| **Depósito → Vivienda** (gravedad PVC) | 281 m | **275 m** | -46,9 m | ~4,7 bar de presión estática en vivienda |
| **Bomba 1 → Depósito** (impulsión actual) | 171 m | **166 m** | **+41,6 m** | Presión estática columna: ~4,2 bar (+ nivel dinámico pozo) |
| **Pozo 2 → Depósito (Propuesta 1 - Oeste)** | 305 m | **310 m** | **+53,5 m** | 38 m menos de tubería, pero obliga a zanja eléctrica aparte |
| **Pozo 2 → Depósito (Propuesta 2 - vía Arqueta)** | 305 m | **348 m** | **+53,5 m** | Comparte ~125 m de zanja con acometida eléctrica Vivienda → Pozo 2 |
| **Vivienda → Pozo 2** (acometida eléctrica) | 132 m | ~140–150 m (real) | -6,6 m | Crítico dimensionar sección por caída de tensión |

### Hallazgos críticos del KML

1. **Apertura angular de radio desde el brazo del tejado:** Bomba 1 (208,8°) y Depósito (211,8°) están casi alineados (3° de separación), mientras que Pozo 2 está a 299,5°. La **apertura horizontal total es de 90,8°**. Esto descarta una única antena direccional estrecha (45°) en el tejado: en Ubiquiti se necesita una **sectorial de 120°** orientada al azimut ~254° (OSO).
2. **Altura manométrica elevada en el Pozo 2:** Solo el desnivel topográfico hasta el depósito es de **53,5 m**. Sumando la profundidad dinámica del agua en el pozo (estimada 15–40 m) y pérdidas de carga en ~310–350 m de tubería + accesorios (~8–15 m), la bomba del Pozo 2 deberá trabajar cómodamente entre **80 y 110 m.c.a. (8–11 bar)**.
3. **Electricidad limitada en el Depósito:** Es el principal condicionante de diseño de comunicaciones. Un enlace Ubiquiti + PLC encendido 24/7 consume ~10–14 W continuos (~250–330 Wh/día), lo que puede agotar una instalación solar pequeña en días nublados si no se refuerza o si no se usa un sensor de ultrabajo consumo (LoRaWAN a batería).

---

## 2. Evaluación Hidráulica: Propuesta 1 vs. Propuesta 2 (Nueva Impulsión Pozo 2)

| Criterio | Propuesta 1 (Borde Oeste) | Propuesta 2 (Vía Arqueta) | Opción 3 (Empalme en Bomba 1) |
| :--- | :---: | :---: | :---: |
| **Longitud tubería impulsión** | ~310 m | ~348 m (+38 m) | ~175 m (Pozo 2 → Bomba 1) |
| **Zanja eléctrica adicional** | Sí (~140 m extra Vivienda → Pozo 2) | **Ahorrada en ~125 m** (zanja compartida) | Parcial (~140 m Vivienda → Pozo 2) |
| **Total metros de zanja** | ~450 m | **~360 m** | ~315 m |
| **Funcionamiento simultáneo** | Sí, independiente | Sí, independiente | Limitado (aumenta pérdida de carga; mejor alterno) |
| **Recomendación** | Solo si se pone bombeo solar aislado en Pozo 2 | **Recomendada** si se lleva luz desde vivienda | A valorar solo si tubería Bomba 1 es $\ge \varnothing 50\text{ mm}$ PN10/16 |

### Recomendaciones hidráulicas obligatorias

- **No inyectar nunca en la línea PVC de bajada a vivienda:** La presión dinámica en la boca del Pozo 2 (6–9 bar) más los golpes de ariete al arrancar/parar podrían reventar la línea de PVC o sobrepresurizar la instalación interior de la casa. La impulsión debe ser **independiente hasta el depósito**.
- **Tubería recomendada:** Polietileno de Alta Densidad **PE100 PN10 o PN16** (preferible **PN16** en los primeros 150 m más bajos por seguridad ante golpes de ariete), diámetro **$\varnothing 50\text{ mm}$** (mínimo $\varnothing 40\text{ mm}$ si el caudal es $< 3\text{ m}^3/\text{h}$, pero $\varnothing 50\text{ mm}$ reduce drásticamente las pérdidas de carga en 350 m y ahorra energía eléctrica de por vida).
- **Zanja compartida (Propuesta 2):** Si se comparten los ~125 m entre Pozo 2 y zona Arqueta/Vivienda, el cable eléctrico debe ir bajo **tubo corrugado rojo doble pared ($\varnothing 63\text{–}75\text{ mm}$)** por encima del tubo de agua, respetando al menos 20–30 cm de separación vertical/horizontal con cinta de señalización eléctrica.

---

## 3. Electrificación del Pozo 2 (Sustitución del Grupo de Gasolina)

Para una longitud real de cable de **140–150 m** desde el cuadro de la vivienda hasta el Pozo 2, el criterio limitante según el REBT es la **caída de tensión máxima ($\le 5\%$ en fuerza, y menor durante el arranque del motor)**.

| Tipo de suministro | Potencia bomba estimada | Cable subterráneo recomendado (RV-K 0,6/1 kV Cobre) | Caída tensión aprox. (150 m) | Observaciones |
| :--- | :---: | :---: | :---: | :--- |
| **Monofásico 230 V** | 1,1 kW (1,5 CV) | **3G10 mm²** | ~3,1% | Aceptable; arranque correcto |
| **Monofásico 230 V** | 1,5–2,2 kW (2–3 CV) | **3G16 mm²** (mín. 3G10 mm²) | ~3,6% (16 mm²) / ~5,8% (10 mm²) | Con 10 mm² puede sufrir en el arranque |
| **Trifásico 400 V** | 1,5–2,2 kW (2–3 CV) | **5G4 mm²** o **5G6 mm²** | ~1,3% (4 mm²) / ~0,9% (6 mm²) | **Mucho más económico** en cable y motor más fiable |

> **Consejo técnico (Arranque suave / Variador de frecuencia):** Instalar un pequeño **variador de frecuencia (VFD)** en el Pozo 2 (incluso con entrada monofásica 230 V → salida trifásica 230 V si se cambia/adapta la bomba) elimina el pico de corriente en el arranque, evita el golpe de ariete en los 350 m de tubería e integra protección contra trabajo en vacío por baja carga.
>
> **Alternativa sin zanja eléctrica:** Si la vivienda es monofásica y llevar 150 m de cable 3G16 mm² + zanja resulta caro, valorar un **kit de bombeo solar directo** en Pozo 2 (4–6 paneles + variador solar), aunque limita el bombeo a horas de sol.

---

## 4. Elementos Necesarios en Cada Punto

### Punto 1: Bomba 1 (Pozo actual — con electricidad)
1. **Protección contra trabajo en vacío y cuadro de mando (Local, hardware):**
   - Cuadro de protección y control digital con detección de marcha en seco **sin sondas** (por factor de potencia $\cos\varphi$ / bajacarga) o **con sondas**, p. ej. **Toscano Vigilec V1M / V1N** (monofásico) o **V1Z** (trifásico).
   - *Por qué Vigilec o equivalente:* Corta la bomba localmente si el pozo se queda sin agua (sin depender de la red ni del PLC), protege contra sobrecarga/sobretensión, incorpora temporizador de rearme y ofrece **entrada de mando remoto** (contacto libre de potencial) + **salida de alarma** hacia el telecontrol.
   - Protector contra sobretensiones transitorias (**SPD Tipo 2**) y diferencial superinmunizado (**30 mA Tipo A-SI**) para evitar disparos por tormentas rurales.
2. **Instrumentación hidráulica (en arqueta o caseta en boca de pozo):**
   - Válvula antirretorno + válvula de corte + filtro de malla en "Y" + manómetro de glicerina (0–16 bar) + ventosa/purgador.
   - **Caudalímetro con emisor de pulsos** (contador woltmann o chorro múltiple DN25–DN40 con salida reed 1 pulso/1 L o 1 pulso/10 L, p. ej. B Meters / Zenner) o caudalímetro ultrasónico/electromagnético Modbus RS485.
3. **Automatización y comunicaciones (según arquitectura elegida en Sección 6):**
   - Módulo PLC/RTU con entradas digitales (pulsos de caudalímetro, confirmación de marcha, alarma de vacío) y salida a relé (orden de arranque/paro al Vigilec).
   - Caja estanca IP65 con prensaestopas y antena exterior apuntando al mástil de la vivienda.

### Punto 2: Pozo 2 (Pozo nuevo — a electrificar y conectar)
- **Misma estandarización exacta que Bomba 1** (facilita repuestos y mantenimiento):
  1. **Cuadro eléctrico IP65** alimentado desde la vivienda + pica de toma de tierra local + diferencial 30 mA superinmunizado + magnetotérmico + SPD Tipo 2.
  2. **Cuadro de bomba con protección en vacío** (Toscano Vigilec equivalente a la tensión/potencia de la bomba sumergible, o variador de frecuencia). *Verificar antes de comprar si la bomba actual del pozo sirve para 230 V/400 V y si alcanza los ~90–110 m.c.a. requeridos.*
  3. **Columna e hidráulica en boca de pozo:** Válvula antirretorno de calidad (indispensable con 53,5 m de desnivel!), válvula de bola, filtro de malla, ventosa/purgador, manómetro (0–16 bar) y **caudalímetro con emisor de pulsos** igual al de Bomba 1.
  4. **Automatización y comunicaciones:** Módulo PLC/RTU + antena exterior en mástil corto (2–3 m sobre terreno para despejar vegetación/ganado) apuntando al tejado de la vivienda.

### Punto 3: Depósito de Agua (Cota 686 m — "electricidad limitada")
1. **Medición continua de nivel (0–100%):**
   - **Sonda hidrostática sumergible de presión** (acero inoxidable IP68, salida 4–20 mA o integrada LoRaWAN, rango 0–3 m o 0–5 m según altura real del depósito). Es la opción más fiable (no le afecta la condensación, ni telarañas, ni la espuma al caer el agua).
   - *Alternativa:* Sensor ultrasónico o radar sin contacto instalado en la tapa superior (muy limpio si el depósito es cerrado y de techo plano).
2. **Corte de seguridad mecánico / hardware (Anti-desbordamiento obligatorio):**
   - **Boya / interruptor de nivel de seguridad ("Muy Alto")** + rebosadero dimensionado. Si el depósito tiene válvula mecánica de flotador en las entradas de llenado, asegurarse de que las bombas tengan presostato de seguridad o corte por caudal nulo para no trabajar a válvula cerrada.
3. **Medición de caudal de salida hacia vivienda *(recomendado, opcional)*:**
   - Un tercer contador con emisor de pulsos en la salida del depósito (o en la **Arqueta registro**, a solo 51 m de la vivienda) permite detectar automáticamente **fugas en la línea PVC de 275 m** comparando el descenso del depósito con el consumo real en casa.
4. **Alimentación eléctrica:**
   - Si se elige **Opción LoRaWAN** en el depósito: **pila interna de litio (duración 5–10 años)** — cero modificaciones eléctricas.
   - Si se elige **Opción Ubiquiti 100%**: requiere ~10–14 W continuos. Si la electricidad actual del depósito no garantiza ~300 Wh/día con 3 días de autonomía, añadir un kit solar dedicado (**panel 100 Wp + regulador MPPT + batería LiFePO4 24 V 20–30 Ah**, ~220–280 €).

### Punto 4: Vivienda (Centro de Control, Comunicaciones y Supervisión)
1. **Brazo metálico en tejado:** Antena central (Ubiquiti sectorial 120° y/o Gateway LoRaWAN 868 MHz) con **cable FTP exterior apantallado con hilo de drenaje** y **protector contra rayos/descargas Ethernet (`Ubiquiti ETH-SP-G2`)** conectado a tierra.
2. **Controlador Central ("Cerebro"):** Ejecuta el algoritmo de llenado automático, balanceo de pozos, registro histórico de caudales/volúmenes y alarmas.
3. **SAI (UPS) doméstico (~600–800 VA):** Alimenta el router satélite + controlador central + antena del tejado (~60 €), evitando ceguera en microcortes y permitiendo enviar aviso de fallo de luz.
4. **Acceso remoto sobre Internet Satélite:** Dado que las conexiones satélite suelen operar bajo **CGNAT** (sin IP pública directa), se empleará acceso seguro saliente sin abrir puertos: **Tailscale / WireGuard VPN**, **Home Assistant Cloud (Nabu Casa)** o nube del fabricante (Siemens / Milesight).

---

## 5. Arquitectura de Control, Balanceo de Pozos y Seguridad (Fail-Safe)

```mermaid
flowchart TD
    subgraph VIV["Vivienda (Cota 639 m) — Internet Satélite + Mástil Tejado"]
        CTRL["Cerebro de Control<br/>(PLC Maestro / Home Assistant + Node-RED)"]
        ANT["Antena Central en Tejado<br/>(Ubiquiti LAP-120 / Gateway LoRaWAN)"]
        APP["Móvil / PC Remoto<br/>(VPN Tailscale / App)"]
        CTRL <--> ANT
        CTRL <--> APP
    end

    subgraph DEP["Depósito (Cota 686 m · 281 m · 212°)"]
        LVL["Sonda Nivel 0-100%<br/>+ Boya Seguridad"]
    end

    subgraph P1["Bomba 1 (Cota 645 m · 110 m · 209°)"]
        V1["Cuadro Vigilec<br/>(Protección Vacío Local)"]
        Q1["Caudalímetro Pulsos"]
        N1["Nodo I/O + Radio"]
        V1 <--> N1
        Q1 --> N1
    end

    subgraph P2["Pozo 2 (Cota 633 m · 132 m · 300°)"]
        V2["Cuadro Vigilec / VFD<br/>(Protección Vacío Local)"]
        Q2["Caudalímetro Pulsos"]
        N2["Nodo I/O + Radio"]
        V2 <--> N2
        Q2 --> N2
    end

    ANT <== "Radio (5 GHz o 868 MHz)" ==> LVL
    ANT <== "Radio" ==> N1
    ANT <== "Radio" ==> N2
    V1 -- "Impulsión 166 m (+41,6 m)" --> DEP
    V2 -- "Nueva Impulsión 348 m (+53,5 m)" --> DEP
    DEP -. "Bajada Gravedad PVC 275 m (-46,9 m)" .-> VIV
```

### Lógica de funcionamiento y balanceo automático

1. **Llenado automático con histéresis:**
   - Nivel de arranque configurable (ej. **< 65%**), nivel de parada (**95%**).
   - Permite programar horarios (ej. aprovechar tarifa eléctrica valle o excedentes solares si los hubiera en vivienda).
2. **Modos de balanceo entre Pozo 1 y Pozo 2 (seleccionables desde móvil):**
   - **Alternancia por ciclo / horas:** Cada nuevo ciclo de llenado arranca la bomba con menos horas acumuladas (o alterna 1 ciclo Pozo 1 → 1 ciclo Pozo 2).
   - **Balanceo por volumen (m³):** Gracias a los caudalímetros, reparte el suministro por porcentaje configurable (ej. 50%/50% o 65%/35% según la capacidad de recuperación de cada pozo).
   - **Conmutación automática por fallo o pozo seco (Failover):** Si el pozo activo dispara el relé de vacío (o el caudal cae a 0 L/min durante >45 s con la bomba encendida), el sistema:
     1. Detiene inmediatamente esa bomba y le aplica un **tiempo de descanso/recuperación** configurable (ej. 3 horas).
     2. Envía una **alerta inmediata al móvil** (Telegram / Push).
     3. **Arranca automáticamente el otro pozo** para completar el llenado del depósito.
   - **Modo refuerzo / emergencia:** Si el nivel cae por debajo del 25% (consumo extraordinario o riego), permite encender ambas bombas simultáneamente (solo habilitado si las tuberías de impulsión son independientes).
3. **Seguridad a prueba de fallos (Fail-Safe) obligatoria:**
   - **Protección en vacío siempre por hardware local:** El cuadro Vigilec de cada pozo corta físicamente el contactor sin esperar órdenes por radio.
   - **Watchdog de comunicaciones:** Si una bomba está en marcha y el nodo del pozo deja de recibir el "latido" de la vivienda durante >60–90 s (o si el dato del depósito tiene más de X minutos sin actualizarse), **el nodo apaga la bomba automáticamente**. Nunca se quedará un pozo bombeando sin control ni desbordando el depósito.

---

## 6. Propuestas de Comunicaciones y Control (3 Alternativas)

### Opción A: Propuesta con Ubiquiti airMAX + PLC Industrial (Siemens LOGO! 8.4)
*Ideal si priorizas máxima robustez industrial, red IP estándar y quieres dejar abierta la puerta a instalar cámaras de vigilancia o WiFi en los pozos.*

- **Comunicaciones (Ubiquiti airMAX 5 GHz PtMP):**
  - **Vivienda (brazo tejado):** 1 × **Ubiquiti LiteAP AC (`LAP-120`)** (~95 €). Haz horizontal de 120°: orientada al **azimut 254° (OSO)** cubre cómodamente los 91° entre Bomba 1 (209°), Depósito (212°) y Pozo 2 (300°).
  - **Bomba 1, Pozo 2 y Depósito:** 3 × **Ubiquiti NanoStation 5AC Loco (`Loco5AC`)** (~65 €/ud = 195 €) + 3 × inyector PoE 24 V (`POE-24-12W-G`, ~15 €/ud, el Loco5AC suele venderse sin inyector!) + 4 × protector sobretensión Ethernet (`ETH-SP-G2`, ~18 €/ud).
- **Control (PLC Siemens LOGO! 8.4 en red Ethernet / Modbus TCP):**
  - 4 × **Siemens LOGO! 8.4 12/24RCE (`6ED1052-1MD08-0BA2`)** (~160 €/ud = 640 €) + 4 fuentes carril DIN 24 VDC (~25 €/ud).
  - *Variante más económica sobre la misma red Ubiquiti:* Mantener 1 solo **LOGO! 8.4 Maestro** en vivienda (o un Mini-PC/Raspberry Pi con **Home Assistant**) y colocar en los 3 puntos remotos **módulos E/S Ethernet Modbus TCP** industriales (ej. **Waveshare Modbus POE ETH Relay / KinCony**, ~50–70 €/ud) o **Shelly Pro** carril DIN.
- **Supervisión:** Servidor web nativo LOGO! Web Editor + opcionalmente Home Assistant leyendo los registros Modbus TCP del LOGO! para gráficas avanzadas de caudal/nivel y alertas por Telegram.
- **Inconveniente principal:** En el **Depósito** necesita ~12 W continuos (requiere verificar o ampliar con kit solar ~250 €).

---

### Opción B: Alternativa Económica "Todo-en-Uno" (Comunicaciones + Control integrado) — LoRaWAN 868 MHz
*La solución más limpia, económica y de menor mantenimiento para campo abierto. Cada dispositivo integra radio de largo alcance + entradas/salidas o sensor. **Resuelve de raíz la electricidad limitada del Depósito.***

- **Por qué 868 MHz (LoRaWAN) encaja tan bien aquí:**
  - Distancias de 110–281 m son triviales para LoRa (alcance >3 km con línea de vista), y a diferencia de 5 GHz (Ubiquiti), **868 MHz atraviesa perfectamente las copas de las encinas** si crecen ramas con los años.
  - Consumo mínimo: el sensor del depósito funciona **5 a 10 años con su pila interna**, sin cables, sin router y sin panel solar.
- **Equipamiento "Todo-en-Uno":**
  - **Vivienda (tejado + interior):** 1 × **Gateway LoRaWAN exterior IP65 con servidor/Node-RED embebido** — ej. **Milesight UG65** (~300–380 €, lleva servidor LoRaWAN + Node-RED integrado en la propia caja, sin PC aparte!) o alternativa más barata: **RAK7268V2 / Dragino LPS8v2** (~150 €) + antena exterior 868 MHz en el brazo del tejado + **Raspberry Pi / Mini-PC con Home Assistant + Node-RED** (~120 €).
  - **Depósito (sin tocar electricidad):**
    - Opción económica: **Dragino DDS75-LB** (sensor ultrasónico LoRaWAN IP66 a pilas, ~115 €).
    - Opción industrial sumergible: **Milesight EM500-SWL** (sonda hidrostática sumergible LoRaWAN a pilas, ~420 €).
  - **Bomba 1 y Pozo 2 (Controlador Radio + I/O todo en uno):**
    - Opción económica: 2 × **Dragino LT-22222-L** (~60 €/ud = 120 €) — alimentado a 12/24 V, incluye radio LoRaWAN Clase C (respuesta inmediata <1 s), 2 salidas relé (arranque/paro bomba), entradas digitales (pulsos de caudalímetro y alarma Vigilec) y entradas analógicas.
    - Opción industrial superior: 2 × **Milesight UC300** (~185 €/ud = 370 €) — formato industrial con 4 entradas digitales/contadores de pulsos, 2 relés, 2 entradas analógicas 4–20 mA y puerto RS485 Modbus.
- **Supervisión:** Panel visual completo en **Home Assistant / Node-RED** (o Milesight IoT Cloud / App móvil) con nivel del depósito en tiempo real, caudal instantáneo (L/min), litros acumulados por pozo, balanceo automático y notificaciones push/Telegram.

> **Variante "Todo-en-Uno" 100% PLC sin software IoT (Telecontrol Radio Modbus RTU 868 MHz):**  
> Si prefieres una solución sin Home Assistant ni servidores, puedes montar **1 único PLC Maestro** en la vivienda (ej. **Siemens LOGO! + pasarela Modbus RTU** o **PLC industrial con RS485** tipo Delta/Kinco) conectado a un radio-módem 868 MHz (ej. **EBYTE E90-DTU** o gama industrial **Phoenix Contact Radioline**), y en los 3 puntos remotos módulos **I/O Modbus LoRa todo-en-uno** (ej. **EBYTE MA01-AACX** ~40 €/ud). Es muy económico en hardware, aunque requiere algo más de configuración técnica inicial y en el depósito sigue necesitando 12/24 V.

---

### Opción C: Arquitectura Híbrida *(Recomendación equilibrada si quieres Ubiquiti)*
- **Ubiquiti (`LAP-120` + 2 × `Loco5AC`)** únicamente hacia **Bomba 1 y Pozo 2** (que disponen de red eléctrica 230/400 V y quedan con red IP lista para futuras cámaras de seguridad o WiFi en esa zona de la finca), con PLC **LOGO! 8.4** o módulos **Modbus TCP / Shelly Pro**.
- **Sensor LoRaWAN a pilas** en el **Depósito** (con un pequeño gateway LoRaWAN interior/exterior en la vivienda, ~130 €, + **Dragino DDS75-LB** ~115 €), evitando instalar baterías y placas solares en el depósito.
- **Home Assistant** (en Mini-PC con SAI en vivienda) integra ambos mundos (Modbus TCP de los pozos + MQTT/LoRaWAN del depósito) en un único cuadro de mando móvil.

---

## 7. Comparativa Rápida y Presupuesto Orientativo (Material, IVA incl. aprox.)

### Comparativa de Arquitecturas de Comunicaciones + Control

| Característica | Opción A: Ubiquiti + LOGO! 8.4 | Opción B: Todo-en-Uno LoRaWAN (Dragino / Milesight) | Opción C: Híbrida (Ubiquiti Pozos + LoRa Depósito) |
| :--- | :---: | :---: | :---: |
| **Coste Coms + Control** | ~1.250 – 1.650 € *(+kit solar depósito)* | **~550 – 1.050 €** | ~950 – 1.250 € |
| **Solución "electricidad limitada" Depósito** | Regular (requiere refuerzo solar) | **Excelente (pila 5–10 años)** | **Excelente (pila 5–10 años)** |
| **Resistencia a ramas/encinas** | Sensible (5 GHz exige LOS limpia) | **Muy alta (868 MHz)** | Alta en depósito / Media en pozos |
| **Permite añadir cámaras IP** | **Sí, en los 3 puntos** | No | Sí, en ambos pozos |
| **Facilidad mantenimiento rural** | Muy alta (estándar eléctrico PLC) | Alta (menos cajas/cables) | Media (dos tecnologías) |

### Estimación Global del Proyecto por Partidas (Solo materiales orientativos, sin mano de obra / excavación)

| Partida | Concepto principal | Estimación orientativa |
| :--- | :--- | :---: |
| **1. Obra hidráulica Pozo 2** | 350 m tubería PE100 Ø50 mm PN10/16, piezas, 2 antirretornos, filtros, manómetros, ventosas | 900 – 1.400 € |
| **2. Electrificación Pozo 2** | 150 m cable subterráneo RV-K (según mono/trifásica), tubo corrugado Ø63 mm, cuadro IP65, diferencial A-SI, SPD, pica tierra | 850 – 1.600 € |
| **3. Protección bombas + Caudalímetros** | 2 × cuadro Toscano Vigilec (protección vacío), 2 × caudalímetro con emisor de pulsos, 1 × boya seguridad depósito | 650 – 950 € |
| **4. Comunicaciones + Control** | Según elección: **Opción B LoRaWAN** (~600–1.050 €) o **Opción A Ubiquiti + LOGO!** (~1.250–1.650 € + ~250 € solar depósito) | 600 – 1.900 € |
| **5. Varios vivienda y protecciones** | SAI 800 VA, cableado FTP exterior, mástiles auxiliares, cajas estancas IP65, pequeño material | 250 – 450 € |
| **TOTAL MATERIAL ORIENTATIVO** | *(Excluye excavación/zanja y cambio de bomba Pozo 2 si la actual no valiera)* | **~3.250 – 6.300 €** |

---

## 8. Checklist de Datos a Confirmar Antes de Cerrar la Lista de Compra

Para pasar de este anteproyecto al listado cerrado de referencias exactas y esquema eléctrico unifilar, conviene confirmar 6 puntos en campo:

1. **Suministro eléctrico en vivienda:** ¿Es monofásico (230 V) o trifásico (400 V)? ¿Qué potencia tienes contratada?
2. **Características de ambas bombas (Bomba 1 y bomba actual del Pozo 2):** Tensión (230 V / 400 V), potencia (CV o kW), intensidad nominal (A), profundidad a la que están colgadas y caudal aproximado (L/min o m³/h). *En Pozo 2, comprobar si el modelo actual alcanza >95–110 m.c.a.*
3. **Diámetro y estado de la tubería actual de Bomba 1 → Depósito:** Para confirmar si la impulsión del Pozo 2 debe ir 100% independiente (Propuesta 2 recomendada) o si merece la pena valorar empalme.
4. **Geometría y electricidad del Depósito:** ¿Es depósito de obra enterrado, chapa o poliéster? ¿Qué altura de agua tiene (ej. 2 m, 3 m, 4 m)? ¿Qué significa exactamente "electricidad limitada" (placa solar pequeña con batería de 12 V, o un cable largo de poca sección)?
5. **Prioridad de uso futuro:** ¿Te interesa llevar WiFi o cámaras de vigilancia a los pozos/depósito en el futuro (inclina hacia **Ubiquiti / Híbrida**), o prefieres máxima simplicidad, mínimo coste y cero problemas de energía en el depósito (inclina hacia **LoRaWAN Todo-en-Uno**)?
6. **Presión/caudal de salida a vivienda:** ¿Te interesa añadir un tercer contador en la arqueta registro para detectar fugas automáticamente en la tubería de bajada?
