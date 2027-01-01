/**
 * ChirpStack v4 Payload Codec — Dragino PS-LB-I5 (Depósito unificado 37.700 L)
 *
 * Entradas conectadas a la misma sonda Dragino PS-LB-I5:
 *  - Sonda hidrostática sumergible 0–5 m: mide altura de agua (0–300 cm -> 0–37.700 L, 125,66 L/cm).
 *  - IN1 (PA4, configurado con AT+INTMOD=4,0): pulsos del contador agua potable 1¼" MID (1 pulso = 10 L).
 *  - IN2 (PB15): boya de seguridad de nivel muy alto ajustada al 96 % (~288 cm / 36.200 L).
 */

const TANK_HEIGHT_CM = 300.0;
const LITERS_PER_CM = 125.6637; // V = pi * (2 m)^2 * 3 m = 37.699,1 L -> 125,6637 L/cm
const LITERS_PER_PULSE = 10.0;  // Contador chorro múltiple DN32 (1¼"): 1 pulso = 10 L

function decodeUplink(input) {
  const b = input.bytes;
  if (!b || b.length < 7) {
    return { errors: ["Payload PS-LB demasiado corto"] };
  }

  // Bytes 0..1: Tensión de pila (mV) en 14 bits inferiores + flag de interrupción
  const batMv = ((b[0] << 8) | b[1]) & 0x3FFF;
  const bateria_v = Math.round((batMv / 1000) * 100) / 100;
  const disparo_interrupcion = ((b[0] & 0x40) !== 0);

  // Estado digital de pines IN1 / IN2 y lectura analógica de la sonda 0-5 m (4-20 mA / IDC)
  // En modo PS-LB estándar (fPort 2):
  //   b[2]: estado pines (bit 1: IN1, bit 2: IN2, bit 0: salida)
  //   b[3..4]: corriente de lazo IDC (uA / 10) o altura mm según firmware PS-LB
  //   b[5..6] (y opcional b[7..10] en modo contador AT+INTMOD=4): conteo acumulado de pulsos IN1
  const in2Closed = ((b[2] & 0x04) === 0); // Contacto boya cerrado a GND al flotar al 96 %

  // Corriente sonda 4-20 mA (rango 0-5 m = 0-500 cm): H_cm = ((I_mA - 4.0) / 16.0) * 500
  const idc_mA = ((b[3] << 8) | b[4]) / 1000.0;
  let columna_cm = 0;
  if (idc_mA >= 3.8 && idc_mA <= 22.0) {
    columna_cm = Math.max(0, ((idc_mA - 4.0) / 16.0) * 500.0);
  } else {
    // Fallback por si el submodelo envía directamente milímetros en bytes 5..6
    columna_cm = (((b[5] << 8) | b[6]) / 10.0);
  }
  columna_cm = Math.round(columna_cm * 10) / 10;

  const hUtil = Math.min(TANK_HEIGHT_CM, Math.max(0, columna_cm));
  const litros_deposito = Math.round(hUtil * LITERS_PER_CM);
  const nivel_pct = Math.round((hUtil / TANK_HEIGHT_CM) * 1000) / 10;

  // Pulsos acumulados en IN1 (soporta registro de 16 bits o 32 bits según versión firmware Dragino)
  let pulsos_in1 = 0;
  if (b.length >= 11) {
    pulsos_in1 = ((b[7] << 24) >>> 0) + ((b[8] << 16) | (b[9] << 8) | b[10]);
  } else if (b.length >= 9) {
    pulsos_in1 = ((b[5] << 24) >>> 0) + ((b[6] << 16) | (b[7] << 8) | b[8]);
  } else if (idc_mA >= 3.8 && b.length >= 7) {
    pulsos_in1 = (b[5] << 8) | b[6];
  }

  const litros_contador = pulsos_in1 * LITERS_PER_PULSE;
  const m3_contador = Math.round((litros_contador / 1000.0) * 100) / 100;

  return {
    data: {
      bateria_v: bateria_v,
      corriente_sonda_ma: Math.round(idc_mA * 100) / 100,
      columna_cm: columna_cm,
      litros_deposito: litros_deposito,
      nivel_pct: nivel_pct,
      boya_96_activa: in2Closed || nivel_pct >= 96.0,
      disparo_interrupcion: disparo_interrupcion,
      pulsos_in1: pulsos_in1,
      litros_contador: litros_contador,
      m3_contador: m3_contador
    }
  };
}

function encodeDownlink(input) {
  // Permite cambiar intervalo de envío en segundos: { "tdc_sec": 600 } o poner contador a cero: { "reset_pulsos": true }
  if (input.data && input.data.reset_pulsos) {
    return { fPort: 2, bytes: [0xA6, 0x01] };
  }
  if (input.data && input.data.tdc_sec) {
    const s = Math.max(60, Math.round(input.data.tdc_sec));
    return { fPort: 2, bytes: [0x01, (s >> 16) & 0xFF, (s >> 8) & 0xFF, s & 0xFF] };
  }
  return { errors: ["Comando downlink no reconocido"] };
}
