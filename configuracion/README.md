# Configuración y programación llave en mano

Esta carpeta contiene la programación lista para cargar en los equipos del cuadro único, el gateway LoRaWAN y la central Home Assistant, funcionando **100 % en red local** (sin depender de Internet por satélite ni de nubes externas).

## Archivos incluidos

| Archivo | Dónde se carga | Función exacta |
| :--- | :--- | :--- |
| [`shelly-em50-doble-perfil.js`](shelly-em50-doble-perfil.js) | `Shelly Pro EM-50` (*Scripts → Create Script*) | Vigila consumo total casa + bomba (`> 5.300 W`, 10 s) y ejecuta la **protección en vacío con doble perfil**: potencia + $\cos\varphi$ tras `15 s` en **Bomba 1**, y espera de `60 s` de rampa suave VFD en **Pozo 2**. |
| [`chirpstack-ps-lb-codec.js`](chirpstack-ps-lb-codec.js) | `Dragino LPS8v2` (*ChirpStack v4 → Device Profile → Codec*) | Decodifica los paquetes 868 MHz de la sonda **Dragino PS-LB-I5**: tensión de pila, centímetros de agua, **litros reales (`0–37.700 L`)**, porcentaje (`0–100 %`), boya de seguridad al 96 % (`IN2`) y pulsos del contador potable `1¼" MID` (`IN1`). |
| [`home-assistant-agua.yaml`](home-assistant-agua.yaml) | `Home Assistant` (`/config/packages/agua_finca.yaml`) | Integra el **Deye 6 kW por cable USB-RS485 Modbus**, recibe por MQTT el depósito, asigna los litros del contador `1¼"` al pozo activo, alterna ambos pozos, renueva cada 5 min la orden con caducidad de 25 min en `Shelly Pro 2` y conmuta de pozo tras vacío (3 h de descanso). |

---

## Orden de puesta en marcha recomendado

### 1. Inversor Deye (`SUN-6K-SG04LP1-EU`)
1. En pantalla del Deye → **Gen Port Use** → seleccionar **`SmartLoad Output`**:
   - `ON`: **`88 %`** (o `90 %`)
   - `OFF`: **`78 %`**
   - `Solar Power`: **`0 W`** *(o el valor mínimo que admita el firmware, ej. `100 W`, para evitar falsos cortes cuando el MPPT recorta producción al llegar la batería al 100 %)*.
   - `off grid immediately off` (si aparece): **Desmarcado**.
2. Conectar el conversor aislado **USB-RS485** entre el puerto `Modbus / RS485` del Deye (`A` / `B`) y un puerto USB de `Home Assistant Green`.

### 2. Sonda unificada `Dragino PS-LB-I5` + Contador potable `1¼" MID` + Boya
1. Cablear el emisor Reed del contador de agua potable `1¼" (DN32)` (`1 pulso = 10 L`) entre **`IN1` (`PA4`)** y **`GND`** de la bornera interna del `PS-LB-I5`.
2. Cablear el contacto de la boya de nivel muy alto (`96 %`) entre **`IN2` (`PB15`)** y **`GND`**.
3. Configurar por USB-TTL (o mediante downlink LoRaWAN en ChirpStack) el modo contador de pulsos continuo e intervalo de 10 minutos:
   ```text
   AT+INTMOD=4,0
   AT+TDC=600000
   ```
   *(Downlink equivalente en puerto `2`: `0600000400` para conteo de pulsos en flanco de bajada y `01000258` para envío cada 600 s).*

### 3. Gateway `Dragino LPS8v2` (con antena exterior 868 MHz en el brazo del tejado)
1. **Importante:** Conectar siempre el latiguillo coaxial `LMR-200` y la antena exterior 868 MHz **antes** de encender el `LPS8v2`.
2. Asignar IP fija local al `LPS8v2` (ej. `192.168.1.52`).
3. En su interfaz web → **LoRaWAN → Built-in ChirpStack v4**:
   - Crear *Device Profile* `Dragino-PS-LB-Agua` (`EU868`, `LoRaWAN 1.0.3`, `Class A`, `ADR activado`) y pegar el contenido de [`chirpstack-ps-lb-codec.js`](chirpstack-ps-lb-codec.js) en la pestaña **Codec**.
   - Dar de alta el `DevEUI`, `JoinEUI` y `AppKey` de la etiqueta de la sonda `PS-LB-I5`.
   - En *Integrations → MQTT*, apuntar al broker Mosquitto de Home Assistant (ej. `tcp://192.168.1.50:1883`).

### 4. `Shelly Pro 2` y `Shelly Pro EM-50`
1. Asignar IP fija en la red local:
   - `Shelly Pro EM-50`: `192.168.1.60` (`Pinza 0` en fase salida `LOAD` casa; `Pinza 1` en fase común `GEN` bombas).
   - `Shelly Pro 2`: `192.168.1.61` (`Output 0` → bobina `K1` Bomba 1; `Output 1` → bobina `K2` Pozo 2, siempre con fase de `GEN`).
2. En `Shelly Pro 2`, activar seguridad de caducidad autónoma (*Auto-OFF Timer*) en ambos canales a **`1500` segundos (25 minutos)** desde su interfaz web (*Timers → Auto OFF → 1500 s*).
3. En `Shelly Pro EM-50` → *Scripts* → pegar [`shelly-em50-doble-perfil.js`](shelly-em50-doble-perfil.js), ajustar `B1_MIN_W` y `B1_MIN_PF` tras medir la Bomba 1 bombeando agua real, marcar *Run on startup* y pulsar *Start*.
