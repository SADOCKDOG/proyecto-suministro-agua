/**
 * Shelly Pro EM-50 — Script local mJS de protección integral (100 % autónomo en LAN)
 *
 * Funciones:
 *  1. Deslastre de potencia (> 5.300 W casa + bomba durante 10 s) para proteger el Deye 6 kW.
 *  2. Detección de trabajo en vacío con DOBLE PERFIL consultando al Shelly Pro 2 qué bomba está activa:
 *     - Bomba 1 (switch:0, motor AC directo): espera 15 s de arranque; corta si P < B1_MIN_W o cos φ < B1_MIN_PF (5 s).
 *     - Pozo 2  (switch:1, variador): espera 60 s de rampa; corta si P < p2MinW (8 s).
 *  3. Distingue «pozo seco» de «sin tensión»: si la potencia es casi nula (protector de tensión, diferencial o
 *     térmico abierto) apaga la orden, pero NO castiga el pozo con 3 h de descanso.
 *  4. Avisa si hay una bomba en marcha con el selector en MANUAL: ahí no hay protección automática en vacío.
 *  5. Notifica a Home Assistant por webhook local, que aplica el descanso y el relevo.
 */

let CONFIG = {
  pro2Ip: "192.168.1.61",        // IP local fija del Shelly Pro 2
  haWebhookUrl: "http://192.168.1.50:8123/api/webhook/alerta_pozo_agua",

  // 1. Protección de sobrecarga del inversor Deye 6 kW
  maxTotalW: 5300,               // W máximos sumando casa (EM1:0) + bombas (EM1:1)
  overloadHoldSec: 10,           // Segundos por encima de 5.300 W antes de pausar
  resumeHouseMaxW: 3500,         // W máximos en casa para rearmar el permiso general
  overloadCooldownSec: 180,      // Espera mínima (3 min) tras corte por sobrecarga

  // 2. Perfil Bomba 1 (motor monofásico directo — calibrar en Fase 2 bombeando agua!)
  b1GraceSec: 15,                // Ignorar primeros 15 s tras cierre de K1
  b1MinW: 850,                   // Umbral inferior de potencia activa con agua (ajustar tras medir)
  b1MinPf: 0.68,                 // Umbral inferior de factor de potencia cos φ (cae brusco en seco)
  b1DryHoldSec: 5,               // Segundos seguidos bajo umbral para confirmar vacío en Bomba 1

  // Por debajo de este consumo no es vacío: no llega corriente a la bomba. Calibrar: debe quedar por
  // debajo del consumo del variador en espera (medirlo con K2 cerrado y el variador parado).
  noPowerW: 4,
  manualMinW: 100,               // Consumo de bombas sin orden automática = selector en MANUAL
  manualHoldSec: 15,

  // 3. Perfil Pozo 2 (con Variador VFD estándar en rampa suave)
  p2GraceSec: 60,                // 60 s de margen para carga de bus DC + rampa 0 -> 50 Hz sin falso disparo
  // El Optidrive E3 no detecta pozo seco: esta es la única protección. Calibrar con agua (~70 % de lo medido).
  p2MinW: 900,                   // Por debajo, la bomba gira sin agua o el variador se ha parado
  p2DryHoldSec: 8                // Segundos seguidos bajo umbral para confirmar el corte
};

let state = {
  activePump: 0,                 // 0 = ninguna, 1 = Bomba 1 (K1), 2 = Pozo 2 (K2)
  pumpOnSince: 0,                // Timestamp (s) desde que arrancó la bomba activa
  overloadSec: 0,
  cooldownLeft: 0,
  drySec: 0,
  noPowerSec: 0,
  manualSec: 0,
  pollTick: 0
};

function nowSec() {
  return Math.floor(Date.now() / 1000);
}

function setGeneralPermit(enable) {
  // Relé interno de contacto seco (2 A) del Shelly Pro EM-50 en serie con el mando automático de los contactores
  Shelly.call("Switch.Set", { id: 0, on: enable });
}

function turnOffPro2Channel(ch) {
  Shelly.call("HTTP.GET", {
    url: "http://" + CONFIG.pro2Ip + "/rpc/Switch.Set?id=" + JSON.stringify(ch) + "&on=false",
    timeout: 3
  });
}

function notifyHa(reason, pump, watts, pf) {
  Shelly.emitEvent("agua_proteccion", {
    motivo: reason,
    bomba: pump,
    potencia_w: watts,
    cos_phi: pf
  });
  Shelly.call("HTTP.POST", {
    url: CONFIG.haWebhookUrl,
    content_type: "application/json",
    body: JSON.stringify({ motivo: reason, bomba: pump, potencia_w: watts, cos_phi: pf }),
    timeout: 3
  });
}

function pollPro2Status() {
  Shelly.call("HTTP.GET", {
    url: "http://" + CONFIG.pro2Ip + "/rpc/Shelly.GetStatus",
    timeout: 2
  }, function (res, err) {
    if (err !== 0 || !res || res.code !== 200) return;
    let data = null;
    try { data = JSON.parse(res.body); } catch (e) { return; }
    let s0 = data["switch:0"] && data["switch:0"].output === true;
    let s1 = data["switch:1"] && data["switch:1"].output === true;
    let detected = s0 ? 1 : (s1 ? 2 : 0);
    if (detected !== state.activePump) {
      state.activePump = detected;
      state.pumpOnSince = detected > 0 ? nowSec() : 0;
      state.drySec = 0;
      state.noPowerSec = 0;
    }
  });
}

// Habilitar permiso general al iniciar el cuadro
setGeneralPermit(true);

Timer.set(1000, true, function () {
  state.pollTick = (state.pollTick + 1) % 2;
  if (state.pollTick === 0) pollPro2Status();

  let emCasa = Shelly.getComponentStatus("em1", 0);   // Pinza A: solo la rama de la vivienda, sin las bombas
  let emBomba = Shelly.getComponentStatus("em1", 1);  // Pinza B: circuito de bombas (tras el protector de tensión)
  if (!emCasa || !emBomba) return;

  let wCasa = Math.abs(emCasa.act_power || 0);
  let wBomba = Math.abs(emBomba.act_power || 0);
  let pfBomba = Math.abs(emBomba.pf || 1.0);
  let wTotal = wCasa + wBomba;

  // Gestión de rearme tras pausa por sobrecarga doméstica
  if (state.cooldownLeft > 0) {
    if (wCasa < CONFIG.resumeHouseMaxW) state.cooldownLeft--;
    if (state.cooldownLeft === 0) setGeneralPermit(true);
    return;
  }

  // 1. Protección de potencia máxima del inversor Deye (Casa + Bomba > 5.300 W)
  if (wTotal > CONFIG.maxTotalW) {
    state.overloadSec++;
    if (state.overloadSec >= CONFIG.overloadHoldSec) {
      setGeneralPermit(false);
      if (state.activePump === 1) turnOffPro2Channel(0);
      if (state.activePump === 2) turnOffPro2Channel(1);
      state.cooldownLeft = CONFIG.overloadCooldownSec;
      state.overloadSec = 0;
      notifyHa("sobrecarga_casa", state.activePump, wTotal, pfBomba);
      return;
    }
  } else {
    state.overloadSec = 0;
  }

  // 2. Vigilancia de trabajo en vacío según qué bomba está seleccionada en Shelly Pro 2
  if (state.activePump === 0 || state.pumpOnSince === 0) {
    state.drySec = 0;
    state.noPowerSec = 0;
    if (wBomba > CONFIG.manualMinW) {
      state.manualSec++;
      if (state.manualSec === CONFIG.manualHoldSec) notifyHa("marcha_manual", 0, wBomba, pfBomba);
    } else {
      state.manualSec = 0;
    }
    return;
  }
  state.manualSec = 0;

  let elapsed = nowSec() - state.pumpOnSince;

  // Sin corriente en la bomba: no es un pozo seco. Se apaga la orden y se avisa, sin descanso de 3 h.
  if (elapsed >= CONFIG.b1GraceSec && wBomba < CONFIG.noPowerW) {
    state.drySec = 0;
    state.noPowerSec++;
    if (state.noPowerSec >= CONFIG.b1DryHoldSec) {
      let p = state.activePump;
      turnOffPro2Channel(p - 1);
      state.activePump = 0;
      state.noPowerSec = 0;
      notifyHa(p === 1 ? "sin_tension_bomba_1" : "sin_tension_pozo_2", p, wBomba, pfBomba);
    }
    return;
  }
  state.noPowerSec = 0;

  if (state.activePump === 1) {
    // PERFIL BOMBA 1: motor monofásico directo (vigila potencia activa Y factor de potencia cos φ)
    if (elapsed < CONFIG.b1GraceSec) return;
    if (wBomba < CONFIG.b1MinW || pfBomba < CONFIG.b1MinPf) {
      state.drySec++;
      if (state.drySec >= CONFIG.b1DryHoldSec) {
        turnOffPro2Channel(0);
        state.activePump = 0;
        state.drySec = 0;
        notifyHa("vacio_bomba_1", 1, wBomba, pfBomba);
      }
    } else {
      state.drySec = 0;
    }
  } else if (state.activePump === 2) {
    // PERFIL POZO 2: variador (respeta 60 s de rampa; corta si la potencia cae por falta de agua o por fallo del variador)
    if (elapsed < CONFIG.p2GraceSec) return;
    if (wBomba < CONFIG.p2MinW) {
      state.drySec++;
      if (state.drySec >= CONFIG.p2DryHoldSec) {
        turnOffPro2Channel(1);
        state.activePump = 0;
        state.drySec = 0;
        notifyHa("vacio_pozo_2", 2, wBomba, pfBomba);
      }
    } else {
      state.drySec = 0;
    }
  }
});
