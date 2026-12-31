# Memoria técnica

Cálculos y consignas de la [propuesta](https://sadockdog.github.io/proyecto-suministro-agua/PROPUESTA%20CLAUDE/), para que un instalador pueda revisarlos. No sustituye a un proyecto ni a la verificación en campo.

## 1. Distancias (KML original)

| Tramo | Longitud |
| :--- | ---: |
| Vivienda a Bomba 1 / Pozo 2 / Depósito, en línea recta | 110 / 132 / 280 m |
| Cable vivienda – arqueta – Pozo 2 | 51 + 124 = 176 m (comprar unos 185 m) |
| Tubería nueva Pozo 2 – arqueta – Bomba 1 | 124 + 64 = 188 m |
| Zanja total | 124 + 64 + 51 = 240 m |
| Plan B, tubería independiente: tubo / zanja | 348 m / 399 m |

Son longitudes en planta y las sumas parten de valores sin redondear. El tramo arqueta – Bomba 1 es una recta sobre el KML y hay que recorrerlo a pie.

## 2. Hidráulica

- Desnivel Pozo 2 – depósito: 53,5 m, más unos 3 m hasta la entrada superior.
- Pérdidas por Hazen-Williams (C = 145), PE100 Ø50 PN16 (interior 40,8 mm), unos 360 m:

| Caudal | Velocidad | Pérdida |
| ---: | ---: | ---: |
| 2 m³/h | 0,42 m/s | 2,1 m |
| 3 m³/h | 0,64 m/s | 4,4 m |
| 4 m³/h | 0,85 m/s | 7,5 m |

- Con interior de 32,6 mm (Ø40 PN16), a 2 m³/h: 6,2 m. De ahí el mínimo orientativo de 32 mm para la tubería existente. Su diámetro real se desconoce.
- La tubería existente debe soportar la **altura a caudal cero** de la bomba del Pozo 2, descontando el nivel del agua y los 12 m de desnivel hasta la unión. Puede superar 10 bar: no dar por válido un PN10 sin comprobarlo.

## 3. Cable (monofásico, 230 V, κ = 48)

Caída = 2 · L · P / (κ · S · U). P es la potencia **absorbida**, con L = 185 m:

| Potencia absorbida | 3G6 | 3G10 | 3G16 |
| ---: | ---: | ---: | ---: |
| 1,5 kW | 3,6 % | 2,2 % | 1,4 % |
| 2,2 kW | 5,3 % | 3,2 % | 2,0 % |
| 3,1 kW | 7,5 % | 4,5 % | 2,8 % |

Con 40 A de arranque (supuesto, cos φ 0,6) y 3G10, la caída es del 8 %. El instalador debe confirmarla con la intensidad de arranque real y aplicar el margen reglamentario para motores.

## 4. Inversor y energía

- Batería: 48 V × 628 Ah = 30,1 kWh; a 51,2 V, 32,2 kWh. Es capacidad **nominal**; la útil es menor.
- La ficha del Deye SUN-6K-SG03LP1 indica un pico de 2 veces la potencia durante 10 s en aislada. Falta confirmar que ese es tu modelo.
- Deye Cloud, diciembre de 2026: 273 kWh producidos y 228,3 consumidos. Son 8,8 y **7,4 kWh/día**.
- 31/12: batería mínima en torno al 67 % por la mañana y 100 % sobre las 14 h. La producción cayó entonces de unos 4,7 kW a casi cero, con sol. Por eso no se decide por la producción visible. Lectura aproximada de la gráfica.
- Picos de la casa ese día: unos 2 kW. Julio y agosto son los meses de mayor consumo.
- Con 85–95 m y un rendimiento del 45 %, cada m³ cuesta 0,51–0,58 kWh. Llenar 37,7 m³ desde vacío son 19–22 kWh, más que los 15,3 producidos el 31 de diciembre. Conviene rellenar poco y a menudo.
- Del 75 al 92 %: 6.400 L, unas 3,2 h a 2 m³/h y 3,3–3,7 kWh.

## 5. Consignas iniciales

| Parámetro | Valor | Motivo |
| :--- | :--- | :--- |
| Arranque / parada | 75 % / 92 % | Una tanda solar |
| Boya | 96 % (2,88 m) | 1.500 L por encima de la parada: 45 min a 2 m³/h |
| Lectura de nivel | cada 10 min | A 2 m³/h suben 2,7 cm |
| Caducidad de la orden | 25 min | Como máximo 830 L |
| Límite en casa para arrancar | 5 kW − potencia de la bomba | Reserva de 1 kW |
| Parada por consumo total | 5,3 kW durante 10 s | Incluye la bomba |
| Batería | arrancar > 85 %, parar < 70 % | Sin gasto nocturno |
| Entre una bomba y otra | 2 min | Evita solapes |

La medida de potencia del inversor debe refrescarse cada pocos segundos para que sirva la parada a 10 s. No sustituye a la protección del propio inversor. Si se usa la boya por entrada digital, configurar su envío inmediato por interrupción o aceptar hasta 10 min de retraso.

## 6. Comprobado y pendiente

**Comprobado en manuales:** zona ciega de 28 cm y advertencia de condensación del DDS75-LB; entradas digitales IN1/IN2 e interrupción del PS-LB; reglas locales y salida con duración del UC300; protección por baja intensidad del Vigilec (4 s, 20 s en el arranque).

**Sin comprobar:** placas y curvas de las bombas, caudal y nivel de los pozos, estado de la tubería, dimensiones exactas del depósito, calidad del agua, régimen legal y ambiental aplicable, cobertura de radio real y precios de instaladores. La orden temporizada del UC300 enviada por radio debe probarse en banco.
