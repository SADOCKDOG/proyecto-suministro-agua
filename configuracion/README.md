# Configuración y programación

Esta carpeta contiene la programación lista para cargar en los equipos del cuadro único, el gateway LoRaWAN y la central Home Assistant, funcionando **100 % en red local** (sin depender de Internet por satélite ni de nubes externas).

> Probada en simulación, no con los equipos reales. Antes de dejarla en automático hay que completar las comprobaciones del final.

## Archivos incluidos

| Archivo | Dónde se carga | Función exacta |
| :--- | :--- | :--- |
| [`shelly-em50-doble-perfil.js`](shelly-em50-doble-perfil.js) | `Shelly Pro EM-50` (*Scripts → Create Script*) | Vigila consumo total casa + bomba (`> 5.300 W`, 10 s) y ejecuta la **protección en vacío con doble perfil**: potencia + $\cos\varphi$ tras `15 s` en **Bomba 1**, y espera de `60 s` de rampa suave VFD en **Pozo 2**. Distingue un pozo seco de una bomba sin corriente y avisa si se bombea en manual. |
| [`chirpstack-ps-lb-codec.js`](chirpstack-ps-lb-codec.js) | `Dragino LPS8v2` (*ChirpStack v4 → Device Profile → Codec*) | Decodifica los paquetes 868 MHz de la sonda **Dragino PS-LB-I5**: tensión de pila, centímetros de agua, **litros reales (`0–37.700 L`)**, porcentaje (`0–100 %`), boya de seguridad al 96 % (`IN2`) y pulsos del contador potable `1¼" MID` (`GPIO_EXTI`). |
| [`home-assistant-agua.yaml`](home-assistant-agua.yaml) | `Home Assistant` (`/config/packages/agua_finca.yaml`) | Integra el **Deye 6 kW por cable USB-RS485 Modbus**, recibe por MQTT el depósito, apunta los litros del contador `1¼"` a cada pozo, llena del 75 % al 92 % alternando pozos, impide bombear de noche o con datos caducados, renueva cada 5 min la orden con caducidad de 25 min y cambia de pozo tras vacío (3 h de descanso). |

---

## Orden de puesta en marcha recomendado

> **¿Primera vez con Home Assistant?** Sigue la [guía paso a paso](https://sadockdog.github.io/proyecto-suministro-agua/guia-home-assistant.html).

### 1. Inversor Deye (`SUN-6K-SG05LP1-EU-AM2-P`)
1. **No cambiar el puerto `GEN`:** se queda como *Generator Input* para el grupo electrógeno. Las bombas se alimentan desde `LOAD`, en un circuito propio, y el corte por batería baja lo hace Home Assistant (arranca con `≥ 88 %` y para por debajo del `80 %`).
2. Conectar el conversor aislado **USB-RS485** entre el puerto RJ45 **Modbus** del Deye (pin 1 = `B`, pin 2 = `A`, pin 3 = `GND`, según el manual SG05LP1; el manual lo llama «reservado», pero otros usuarios con este mismo modelo lo leen así, con dirección 1 y 9600 8N1) y un puerto USB de `Home Assistant Green`. **No desconectar el RJ45 de la batería, que es otro.** Ver el [conexionado](https://sadockdog.github.io/proyecto-suministro-agua/conexionado.html). Poner en el YAML el nombre que aparece en `/dev/serial/by-id/` y comprobar que batería, tensión, consumo y placas coinciden con la pantalla.

### 2. Sonda unificada `Dragino PS-LB-I5` + Contador potable `1¼" MID` + Boya
1. Cablear el emisor Reed del contador de agua potable `1¼" (DN32)` (`1 pulso = 10 L`) entre **`GPIO_EXTI`** y **`GND`** de la bornera interna del `PS-LB-I5`.
2. Cablear la boya de nivel muy alto (`96 %`), de tipo Reed y contacto **normalmente cerrado**, entre **`IN2`** y **`GND`**. Si `boya_96_activa` sale `true` con el depósito bajo, cambiar `IN2_ALTO_EN_REPOSO` en el codec.
3. Configurar por USB-TTL (o mediante downlink LoRaWAN en ChirpStack) el modo contador de pulsos continuo e intervalo de 10 minutos:
   ```text
   AT+PROBE=0005
   AT+INTMOD=4,0
   AT+COUNTMOD=0
   AT+TDC=600000
   ```
   *(Requiere firmware 1.2.1 o posterior; desde el 1.2.6, `AT+CNTSAVE=1` conserva la cuenta al reiniciar. Órdenes por radio en el puerto `2`: `0600000400` para contar pulsos y `01000258` para enviar cada 600 s).*

### 3. Gateway `Dragino LPS8v2` (con antena exterior 868 MHz en el brazo del tejado)
1. **Importante:** Conectar siempre el latiguillo coaxial `LMR-200` y la antena exterior 868 MHz **antes** de encender el `LPS8v2`.
2. Asignar IP fija local al `LPS8v2` (ej. `192.168.1.52`).
3. En su interfaz web → **LoRaWAN → Built-in ChirpStack v4**:
   - Crear *Device Profile* `Dragino-PS-LB-Agua` (`EU868`, `LoRaWAN 1.0.3`, `Class A`, `ADR activado`) y pegar el contenido de [`chirpstack-ps-lb-codec.js`](chirpstack-ps-lb-codec.js) en la pestaña **Codec**.
   - Dar de alta el `DevEUI`, `JoinEUI` y `AppKey` de la etiqueta de la sonda `PS-LB-I5`.
   - En la web del propio `LPS8v2` → *Integration → MQTT Forwarder*: activar, dirección de Home Assistant (ej. `192.168.1.50`), puerto `1883`, usuario y contraseña de MQTT, *Data structure* `Complete` y *Topic template* `agua/{DEV_EUI}/data`.

### 4. `Shelly Pro 2` y `Shelly Pro EM-50`
1. Asignar IP fija en la red local:
   - `Shelly Pro EM-50`: `192.168.1.60` (pinza `A` en la fase de la rama de la casa, **después del reparto**; pinza `B` en la fase del circuito de bombas). Si la pinza `A` abrazara toda la salida `LOAD`, contaría la bomba dos veces.
   - `Shelly Pro 2`: `192.168.1.61` (`Output 0` → bobina `K1` Bomba 1; `Output 1` → bobina `K2` Pozo 2, siempre con la fase del mando de bombas).
   - Comprobar en Home Assistant que los interruptores se llaman como en el YAML (`switch.shelly_pro_2_switch_0`, `switch.shelly_pro_2_switch_1` y `switch.shelly_pro_em_50_switch_0`).
2. En `Shelly Pro 2`, activar seguridad de caducidad autónoma (*Auto-OFF Timer*) en ambos canales a **`1500` segundos (25 minutos)** desde su interfaz web (*Timers → Auto OFF → 1500 s*), como respaldo de la caducidad que ya lleva cada orden.
3. En `Shelly Pro EM-50` → *Scripts* → pegar [`shelly-em50-doble-perfil.js`](shelly-em50-doble-perfil.js), ajustar `b1MinW` y `b1MinPf` tras medir la Bomba 1 bombeando agua real `p2MinW` tras medir el Pozo 2 con agua, y `noPowerW` tras medir el variador en espera, marcar *Run on startup* y pulsar *Start*.

---

## Comprobaciones obligatorias antes de dejarlo en automático

1. **Renovación de la orden:** poner una bomba en marcha y comprobar en la web del `Shelly Pro 2` que la cuenta atrás vuelve a 25 min cada 5 min.
2. **Caducidad:** apagar Home Assistant con la bomba en marcha. Debe parar sola antes de 25 min.
3. **Sonda:** comparar el nivel con una medida real y 10 pulsos con 100 L del contador.
4. **Boya:** levantarla y desconectar un hilo. En ambos casos debe parar en el siguiente envío (10 min como máximo).
5. **Sin corriente:** abrir el diferencial de la bomba en marcha. Debe avisar «no recibe corriente», no «sin agua».
6. **Variador:** poner `P-30 = Auto-0` y comprobar que arranca solo al recibir corriente. El Optidrive E3 no detecta pozo seco, así que `p2MinW` es su única protección en vacío. Después, medir su consumo. `noPowerW` (4 W) debe quedar por debajo; si no se distingue, un fallo de corriente y un pozo seco darían el mismo aviso.
7. **Modo manual:** no hay corte por pozo seco, depósito lleno, batería baja ni consumo de la casa. Usarlo con vigilancia.

Los litros por pozo son aproximados en cada relevo: el depósito envía cada 10 min, así que hasta 10 min de caudal pueden apuntarse al otro pozo.
