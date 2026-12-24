// Leitura do controle (Gamepad API, mapeamento "standard": PS4 por cabo no Chrome/Edge).
import { BALANCE } from './config.js'

const BUTTONS = { confirm: 0, back: 1, dash: 6, fire: 7, pause: 9, up: 12, down: 13, left: 14, right: 15 }

function stick(x = 0, y = 0) {
  const length = Math.hypot(x, y)
  if (length < BALANCE.deadZone) return { x: 0, y: 0 }
  // fora da zona morta o curso recomeça do zero, sem salto
  const scaled = Math.min(1, (length - BALANCE.deadZone) / (1 - BALANCE.deadZone))
  return { x: (x / length) * scaled, y: (y / length) * scaled }
}

export function createInput() {
  let previous = null
  let index = null

  function pads() {
    const list = navigator.getGamepads ? navigator.getGamepads() : []
    return Array.from(list || []).filter((pad) => pad && pad.connected)
  }

  function read(pad) {
    const held = {}
    for (const [name, i] of Object.entries(BUTTONS)) {
      const button = pad.buttons[i]
      held[name] = Boolean(button && (button.pressed || button.value > 0.3))
    }
    return held
  }

  function active(pad) {
    return pad.buttons.some((b) => b.pressed) || pad.axes.some((a) => Math.abs(a) > 0.5)
  }

  // Chamar uma vez por quadro. `pressed` só é verdadeiro no quadro em que o botão desceu.
  function poll() {
    const list = pads()
    // fica no controle em uso; se outro for mexido e este estiver parado, troca
    let pad = list.find((p) => p.index === index) || null
    if (!pad || !active(pad)) pad = list.find(active) || pad || list[0] || null
    if (!pad) {
      previous = null
      index = null
      return { connected: false, held: {}, pressed: {}, moveX: 0, moveY: 0, aimX: 0, aimY: 0, active: false }
    }

    const held = read(pad)
    // controle recém-visto: o que já está apertado não conta como clique
    if (pad.index !== index) {
      index = pad.index
      previous = null
    }
    const pressed = {}
    for (const name of Object.keys(BUTTONS)) pressed[name] = Boolean(previous && held[name] && !previous[name])

    const move = stick(pad.axes[0], pad.axes[1])
    const aim = stick(pad.axes[2], pad.axes[3])

    // nos menus, o analógico esquerdo também navega
    const nav = {
      up: held.up || move.y < -0.55,
      down: held.down || move.y > 0.55,
      left: held.left || move.x < -0.55,
      right: held.right || move.x > 0.55,
    }
    for (const name of Object.keys(nav)) {
      pressed[name] = Boolean(previous && nav[name] && !previous[`nav_${name}`])
      held[`nav_${name}`] = nav[name]
    }
    previous = held

    const isActive =
      Object.keys(BUTTONS).some((name) => held[name]) || Boolean(move.x || move.y || aim.x || aim.y)

    return {
      connected: true,
      standard: pad.mapping === 'standard',
      held,
      pressed,
      moveX: move.x,
      moveY: move.y,
      aimX: aim.x,
      aimY: aim.y,
      active: isActive,
    }
  }

  return { poll }
}

// vibração curta, quando o controle e o navegador suportam
export function rumble(strength, duration) {
  const pad = Array.from(navigator.getGamepads?.() || []).find((p) => p?.vibrationActuator)
  pad?.vibrationActuator
    .playEffect('dual-rumble', { duration, strongMagnitude: strength, weakMagnitude: strength })
    ?.catch(() => {})
}
