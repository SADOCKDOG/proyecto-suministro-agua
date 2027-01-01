/**
 * ChirpStack v4 — Codec del nodo Dragino PS-LB-I5 (depósito de 37.700 L)
 *
 * Formato oficial de Dragino (fPort 2, firmware >= 1.2.1 con AT+INTMOD=4):
 *   b[0..1]  tensión de pila (mV)
 *   b[2..3]  modelo de sonda (I5 = 0x0005, AT+PROBE=0005)
 *   b[4..5]  corriente de la sonda 4-20 mA (µA)
 *   b[6..7]  entrada de tensión VDC (mV, sin usar)
 *   b[8]     estados: 0x08 = IN1, 0x04 = IN2, 0x02 = GPIO_EXTI, 0x01 = envío por interrupción
 *   b[9..12] pulsos acumulados (solo en modo contador)
 *
 * Cableado:
 *   - Contador de agua (Reed, 1 pulso = 10 L): borna GPIO_EXTI.
 *   - Boya del 96 %: borna IN2, contacto cerrado en reposo (NC). Al subir la boya
 *     o romperse el cable, el contacto abre y se interpreta como depósito lleno.
 */

var ALTURA_CM = 300;          // altura útil del depósito
var LITROS_POR_CM = 125.6637; // pi * (2 m)^2 * 1 cm
var LITROS_POR_PULSO = 10;
// Nivel de IN2 con la boya en REPOSO (depósito sin llenar). Comprobar al montar:
// si "boya_96_activa" sale true con el depósito bajo, cambiar este valor.
var IN2_ALTO_EN_REPOSO = true;

function decodeUplink(input) {
  var b = input.bytes;
  // fPort 5 = estado del equipo, 3 = histórico: no llevan el nivel actual
  if (input.fPort !== 2) return { data: { tipo: "otro_mensaje" } };
  if (!b || b.length < 9) return { errors: ["Mensaje PS-LB demasiado corto"] };

  var mA = ((b[4] << 8) | b[5]) / 1000;
  var fondoEscalaCm = (b[2] === 0 && b[3] > 0 ? b[3] : 5) * 100;
  var in2Alto = (b[8] & 0x04) !== 0;

  var data = {
    bateria_v: ((b[0] << 8) | b[1]) / 1000,
    corriente_sonda_ma: mA,
    boya_96_activa: in2Alto !== IN2_ALTO_EN_REPOSO,
    sonda_ok: mA >= 3.8 && mA <= 20.5
  };

  // Con la sonda averiada no se publica nivel: la central lo da por caducado y para.
  if (data.sonda_ok) {
    var cm = Math.max(0, (mA - 4) / 16 * fondoEscalaCm);
    var util = Math.min(ALTURA_CM, cm);
    data.columna_cm = Math.round(cm * 10) / 10;
    data.nivel_pct = Math.round(util / ALTURA_CM * 1000) / 10;
    data.litros_deposito = Math.round(util * LITROS_POR_CM);
  }

  if (b.length >= 13) {
    data.pulsos = ((b[9] << 24) | (b[10] << 16) | (b[11] << 8) | b[12]) >>> 0;
    data.litros_contador = data.pulsos * LITROS_POR_PULSO;
    data.m3_contador = Math.round(data.litros_contador / 10) / 100;
  }
  return { data: data };
}

// Órdenes: { "tdc_sec": 600 }, { "modo_contador": true } o { "reset_pulsos": true }
function encodeDownlink(input) {
  var d = input.data || {};
  if (d.reset_pulsos) return { fPort: 2, bytes: [0xA6, 0, 0, 0, 0] };
  if (d.modo_contador) return { fPort: 2, bytes: [0x06, 0, 0, 0x04, 0x00] };
  if (d.tdc_sec) {
    var s = Math.max(60, Math.round(d.tdc_sec));
    return { fPort: 2, bytes: [0x01, (s >> 16) & 0xFF, (s >> 8) & 0xFF, s & 0xFF] };
  }
  return { errors: ["Orden no reconocida"] };
}
