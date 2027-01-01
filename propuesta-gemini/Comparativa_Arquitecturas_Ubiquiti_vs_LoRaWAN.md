# Comparativa Detallada de Arquitecturas: RED Ubiquiti + PLC vs. LoRaWAN

**Actualización con los datos confirmados de la instalación:**
- **Sistema eléctrico vivienda:** 100% aislado (*Fuera de la red*), **campo solar de 6 kWp** (2 strings PV1/PV2), **inversor híbrido LV monofásico de 6 kW (230 V / 50 Hz)** (familia Deye / Solarman, salida de cargas en puerto `UPS`, puerto `GEN / Smart Load` libre a `0 W`) + **batería de litio 48 V / 628 Ah (~32 kWh útiles, protocolo Pylon)**. Producción invernal observada: 15,30 kWh/día (31 dic); consumo doméstico: ~8,8 kWh/día.
- **Alimentación a pozos:** 230 V monofásicos garantizados en Bomba 1 y futura línea al Pozo 2.
- **Depósito de agua:** Cilíndrico de **~3 m de altura × ~2 m de radio** → capacidad total **$V = \pi \cdot 2^2 \cdot 3 \approx 37.700\text{ litros}$** (~125,7 L por cada 1 cm de altura de agua). Electricidad limitada en el depósito.

---

## 1. Impacto Directo de tu Inversor Solar (6 kW Aislado) en el Diseño

Disponer de una instalación aislada de **6 kW monofásico con 32 kWh de litio** introduce dos oportunidades enormes y dos precauciones obligatorias:

1. **Bloqueo de arranque simultáneo (Enclavamiento obligatorio):**
   - El inversor entrega 6 kW continuos (~26 A). Una sola bomba monofásica de 1,5–2,2 kW puede demandar picos de arranque de 35–50 A durante 1–2 s.
   - El controlador central debe impedir **siempre** el arranque simultáneo de Bomba 1 y Pozo 2 (alternancia estricta). Además, para el Pozo 2 (a 150 m de cable) es muy recomendable un **arrancador suave o variador de frecuencia (VFD)** para eliminar el pico de arranque y el golpe de ariete.
2. **Bombeo Inteligente por Excedentes Solares ("Integración con tu Deye"):**
   - Tu inversor (gestionado actualmente con Solarman) dispone de comunicación **Modbus RS485 / WiFi local**. Integrándolo en el sistema de control (especialmente fácil con **Home Assistant**), el llenado de los **37.700 litros** pasa a ser inteligente:
     - **Prioridad solar diurna:** Llena el depósito cuando hay producción fotovoltaica (PV > consumo casa) o la batería supera el **85–90% SoC**, usando energía que de otro modo se desperdiciaría y evitando ciclar las baterías por la noche.
     - **Protección contra sobrecarga del inversor (*Load Shedding*):** Si en la vivienda se encienden cargas grandes (horno, lavadora, etc.) y el consumo total supera p. ej. **3,8 kW**, el sistema **pausa la bomba automáticamente** y la reanuda cuando baje el consumo doméstico.
     - **Respaldo nocturno solo de emergencia:** De noche solo permite bombear si el depósito baja de un mínimo de seguridad (ej. < 25%) y la batería está por encima del 40% SoC.

---

## 2. Arquitectura 1: RED Ubiquiti airMAX + PLC Industrial (Siemens LOGO! 8.4)

Es la arquitectura clásica de automatización industrial sobre red Ethernet/IP privada. En tu tejado se crea una red inalámbrica IP a 5 GHz (como si llevaras un cable de red Ethernet invisible a los 3 puntos), y sobre esa red los PLC hablan entre sí por protocolo industrial **Modbus TCP / S7**.

### Esquema de Arquitectura 1 (Ubiquiti + PLC)

```mermaid
flowchart TB
    subgraph VIV["VIVIENDA (230 V aislado · Inversor Deye 6 kW)"]
        INV["Inversor Deye 6 kW<br/>(RS485 / WiFi Solarman)"]
        HA["Mini-PC Home Assistant<br/>(Opcional: App móvil + Excedentes Deye)"]
        PLC0["PLC Maestro<br/>Siemens LOGO! 8.4<br/>(Lógica balanceo + failsafe)"]
        SW["Switch Ethernet + SAI 800 VA"]
        AP["Tejado: Ubiquiti LAP-120<br/>(Sectorial 120° · Azimut 254°)"]
        SPD0["Protector ETH-SP-G2 + Tierra"]
        INV -. "Lectura PV/SoC/kW" .-> HA
        HA <--> SW
        PLC0 <--> SW
        SW <--> SPD0 <--> AP
    end

    subgraph DEP["DEPÓSITO (281 m · 212° · 37.700 L)"]
        SOL["Kit Solar 100 W + Bat. LiFePO4<br/>(Necesario por consumo ~12 W 24/7)"]
        CPE3["Ubiquiti Loco5AC + PoE 24V"]
        PLC3["Siemens LOGO! 8.4<br/>(o Módulo Modbus TCP)"]
        SON["Sonda Hidrostática 4-20 mA<br/>(Rango 0–5 m) + Boya Seguridad"]
        SOL --> CPE3 & PLC3
        CPE3 <--> PLC3 <--> SON
    end

    subgraph B1["BOMBA 1 (110 m · 209° · 230 V)"]
        CPE1["Ubiquiti Loco5AC + PoE 24V"]
        PLC1["Siemens LOGO! 8.4<br/>(o Módulo Modbus TCP)"]
        VIG1["Toscano Vigilec V1M/V1N<br/>(Protección vacío local)"]
        CAU1["Caudalímetro Pulsos"]
        CPE1 <--> PLC1
        PLC1 <--> VIG1
        CAU1 --> PLC1
    end

    subgraph B2["POZO 2 (132 m · 300° · 230 V nueva)"]
        CPE2["Ubiquiti Loco5AC + PoE 24V"]
        PLC2["Siemens LOGO! 8.4<br/>(o Módulo Modbus TCP)"]
        VIG2["Toscano Vigilec o VFD<br/>(Protección vacío local)"]
        CAU2["Caudalímetro Pulsos"]
        CPE2 <--> PLC2
        PLC2 <--> VIG2
        CAU2 --> PLC2
    end

    AP <== "Enlace IP 5 GHz (airMAX)" ==> CPE3
    AP <== "Enlace IP 5 GHz (airMAX)" ==> CPE1
    AP <== "Enlace IP 5 GHz (airMAX)" ==> CPE2
```

### Lista detallada de elementos — Arquitectura 1 (Solo Coms + Control + Sensores de nivel)

*Se presentan dos variantes de coste sobre la misma red Ubiquiti:*
- **Variante 1A (Full PLC Siemens LOGO! 8.4):** Máxima robustez industrial; cada punto tiene su propio PLC con lógica local de seguridad.
- **Variante 1B (Ubiquiti + 1 PLC/Home Assistant + Módulos Modbus TCP económicos):** Usa módulos industriales Ethernet **Waveshare Modbus PoE ETH Relay (B)** (~60 €/ud) en los puntos remotos en lugar de 3 LOGO! adicionales.

| Ubicación | Elemento | Función exacta | Precio aprox. (IVA incl.) |
| :--- | :--- | :--- | :---: |
| **Vivienda (Tejado)** | 1 × **Ubiquiti LiteAP AC (`LAP-120`)** | Punto de acceso sectorial 120° (cubre los 91° de los 3 puntos). Incluye inyector PoE 24 V. | 95 € |
| **Vivienda (Tejado)** | 1 × **Ubiquiti `ETH-SP-G2`** + cable FTP exterior | Protector de descargas atmosféricas para el mástil. | 30 € |
| **Vivienda (Interior)** | 1 × **Siemens LOGO! 8.4 12/24RCE** + Fuente 24 V | PLC maestro (control de llenado, alternancia, watchdogs). | 185 € |
| **Vivienda (Interior)** | 1 × **Mini-PC (ej. N100 / Raspberry Pi 4/5)** + **SAI 800 VA** | Opcional pero muy recomendable para unir **Deye + LOGO!** en una sola app móvil con gráficas y alertas Telegram. | 190 € *(Mini-PC + SAI)* |
| **Vivienda (Interior)** | 1 × Switch Ethernet 5 puertos | Conecta router satélite, LAP-120, LOGO! y Mini-PC. | 20 € |
| **Bomba 1** | 1 × **Ubiquiti `Loco5AC`** + PoE 24V (`POE-24-12W-G`) + `ETH-SP-G2` | Enlace IP 5 GHz desde Bomba 1 a vivienda. | 100 € |
| **Bomba 1** | **1A:** 1 × `Siemens LOGO! 8.4` + fuente 24V *(185 €)*<br>**1B:** 1 × `Waveshare Modbus ETH Relay (B)` + fuente *(80 €)* | Cuenta pulsos del caudalímetro, lee alarma Vigilec, manda arrancar/parar bomba y ejecuta watchdog de seguridad. | 185 € *(1A)* / 80 € *(1B)* |
| **Pozo 2** | 1 × **Ubiquiti `Loco5AC`** + PoE 24V + `ETH-SP-G2` | Enlace IP 5 GHz desde Pozo 2 a vivienda. | 100 € |
| **Pozo 2** | **1A:** 1 × `Siemens LOGO! 8.4` + fuente 24V *(185 €)*<br>**1B:** 1 × `Waveshare Modbus ETH Relay (B)` + fuente *(80 €)* | Igual que Bomba 1 (estandarizado). | 185 € *(1A)* / 80 € *(1B)* |
| **Depósito** | 1 × **Ubiquiti `Loco5AC`** + PoE 24V + `ETH-SP-G2` | Enlace IP 5 GHz desde Depósito a vivienda. | 100 € |
| **Depósito** | **1A:** 1 × `Siemens LOGO! 8.4` *(160 €)*<br>**1B:** 1 × Módulo entrada analógica Modbus TCP *(75 €)* | Lee la sonda 4–20 mA (0–3 m) y la boya de seguridad. | 160 € *(1A)* / 75 € *(1B)* |
| **Depósito** | 1 × **Sonda hidrostática sumergible 4–20 mA** (0–5 m, 10 m cable) + boya nivel | Mide la altura exacta de agua (0–300 cm → 0–37.700 L). | 110 € |
| **Depósito (Energía)** | **Kit solar 24 V dedicado** (Panel 100 W + MPPT + Batería LiFePO4 24 V 20–30 Ah) | **Imprescindible** si la electricidad del depósito es limitada: el Loco5AC + PLC consumen ~10–12 W 24/7 (~280 Wh/día). | ~260 € |
| **Varios** | 3 × Cajas estancas IP65 + mástiles cortos + pequeño material | Protección a la intemperie en los 3 puntos remotos. | 150 € |
| **TOTAL ARQ. 1** | **Solo Comunicaciones + Control + Nivel Depósito** | *(Sin incluir obra hidráulica, cable 230 V Pozo 2, Vigilec ni caudalímetros, comunes a ambas)* | **~1.870 € (1A Full LOGO!)**<br>**~1.575 € (1B Modbus TCP)** |

*(Si prescindes del Mini-PC Home Assistant y usas solo la web del LOGO! 8.4 —perdiendo la lectura directa del inversor Deye—, resta ~130 €).*

---

## 3. Arquitectura 2: LoRaWAN 868 MHz "Todo-en-Uno" (Explicada desde cero)

### ¿Qué es LoRaWAN y cómo funciona? (Sin jerga innecesaria)

**LoRaWAN** es un estándar industrial de radio pensado específicamente para **campo, agricultura y telecontrol de agua**. A diferencia del WiFi/Ubiquiti (que usa 5 GHz para mandar vídeo/datos rápidos a costa de consumir mucha energía y requerir línea de vista perfecta), LoRaWAN usa **868 MHz** (banda libre en Europa, sin cuotas ni tarjetas SIM) para enviar paquetes pequeños de telemetría y órdenes a **varios kilómetros de distancia**, atravesando **ramas, encinas y muros** con un consumo ridículo.

Consta de solo **3 piezas**:
1. **Gateway (Antena central en el brazo de tu tejado):** Recibe y envía la radio 868 MHz hacia los 3 puntos y se conecta por cable Ethernet a tu red local de casa. **Importante: funciona 100% en local dentro de tu casa**, no depende de que haya Internet satélite.
2. **Nodos remotos "Todo-en-Uno" (Radio + PLC/Sensor en la misma cajita):**
   - **Clase A (para el Depósito a pilas):** El sensor duerme el 99,9% del tiempo, se despierta cada 2–5 minutos, mide los centímetros de agua y los transmite al Gateway. Por eso **una sola pila interna dura entre 5 y 10 años** (0 W de tu instalación eléctrica, sin panel solar ni cuadro en el depósito).
   - **Clase C (para Bomba 1 y Pozo 2, enchufados a 230 V):** Como aquí tienes 230 V garantizados, el controlador permanece **escuchando continuamente**; cuando el sistema le manda "arrancar" o "parar" bomba, **actúa en menos de 1 segundo**. Además, modelos industriales como el **Milesight UC300** llevan **reglas locales IF-THEN embebidas** (actúan como un mini-PLC autónomo dentro del propio aparato).
3. **Cerebro de control en la vivienda:** Un **Mini-PC con Home Assistant + Node-RED** (o el propio Gateway **Milesight UG65** que ya trae servidor LoRaWAN + Node-RED dentro de la caja). Este cerebro lee:
   - El nivel del depósito (0–37.700 L),
   - El caudal y estado de Bomba 1 y Pozo 2,
   - Y **en tiempo real los datos de tu inversor Deye 6 kW** (batería %, generación solar W, consumo vivienda W),
   tomando automáticamente las decisiones de llenado y balanceo.

### Esquema de Arquitectura 2 (LoRaWAN 868 MHz)

```mermaid
flowchart TB
    subgraph VIV["VIVIENDA (230 V aislado · Inversor Deye 6 kW)"]
        INV["Inversor Deye 6 kW<br/>(Solarman / RS485)"]
        HA["Mini-PC (Home Assistant + Node-RED + ChirpStack)<br/>+ SAI 800 VA (100% local, acceso móvil vía Tailscale)"]
        GW["Tejado: Gateway LoRaWAN 868 MHz<br/>(Milesight UG65 o RAK7268 + Antena ext. omnidireccional)"]
        INV <--> HA
        HA <--> GW
    end

    subgraph DEP["DEPÓSITO (281 m · 212° · 37.700 L) — ¡SIN ELECTRICIDAD!"]
        SENS["Todo-en-Uno a PILA (5–10 años):<br/>Dragino DDS75-LB (ultrasónico)<br/>o Milesight EM500-SWL (sonda sumergible)"]
    end

    subgraph B1["BOMBA 1 (110 m · 209° · 230 V)"]
        IO1["Todo-en-Uno Radio + I/O (Clase C):<br/>Milesight UC300 o Dragino LT-22222-L"]
        VIG1["Toscano Vigilec V1M/V1N<br/>(Protección vacío local)"]
        CAU1["Caudalímetro Pulsos"]
        IO1 <--> VIG1
        CAU1 --> IO1
    end

    subgraph B2["POZO 2 (132 m · 300° · 230 V nueva)"]
        IO2["Todo-en-Uno Radio + I/O (Clase C):<br/>Milesight UC300 o Dragino LT-22222-L"]
        VIG2["Toscano Vigilec o VFD<br/>(Protección vacío local)"]
        CAU2["Caudalímetro Pulsos"]
        IO2 <--> VIG2
        CAU2 --> IO2
    end

    GW <== "Radio LoRa 868 MHz (360° · atraviesa encinas)" ==> SENS
    GW <== "Radio LoRa 868 MHz (Clase C <1 s)" ==> IO1
    GW <== "Radio LoRa 868 MHz (Clase C <1 s)" ==> IO2
```

> **¿Cómo se garantiza la seguridad (Fail-Safe) en LoRaWAN si se cae la radio?**
> 1. **Protección en vacío:** Igual que en Ubiquiti, la ejecuta por hardware local el **Toscano Vigilec** en cada pozo.
> 2. **Watchdog anti-desbordamiento:** En lugar de mandar una orden fija de "encender bomba para siempre", el cerebro envía una orden con **temporizador local** (ej. *"mantén el relé cerrado durante 180 s"*) y la renueva cada 60 s mientras el depósito siga < 95% y los datos lleguen al día. Si el Gateway muere o se pierde la radio, **el relé del pozo se abre solo al expirar el temporizador** y la bomba para con total seguridad. Además, en el depósito se mantiene la boya/rebosadero mecánico.

### Lista detallada de elementos — Arquitectura 2 (Solo Coms + Control + Sensores de nivel)

*Se presentan dos acabados de marca dentro de LoRaWAN (100% compatibles entre sí, incluso mezclables):*
- **Variante 2A (Gama Industrial Milesight):** Acabado industrial IP65/IP67, configuración visual mediante app NFC/USB (*ToolBox*), reglas locales IF-THEN, sonda sumergible profesional.
- **Variante 2B (Gama Económica Dragino + RAK):** Mismo estándar LoRaWAN 868 MHz, muy popular en proyectos agrícolas y Home Assistant, coste imbatible.

| Ubicación | Elemento | Función exacta | Precio aprox. (IVA incl.) |
| :--- | :--- | :--- | :---: |
| **Vivienda (Tejado)** | **2A:** **Milesight UG65** (Gateway exterior IP65 PoE + Node-RED embebido)<br>**2B:** **RAK7268V2 / Dragino LPS8v2** + kit antena exterior 868 MHz 3–5 dBi en brazo tejado | Antena central omnidireccional 360° (no exige alineación fina; cubre los 3 puntos y futuros sensores en cualquier dirección de la finca). | 340 € *(2A)*<br>195 € *(2B)* |
| **Vivienda (Interior)** | 1 × **Mini-PC (Home Assistant + Node-RED + ChirpStack)** + **SAI 800 VA** | Cerebro local 24/7: une **Inversor Deye + Depósito + Bomba 1 + Pozo 2** en un único panel móvil/web (acceso remoto seguro por Tailscale sobre satélite). | 190 € |
| **Depósito (¡0 W!)** | **2A:** **Milesight EM500-SWL** (sonda hidrostática sumergible 0–5 m + radio LoRaWAN + pila 19.000 mAh, 5–10 años)<br>**2B:** **Dragino DDS75-LB** (sensor ultrasónico en tapa + radio LoRaWAN + pila 8.500 mAh, 5+ años) | **Solución todo en uno sin cables ni panel solar.** Mide los 0–300 cm de agua (0–37.700 L) y los envía cada 2–5 min. *(Puedes incluso elegir el Dragino DDS75-LB en la opción 2A y ahorrar 320 €).* | 440 € *(2A)*<br>115 € *(2B)* |
| **Bomba 1** | **2A:** 1 × **Milesight UC300** (4 DI/pulsos, 2 Relés, 2 AI 4-20mA, RS485, reglas locales IF-THEN, Clase C) + fuente 24 V<br>**2B:** 1 × **Dragino LT-22222-L** (2 Relés, 2 DI, 2 AI, Clase C) + fuente 12/24 V | Todo en uno: radio + controlador I/O. Lee pulsos de caudalímetro, lee alarma Vigilec y arranca/para el contactor de Bomba 1. | 210 € *(2A)*<br>75 € *(2B)* |
| **Pozo 2** | **2A:** 1 × **Milesight UC300** + fuente 24 V<br>**2B:** 1 × **Dragino LT-22222-L** + fuente 12/24 V | Igual que Bomba 1 (estandarizado). | 210 € *(2A)*<br>75 € *(2B)* |
| **Varios** | 2 × Cajas estancas IP65 (solo en pozos; el depósito ya es IP66/67 de fábrica!) + 2 antenas ext. 868 MHz en pozos + pequeño material | Protección y salida de antena exterior a las cajas de los pozos. | 110 € |
| **TOTAL ARQ. 2** | **Solo Comunicaciones + Control + Nivel Depósito** | *(Sin incluir obra hidráulica, cable 230 V Pozo 2, Vigilec ni caudalímetros, comunes a ambas)* | **~1.500 € (2A Full Milesight)**<br>**~1.175 € (2A+DDS75)**<br>**~760 € (2B Dragino)** |

---

## 4. Comparativa Cara a Cara: Diferencias Técnicas y de Coste

| Criterio | Arquitectura 1: Ubiquiti + PLC LOGO! | Arquitectura 2: LoRaWAN 868 MHz | Ganador / Comentario |
| :--- | :---: | :---: | :--- |
| **Coste Coms + Control + Nivel** | **1.575 € – 1.870 €** *(incl. solar depósito)* | **760 € – 1.500 €** *(pila 5–10 años en depósito)* | **LoRaWAN** (ahorro de **400 € a 1.100 €**) |
| **Electricidad limitada en Depósito** | **Punto débil:** exige kit solar + batería LiFePO4 (~260 €) y mantenimiento de batería | **Punto fuerte:** 0 W, pila interna de 5–10 años, instalación en 15 minutos | **LoRaWAN** (por goleada) |
| **Sensibilidad a árboles / encinas** | 5 GHz requiere línea de vista limpia (zona Fresnel libre); si crecen ramas degrada señal | 868 MHz atraviesa copas de encinas sin despeinarse a 300 m | **LoRaWAN** |
| **Alineación y ampliación a futuro** | Sectorial de 120° (solo cubre cuadrante SO–NO). Permite **cámaras IP y WiFi** en los pozos | Omnidireccional 360° (puedes añadir sensores de riego, puertas, temperatura o presión en cualquier punto de la finca a 3 km), pero **NO sirve para vídeo/cámaras** | **Depende:** Ubiquiti si quieres cámaras; LoRaWAN si quieres telemetría rural |
| **Integración con Inversor Deye 6 kW** | Indirecta (necesita Mini-PC/Home Assistant haciendo de puente con LOGO! o módulo Modbus) | **Directa y nativa** (todo entra en Home Assistant / Node-RED en el mismo panel) | **LoRaWAN + Home Assistant** |
| **Estándar industrial / Servicio eléctrico** | **Siemens LOGO!** lo conoce cualquier electricista industrial en España; repuestos inmediatos | Tecnología IoT moderna; muy fiable (Milesight/Dragino son industriales), pero un electricista tradicional no suele conocer LoRaWAN | **Ubiquiti + LOGO!** en soporte tradicional |
| **Número de cajas y puntos de fallo** | Más equipos por punto (antena + PoE + SPD + fuente + PLC + kit solar depósito) | Muy pocos equipos (en el depósito 1 solo aparato; en cada pozo 1 caja con 1 equipo) | **LoRaWAN** |
| **Consumo continuo en tu instalación solar aislada** | ~30–35 W totales entre tejado, pozos y depósito (~0,8 kWh/día) | **~8–10 W totales** entre tejado, Mini-PC y pozos (~0,22 kWh/día) | **LoRaWAN** (cuida más tu batería en invierno) |

---

## 5. Conclusión Práctica: ¿Cuál elegiría en tu finca?

1. **Si NO necesitas cámaras IP ni WiFi en los pozos/depósito:**
   - La **Arquitectura 2 (LoRaWAN)** en configuración equilibrada — **Gateway RAK/Milesight + Mini-PC Home Assistant + 2 × Milesight UC300 (pozos) + Dragino DDS75-LB o Milesight EM500-SWL (depósito)** (~1.050–1.175 € con acabado industrial, o ~760 € en Dragino) — es técnicamente superior para tu caso concreto:
     - Elimina el problema eléctrico del depósito (0 W, sin placa solar adicional).
     - Se integra de forma nativa con tu **inversor Deye de 6 kW** para bombear los **37.700 L** con excedentes solares y proteger el inversor de sobrecargas.
     - No sufre con el crecimiento de encinas ni consume energía innecesaria de tu batería en invierno.
2. **Si SÍ quieres aprovechar para poner cámaras de vigilancia / WiFi en los pozos o prefieres 100% automatización Siemens tradicional:**
   - Elige la **Arquitectura 1 (Ubiquiti + LOGO! 8.4)** — o mejor aún, la **opción híbrida**: **Ubiquiti (`LAP-120` + 2 × `Loco5AC`) solo en Bomba 1 y Pozo 2** (donde ya tienes 230 V garantizados) y **un único sensor LoRaWAN a pilas en el Depósito**, ahorrándote todo el montaje solar y de baterías en lo alto de la loma.

---

### Partidas comunes a ambas arquitecturas (pendientes de datos exactos de bombas)
Sea cual sea la arquitectura de comunicaciones/control elegida, el resto del proyecto es idéntico:
- **Hidráulica Pozo 2 (Propuesta 2 vía Arqueta):** ~350 m PE100 Ø50 mm PN10/16 + antirretornos + ventosas + filtros + manómetros.
- **Línea 230 V Pozo 2 (~145–150 m):** Cable subterráneo RV-K **3G10 mm²** o **3G16 mm²** (según kW de la bomba) en tubo corrugado rojo Ø63–75 mm + cuadro IP65 con diferencial superinmunizado 30 mA y SPD.
- **Protección local + caudal en ambos pozos:** 2 × cuadro **Toscano Vigilec V1M/V1N** (o 1 Vigilec + 1 Variador VFD en Pozo 2) + 2 × caudalímetro con emisor de pulsos.
