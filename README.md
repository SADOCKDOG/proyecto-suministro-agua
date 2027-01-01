# Abastecimiento de agua en la finca

Solución definitiva para llenar un depósito de unos **37.700 litros** desde **dos pozos**, mandada desde un inversor **Deye** aislado de la red. Económica, con un único cuadro y equipos fáciles de conseguir.

### ▶ [Abrir la propuesta interactiva](https://sadockdog.github.io/proyecto-suministro-agua/)

### ▶ [Ver el diagrama animado de equipos](https://sadockdog.github.io/proyecto-suministro-agua/PROPUESTA%20CLAUDE/equipos.html)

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

## Fases y coste

| Fase | Qué se hace |
| :--- | :--- |
| 1. Smart Load | El Deye autoriza la Bomba 1 según batería y sol |
| 2. Cuadro y depósito | Todos los cortes, caudal y avisos, sin abrir zanjas |
| 3. Medir | Consumo, caudal y datos del Pozo 2 |
| 4. Pozo 2 | Zanja, tubería, cable y bomba Deye |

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
