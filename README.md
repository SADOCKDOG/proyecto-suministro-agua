# Abastecimiento de agua en la finca

Solución definitiva para llenar un depósito de unos **37.700 litros** desde **dos pozos**, mandada desde un inversor **Deye** aislado de la red. Económica, con un único cuadro y equipos fáciles de conseguir.

### ▶ [Abrir la propuesta interactiva](https://sadockdog.github.io/proyecto-suministro-agua/)

### ▶ [Ver el diagrama animado de equipos](https://sadockdog.github.io/proyecto-suministro-agua/PROPUESTA%20CLAUDE/equipos.html)

**Contenido:** [Hoy](#así-funciona-hoy) · [Solución](#así-funcionará) · [Alcance detallado](#alcance-detallado) · [Fases y coste](#fases-y-coste) · [Documentos](#documentos)

## Así funciona hoy

![Animación del sistema actual: un programador horario enciende la Bomba 1, el agua baja a casa por gravedad y el Pozo 2 sigue sin conectar](PROPUESTA%20CLAUDE/animacion-sistema-actual.gif)

Un programador horario da corriente a la Bomba 1. Nadie sabe el nivel del depósito, no hay parada cuando se llena ni protección si el pozo se seca. El Pozo 2 depende de un generador y no está conectado.

## Así funcionará

![Animación de la solución definitiva: el Deye autoriza, el cuadro elige la bomba y el depósito informa por radio](PROPUESTA%20CLAUDE/animacion-sistema-propuesto.gif)

| Corte automático | Quién lo hace |
| :--- | :--- |
| Batería baja o falta de sol | Salida Smart Load del inversor Deye |
| Consumo alto en la casa | Medidor Shelly Pro EM-50 |
| Depósito lleno | Sonda de nivel con boya, a pilas y por radio |
| Sobretensión | Protector de tensión del cuadro |
| Bomba en vacío | El medidor la corta y entra la otra bomba |

- **Bomba 1:** se conserva.
- **Pozo 2:** bomba Deye 3D1100/PC4.5-165 con controlador DY-D3600AC/DC, alimentada solo desde el inversor, sin placas solares propias.
- **Caudal:** un solo medidor en la entrada del depósito. Como nunca bombean las dos a la vez, se sabe de qué pozo viene el agua.

## Alcance detallado

Este es el alcance vigente. Sustituye al documento de la propuesta alternativa enlazada al final.

### 1. Objeto

Automatizar el llenado del depósito desde la Bomba 1 y el Pozo 2, aprovechando el sol sobrante y protegiendo la batería, el inversor y las bombas. El sistema debe funcionar sin Internet.

### 2. Punto de partida

| Elemento | Situación actual | Qué se hace |
| :--- | :--- | :--- |
| Inversor | Deye de 6 kW, aislado, con batería de 48 V. Modelo SUN-6K-SG04LP1-EU, por confirmar en su etiqueta | Se conserva y se activa su salida Smart Load |
| Bomba 1 | En servicio, enchufada con un programador horario junto al inversor | Se conserva y pasa al cuadro nuevo |
| Pozo 2 | Con generador de gasolina y sin conexión al depósito | Bomba, cable y tubería nuevos |
| Depósito | Unos 37.700 litros, sin medida de nivel | Se añaden sonda, boya y caudalímetro |
| Bajada a la casa | Tubería de PVC por gravedad | Sin cambios. Nunca se bombea por ella |

### 3. Requisitos que debe cumplir

1. **Conexión con el Deye:** parar las bombas por batería baja, falta de sol o consumo alto en la casa.
2. **Corte automático** por depósito lleno o sobretensión.
3. **Caudal de cada bomba** con un solo medidor en la entrada del depósito.
4. **Corte por trabajo en vacío** y paso automático a la otra bomba.
5. **Nunca las dos bombas a la vez.**
6. **Avisos en el móvil** y uso manual si falla la automatización.

### 4. Trabajos incluidos

**A. Inversor y sala de baterías**
- Comprobar modelo, salida GEN libre, toma de tierra y unión del neutro.
- Conectar la salida GEN con su magnetotérmico y configurarla como Smart Load.
- Mantener la casa en la salida LOAD, sin cambios.

**B. Cuadro único de control**
- Protector de sobretensión y subtensión, diferencial de 30 mA y magnetotérmicos.
- Medidor Shelly Pro EM-50 con dos pinzas: casa y bombas.
- Selector de bomba Shelly Pro 2 y dos contactores con bloqueo entre ellos.
- Mando manual / 0 / automático.

**C. Depósito y comunicaciones**
- Sonda de nivel Dragino PS-LB-I5 con boya de nivel alto.
- Caudalímetro Dragino SW3L-LB en la entrada común.
- Antena Dragino LPS8v2 y central Home Assistant junto al cuadro.
- Revisión del rebosadero.

**D. Pozo 2**
- Medidas, ensayo de caudal y analítica del agua.
- Bomba Deye 3D1100/PC4.5-165 con controlador DY-D3600AC/DC, sin placas solares propias.
- Válvula antirretorno, manómetro y toma de tierra.

**E. Zanja y tuberías**

| Partida | Cantidad |
| :--- | ---: |
| Zanja | 240 m |
| Tubería PE100 Ø40 PN16 | 188 m |
| Cable RV-K 3G6 | 185 m |
| Tubo rojo Ø63 y cinta de aviso | 176 m |

- Prueba de presión de la tubería actual de la Bomba 1.
- Unión de las dos tuberías con antirretornos y válvula de seguridad.
- Trazado alejado de encinas y alcornoques.

**F. Programación y entrega**
- Reglas de arranque, paro, turnos, descanso y avisos.
- Panel con nivel, caudal y litros por bomba.
- Esquema eléctrico, copia de la configuración e instrucciones de uso.

### 5. Funcionamiento previsto

| Situación | Valor inicial | Respuesta |
| :--- | :--- | :--- |
| Batería y sol suficientes | 90 % y 500 W | El Deye da corriente a las bombas |
| Batería baja | 70 % | El Deye corta |
| Depósito por llenar | 75 % | Arranca la bomba que toca |
| Depósito lleno | 92 %, o boya al 96 % | Para y avisa |
| Casa y bomba | más de 5,3 kW | Para la bomba |
| Sobretensión | unos 255 V | Corta la corriente |
| Trabajo en vacío | potencia baja durante 5 s | Corta, descansa 3 horas y entra la otra |
| Sin radio o sin central | 25 minutos | La orden caduca y la bomba para |

Los valores se ajustarán después de medir las bombas.

### 6. Pruebas de aceptación

El trabajo se da por terminado cuando se ha comprobado que:

- [ ] La bomba para al simular depósito lleno, con la sonda y con la boya.
- [ ] El Deye corta al bajar del límite de batería.
- [ ] La bomba para cuando la casa supera el consumo fijado.
- [ ] El protector de tensión corta en el valor ajustado.
- [ ] Al simular un pozo seco, la bomba para y entra la otra.
- [ ] Las dos bombas no pueden arrancar a la vez, ni en manual.
- [ ] Al apagar la central o la antena, la bomba para en menos de 25 minutos.
- [ ] El caudal medido coincide con la subida de nivel del depósito.
- [ ] El diferencial salta con su prueba y la toma de tierra está medida.
- [ ] La tubería compartida supera la prueba de presión y la válvula de seguridad abre.

### 7. Fuera del alcance

- Cambiar la Bomba 1, el inversor, las baterías o las placas solares.
- Cambiar la tubería de bajada a la casa.
- Placas solares propias para el Pozo 2.
- Cámaras, riego y tratamiento del agua.
- Generador de respaldo en la salida GEN, que queda ocupada por las bombas.
- Coste de permisos, tasas y posibles trámites de los pozos.

### 8. Condiciones y datos pendientes

| Dato pendiente | Qué decide |
| :--- | :--- |
| Etiqueta de la Bomba 1 | Protecciones y corte en vacío |
| Medidas y caudal del Pozo 2 | Si la bomba Deye elegida sirve |
| Analítica del Pozo 2 | Si su agua puede mezclarse en el depósito |
| Precio de la bomba Deye y arranque automático al recibir corriente | Su compra |
| Diámetro y presión de la tubería actual | Compartirla o tender una independiente: 348 m de tubo y 399 m de zanja |
| Cobertura de radio a 281 m | Posición de la antena |
| Permisos y titularidad de las parcelas | Inicio de la zanja |

### 9. Quién hace cada cosa

| Responsable | Trabajos |
| :--- | :--- |
| Propietario | Datos, compras, permisos y zanja, si cava por cuenta propia |
| Instalador eléctrico autorizado | Salida GEN, cuadro, protecciones, tierras, línea al Pozo 2 y boletín |
| Fontanero o pocero | Bomba del Pozo 2, tuberías, válvulas y prueba de presión |
| Por asignar | Programación, panel y avisos |

## Fases y coste

| Fase | Qué se hace | Termina cuando |
| :--- | :--- | :--- |
| 1. Smart Load | El Deye autoriza la Bomba 1 según batería y sol | La salida GEN enciende y corta en sus límites |
| 2. Cuadro y depósito | Todos los cortes, caudal y avisos, sin abrir zanjas | Se superan las pruebas con la Bomba 1 |
| 3. Medir | Consumo, caudal y datos del Pozo 2, entre 4 y 8 semanas | Se confirma la bomba Deye |
| 4. Pozo 2 | Zanja, tubería, cable y bomba Deye | Las dos bombas se turnan y se sustituyen |

| Partida, con IVA | Estimación |
| :--- | ---: |
| Control de las dos bombas | 750 – 1.150 € |
| Conectar el Pozo 2, cavando por cuenta propia | 2.100 – 3.400 € |
| Bomba Deye y controlador | Por presupuestar |
| **Total, sin la bomba Deye** | **2.850 – 4.600 €** |

> Es una estimación para decidir, no una oferta. Contratar la zanja añade entre 3.000 y 5.300 €. Faltan datos de la Bomba 1 y del Pozo 2, y compartir la tubería depende de una prueba de presión. La parte eléctrica corresponde a un instalador autorizado.

## Documentos

- [Memoria técnica con cálculos y ajustes](PROPUESTA%20CLAUDE/MEMORIA_TECNICA.md)
- [Trazado para Google Earth](PROPUESTA%20CLAUDE/Propuesta_Claude.kml)
- [KML original del emplazamiento](Proyecto%20Deposito%20de%20agua%20y%20suministros.kml), [mapa](MAPA%201.png) y [vista 3D](MAPA%203D.png)

## Propuesta alternativa (Gemini)

Referencia de la propuesta anterior: [visualizador interactivo](https://sadockdog.github.io/proyecto-suministro-agua/propuesta-gemini/), [alcance](Alcance_del_Proyecto_Abastecimiento_Agua.md), [memoria](Proyecto_Mejora_Abastecimiento_Agua.md), [comparativa de comunicaciones](Comparativa_Arquitecturas_Ubiquiti_vs_LoRaWAN.md) y [KML](Proyecto_Agua_Telecontrol_GoogleEarth.kml).
