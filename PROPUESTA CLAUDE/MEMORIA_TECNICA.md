# Memoria técnica de la solución definitiva

Cálculos y ajustes de la [propuesta](https://sadockdog.github.io/proyecto-suministro-agua/PROPUESTA%20CLAUDE/), para que un instalador pueda revisarlos. No sustituye a un proyecto ni a la verificación en campo.

## 1. Solución

- **Inversor:** SUN-6K-SG04LP1-EU, aislado. Modelo identificado por el propietario; falta confirmar la etiqueta.
- **Autorización:** salida GEN configurada como *SmartLoad Output*. La casa sigue en LOAD.
- **Cuadro único** en la sala de baterías: protector de tensión, diferencial y térmicos, medidor Shelly Pro EM-50, relés Shelly Pro 2, dos contactores con bloqueo y selector manual / 0 / automático.
- **Bomba 1:** se conserva.
- **Pozo 2:** bomba Deye 3D1100/PC4.5-165 con controlador DY-D3600AC/DC, solo con 230 V.
- **Depósito:** sonda Dragino PS-LB-I5 con boya y caudalímetro Dragino SW3L-LB, a pilas, con antena LPS8v2 y central Home Assistant.

## 2. Distancias (KML original)

| Tramo | Longitud |
| :--- | ---: |
| Cable sala de baterías – arqueta – Pozo 2 | 51 + 124 = 176 m (comprar unos 185 m) |
| Tubería nueva Pozo 2 – arqueta – Bomba 1 | 124 + 64 = 188 m |
| Zanja total | 124 + 64 + 51 = 240 m |
| Alternativa, tubería independiente: tubo / zanja | 348 m / 399 m |

Son longitudes en planta y las sumas parten de valores sin redondear. El punto de la vivienda en el KML es la entrada de agua: hay que medir la distancia real hasta la sala de baterías.

## 3. Hidráulica del Pozo 2

Altura necesaria = 53,5 m de desnivel + 3 m de entrada + profundidad del agua + 3 m de accesorios + pérdidas. Pérdidas por Hazen-Williams (C = 145), 360 m, interior de 32,6 mm (Ø40 PN16). Se supone el mismo interior en la tubería existente, que no se conoce.

| Caudal | Pérdidas | Altura necesaria, agua a 30 m | Altura de la bomba Deye |
| ---: | ---: | ---: | ---: |
| 1,8 m³/h | 5,1 m | 95 m | 121 m |
| 2,4 m³/h | 8,7 m | 98 m | 102 m |
| 3,0 m³/h | 13,2 m | 103 m | 83 m |

Punto de funcionamiento estimado: unos **2,5 m³/h**.

**Presión máxima en la unión.** A válvula cerrada la bomba da 165 m. Con el agua a 30 m y 12 m de desnivel hasta la unión quedan unos 123 m, **12 bar**. Supera un tubo PN10. La válvula de seguridad y la prueba de presión son imprescindibles antes de compartir la tubería.

## 4. Cable al Pozo 2 (230 V, κ = 48)

Caída = 2 · L · P / (κ · S · U), con L = 185 m y los 1.700 W que el controlador toma como máximo:

| Sección | Caída |
| ---: | ---: |
| 3G4 | 6,2 % |
| **3G6** | **4,1 %** |
| 3G10 | 2,5 % |

El controlador arranca la bomba de forma progresiva y admite de 136 a 264 V.

## 5. Energía

- Batería: 48 V × 628 Ah = 30,1 kWh nominales.
- Diciembre de 2026, según Deye Cloud: 273 kWh producidos y 228,3 consumidos. Son 8,8 y 7,4 kWh/día.
- El 31/12 la batería llegó al 100 % sobre las 14 h y la producción cayó de unos 4,7 kW a casi cero. Lectura aproximada de la gráfica. Por eso Smart Load se activa al 90 % y no al 100 %.

## 6. Ajustes iniciales

| Parámetro | Valor | Quién actúa |
| :--- | :--- | :--- |
| Smart Load, sol mínimo | 500 W | Inversor |
| Smart Load, encender / apagar | 90 % / 70 % de batería | Inversor |
| «off grid immediately off», si aparece | Sin marcar | Inversor |
| Sobretensión | unos 255 V | Protector de tensión |
| Casa + bomba | máximo 5,3 kW durante 10 s | Shelly Pro EM-50 |
| Trabajo en vacío | potencia por debajo del límite durante 5 s, tras 20 s de arranque | Shelly Pro EM-50 |
| Descanso tras vacío | 3 horas, y entra la otra bomba | Central |
| Depósito, arrancar / parar | 75 % / 92 % | Central |
| Boya | 96 % | Aviso inmediato de la sonda |
| Lectura de nivel y caudal | cada 10 min | Sensores |
| Caducidad de la orden | 25 min | Shelly Pro 2 |
| Espera entre bombas | 2 min | Central |

A 2,5 m³/h, en 25 minutos entran unos 1.040 litros; por encima del 92 % caben unos 3.000. El límite de vacío se fija después de medir cada bomba con agua.

## 7. Seguridad eléctrica

- Comprobar la unión del neutro con tierra en modo aislado. Sin ella, el diferencial podría no saltar ante una fuga.
- Magnetotérmico propio para la salida GEN, de 40 A como máximo, y otro para cada bomba.
- El manual del SG04LP1 pide 8 mm² (8 AWG) en las conexiones de alterna del modelo de 6 kW; otra edición indica 6 mm².
- Conductor de protección hasta cada bomba.

## 8. Comprobado y pendiente

**Comprobado en documentación:** función Smart Load y bornes en el manual del SG04LP1; curva de la bomba en el catálogo Deye de 2026; entradas, tensiones y protecciones en el manual técnico del controlador; entradas digitales de la sonda; método de protección en vacío publicado por Shelly.

**Pendiente:** etiqueta del inversor y de la Bomba 1; medidas, caudal y analítica del Pozo 2; diámetro y presión de la tubería actual; precio de la bomba Deye y arranque automático al recibir corriente; cobertura de radio; permisos. La programación del cuadro está sin escribir ni probar.
