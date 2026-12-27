import { backline } from './backline.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { studio } from './scene.js'
const pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos
const add = (parent, o, x = 0, y = 0, z = 0) => {
  parent.add(o)
  o.position.set(x, y, z)
  return o
}
const group = (parent, ...pos) => add(parent, new T.Group(), ...pos)
const surface = (color, metalness = 0.4, roughness = 0.28) =>
  new T.MeshStandardMaterial({ color, metalness, roughness })
const neon = (color) => new T.MeshBasicMaterial({ color })
const shell = surface(0x16132a, 0.6),
  visor = surface(0x070815, 0.74, 0.15),
  steel = surface(0x838399, 0.92),
  white = surface(0xefedff, 0.25)
const shine = neon(0xffffff),
  black = surface(0x08070b, 0.27)
const geo = new T.SphereGeometry(1, 28, 18),
  cache = new Map()
function ball(p, m, x, y, z, w, h = w, d = w) {
  const b = add(p, new T.Mesh(geo, m), x, y, z)
  b.scale.set(w, h, d)
  return b
}
function box(p, m, x, y, z, w, h, d, r = 0.03) {
  const key = [w, h, d, r].join()
  if (!cache.has(key))
    cache.set(key, r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d))
  return add(p, new T.Mesh(cache.get(key), m), x, y, z)
}
function cyl(p, m, x, y, z, w, h, b = w) {
  const key = 'c' + [w, b, h].join()
  if (!cache.has(key)) cache.set(key, new T.CylinderGeometry(w, b, h, 24))
  return add(p, new T.Mesh(cache.get(key), m), x, y, z)
}
function ring(p, m, x, y, z, r, w) {
  return add(p, new T.Mesh(new T.TorusGeometry(r, w, 8, 96), m), x, y, z)
}
function guitar(p) {
  const g = group(p, -0.29, -0.16, 0.58)
  const shape = new T.Shape()
  shape.moveTo(-0.45, 0)
  shape.bezierCurveTo(-0.48, 0.65, -0.07, 0.27, 0.12, 0.33)
  shape.bezierCurveTo(0.36, 0.34, 0.45, 0.54, 0.67, 0.42)
  shape.bezierCurveTo(0.39, 0.31, 0.34, 0.08, 0.54, 0.11)
  shape.lineTo(0.54, -0.1)
  shape.bezierCurveTo(0.29, -0.09, 0.34, -0.23, 0.54, -0.32)
  shape.bezierCurveTo(0.26, -0.46, 0.17, -0.28, 0.01, -0.34)
  shape.bezierCurveTo(-0.36, -0.56, -0.52, -0.37, -0.45, 0)
  const finish = surface(0xd0ff14, 0.24, 0.21)
  add(
    g,
    new T.Mesh(
      new T.ExtrudeGeometry(shape, {
        depth: 0.115,
        bevelSegments: 3,
        bevelThickness: 0.027,
        bevelSize: 0.034,
      }),
      finish,
    ),
  )
  box(g, black, 1.04, 0, 0.056, 1.65, 0.17, 0.14, 0.016)
  box(g, finish, 1.92, 0.025, 0.054, 0.4, 0.205, 0.135, 0.04).rotation.z = 0.21
  box(g, steel, -0.19, 0, 0.16, 0.085, 0.29, 0.052)
  for (const x of [0, 0.222]) box(g, visor, x, 0, 0.155, 0.091, 0.249, 0.045)
  for (let i = 0; i < 16; i++) box(g, steel, 0.41 + i * 0.079, 0, 0.135, 0.009, 0.16, 0.008, 0)
  for (let i = 0; i < 6; i++) box(g, white, 0.78, 0.062 - i * 0.025, 0.188, 1.95, 0.005, 0.006, 0)
  for (let i = 0; i < 4; i++) ball(g, steel, 1.79 + i * 0.083, 0.135 + 0.016 * i, 0.062, 0.032)
  for (const x of [-0.22, -0.07]) ball(g, visor, x, -0.226, 0.145, 0.05)
  g.scale.x = 0.794
  return g
}
function robot(parent, index) {
  const lead = index === 0,
    side = index === 1 ? -1 : 1
  const accent = neon([0xebff50, 0x53ffff, 0xff75cd][index])
  const cloth = surface([0xf22558, 0x1870df, 0x8228d6][index], 0.19, 0.47)
  const root = group(parent, lead ? 0 : side * 2.08, 0, lead ? 0.62 : -0.54)
  if (!lead) root.scale.setScalar(0.81)
  const upper = group(root, 0, 1.64, 0)
  const helmet = group(upper, 0, 0.97, 0)
  const cityHat = group(helmet),
    eyes = []
  const apparel = backline(
    { group, ball, cyl, box, ring, neon, surface, steel, white, black, shell, shine, add },
    root,
    upper,
    helmet,
    accent,
    cloth,
    index,
  )
  ball(helmet, lead ? white : cloth, 0, 0.03, 0, 0.643, 0.58, 0.54)
  box(helmet, black, 0, 0.01, 0.215, 1.24, 0.89, 0.816, 0.39)
  box(helmet, visor, 0, 0, 0.28, 1.186, 0.786, 0.76, 0.35)
  for (const s of [-1, 1]) {
    const ear = group(helmet, s * 0.604, 0.027, 0.02)
    ear.rotation.z = pi / 2
    cyl(ear, shell, 0, 0, 0, 0.267, 0.184)
    cyl(ear, accent, 0, -s * 0.094, 0, 0.23, 0.038)
    cyl(ear, steel, 0, -s * 0.121, 0, 0.183, 0.043)
    cyl(ear, black, 0, -s * 0.15, 0, 0.135, 0.04)
    const lid = group(helmet, 0.19 * s, 0.021, 0.667)
    eyes.push(lid)
    const eye = box(lid, accent, 0, 0, 0, 0.085, 0.212, 0.032, 0.016)
    eye.rotation.z = -s * 0.18
    box(lid, shine, 0, 0.024, 0.018, 0.032, 0.106, 0.007, 0.003).rotation.z = eye.rotation.z
    for (let i = 0; i < 3; i++)
      box(
        helmet,
        accent,
        s * (0.314 + 0.036 * i),
        -0.097,
        0.646 - i * 0.012,
        0.016,
        0.06,
        0.02,
        0.004,
      ).rotation.z = -0.46
  }
  if (lead) {
    ring(cityHat, shell, 0, 0.018, -0.012, 0.618, 0.056)
    const crest = group(cityHat, 0, 0.496, -0.054)
    for (let j = 0; j < 5; j++)
      box(crest, cloth, 0, 0.081 - 0.043 * j, 0.14 - 0.113 * j, 0.176, 0.26, 0.125, 0.055).rotation.x =
        -0.58
  } else if (index === 1) {
    const brim = ball(cityHat, white, 0.16, 0.38, 0.35, 0.64, 0.063, 0.46)
    brim.rotation.z = -0.12
    ball(cityHat, cloth, 0.04, 0.388, -0.008, 0.55, 0.27, 0.51)
  } else {
    for (const s of [-1, 1]) ball(cityHat, cloth, s * 0.46, 0.49, -0.13, 0.221, 0.214, 0.23)
  }
  cyl(upper, black, 0, 0.429, 0, 0.18, 0.26)
  // Hood, padded jacket, zipper, hem and a lit chest emblem.
  ball(upper, cloth, 0, 0.306, -0.13, 0.5, 0.26, 0.383)
  box(upper, cloth, 0, 0, 0, 0.88, 0.86, 0.625, 0.23)
  cyl(upper, shell, 0, -0.418, 0, 0.37, 0.14, 0.348)
  box(upper, black, 0, 0.01, 0.314, 0.043, 0.762, 0.025)
  for (const s of [-1, 1]) {
    box(upper, white, s * 0.116, 0.21, 0.327, 0.019, 0.27, 0.017).rotation.z = 0.15 * s
    box(upper, accent, s * 0.226, -0.202, 0.302, 0.058, 0.16, 0.035).rotation.z = -s * 0.53
  }
  const strap = lead && box(upper, shell, -0.044, 0.02, 0.365, 0.124, 0.98, 0.061)
  if (lead) strap.rotation.z = 0.66
  const axe = lead ? guitar(upper) : null
  const arms = [],
    legs = []
  for (const s of [-1, 1]) {
    const arm = group(upper, s * 0.408, 0.191, 0)
    ball(arm, cloth, 0, -0.162, 0, 0.187, 0.326, 0.202)
    const fore = group(arm, 0, -0.44, 0)
    cyl(fore, cloth, 0, -0.168, 0, 0.154, 0.4, 0.125)
    cyl(fore, shell, 0, -0.36, 0, 0.138, 0.119)
    cyl(fore, accent, 0, -0.374, 0, 0.14, 0.032)
    const hand = group(fore, 0, -0.515, 0)
    box(hand, shell, 0, 0, 0, 0.233, 0.245, 0.238, 0.082)
    for (let i = 0; i < 3; i++) box(hand, steel, (i - 1) * 0.067, -0.043, 0.093, 0.058, 0.131, 0.078)
    ball(hand, black, -s * 0.117, 0.035, 0.057, 0.063, 0.098, 0.066)
    arms.push({ s, arm, fore, hand })
    const hip = group(root, s * 0.202, 1.17, 0)
    cyl(hip, shell, 0, -0.218, 0, 0.184, 0.48, 0.149)
    ball(hip, shell, 0, -0.436, 0, 0.151)
    const shin = group(hip, 0, -0.456, 0)
    cyl(shin, shell, 0, -0.213, 0, 0.16, 0.44, 0.114)
    cyl(shin, cloth, 0, -0.283, 0, 0.146, 0.119, 0.131)
    cyl(shin, accent, 0, -0.228, 0, 0.147, 0.033)
    const boot = group(shin, 0, -0.457, 0.028)
    box(boot, cloth, 0, 0, 0.025, 0.318, 0.261, 0.456, 0.09)
    box(boot, white, 0, -0.071, 0.133, 0.356, 0.16, 0.558, 0.074)
    box(boot, black, 0, -0.143, 0.117, 0.375, 0.076, 0.586, 0.031)
    box(boot, accent, 0, -0.132, 0.418, 0.243, 0.027, 0.018)
    legs.push({ s, hip, shin, boot })
  }
  // Place the shoulders, elbows and wrists on a 2-link chain following the guitar.
  const down = new T.Vector3(0, -1, 0)
  function reach({ arm, fore, s }, target) {
    const line = target.clone().sub(arm.position)
    const length = line.length(),
      dir = line.normalize()
    const l1 = 0.44,
      l2 = 0.515,
      d = Math.min(0.953, length)
    const elbow = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
    const out = new T.Vector3(s, -1, -0.38)
    out.addScaledVector(dir, -out.dot(dir)).normalize()
    const u = dir
      .clone()
      .multiplyScalar(elbow)
      .addScaledVector(out, Math.sqrt(Math.max(0, l1 * l1 - elbow * elbow)))
    arm.quaternion.setFromUnitVectors(down, u.clone().normalize())
    fore.quaternion.setFromUnitVectors(
      down,
      dir.multiplyScalar(d).sub(u).normalize().applyQuaternion(arm.quaternion.clone().invert()),
    )
  }
  const palettes = {
    city: [0xf22558, 0x1870df, 0x8228d6, 0xebff50, 0x53ffff, 0xff75cd],
    alps: [0x009d9b, 0xf06241, 0x4981ff, 0xa0fffd, 0xffdb74, 0x87fff6],
    orbit: [0x8531ed, 0x09afb9, 0xed2378, 0x72fff4, 0xffe786, 0xfbb0ff],
    festival: [0xf32538, 0x6520ba, 0xe85216, 0xffd12c, 0xff754f, 0xfff076],
  }
  return (t, power, id, loop) => {
    const phase = t * pi * 2,
      b = sin(phase),
      rock = sin(phase * 0.5 + index * 0.8),
      sway = sin(phase * 0.25)
    const electric = id === 'orbit',
      drums = id === 'festival',
      singing = id === 'alps'
    const fixed = lead && (electric || drums)
    cityHat.visible = id === 'city'
    cloth.color.setHex(palettes[id][index])
    accent.color.setHex(palettes[id][index + 3])
    const blink = Math.min(1, 0.12 + 48 * (1 - cos(0.25 * phase + index * 1.8 - 2.37)))
    for (const eye of eyes) eye.scale.y = blink
    const lift = Math.max(0, cos(phase * 0.5 + index * pi)) ** 3
    const jump =
      !lead && !electric ? (0.24 + 0.24 * power) * lift : !fixed && lead ? 0.08 * power * lift : 0
    const stance = lead ? 0.35 : 0.258 + 0.062 * sway * side
    const bend = 0.292 + 0.138 * b + (drums ? 0.12 : 0)
    const base = 0.185 + 0.913 * cos(bend) * cos(stance)
    const routine = loop ? 1 : Math.floor((t + 128) / 4) % 4
    const hero = power * Math.max(0, sin(0.25 * phase)) ** 2
    const spin = !lead && routine === 3 ? (1 - cos((pi * ((t + 128) % 4)) / 4)) * pi * side : 0
    root.position.y = jump + (electric && !lead ? 0.29 + 0.175 * rock : 0)
    root.rotation.y = (lead ? (fixed ? -0.06 : -0.14) + 0.087 * sway : -side * 0.22 + 0.21 * rock) + spin
    upper.position.y = base + 0.486
    upper.rotation.z = (lead ? (id === 'city' ? 0.038 : 0.083) : 0.19) * rock + (drums ? 0.052 * b : 0)
    upper.rotation.y = (fixed ? 0.047 : 0.121) * sway
    upper.rotation.x = drums ? 0.113 * b : 0
    helmet.rotation.set(0.062 + (drums ? 0.29 : 0.112) * b + power * 0.055, -0.176 * rock, -0.13 * rock)
    if (lead) {
      strap.visible = axe.visible = id === 'city'
      axe.rotation.z = 0.143 + 0.063 * rock + 0.033 * b + 0.057 * hero
    }
    const grips = apparel(id, t, power)
    for (const [j, a] of arms.entries()) {
      const { arm, fore, s } = a
      if (lead && axe.visible) {
        const grip =
          s === 1
            ? new T.Vector3((1.066 + 0.147 * sway) * axe.scale.x, -0.012, 0.21)
            : new T.Vector3(0.076, -0.155 * b, 0.225)
        reach(a, grip.applyQuaternion(axe.quaternion).add(axe.position))
      } else if (grips?.[j]) {
        reach(a, grips[j])
      } else {
        const outside = s === side
        const wave = sin(phase * 0.5 + s * 0.57)
        const pulse = (1 + cos(phase * 0.25)) / 2
        // Four phrases: sweep, overhead punch, cross-body groove, turn.
        const level = lead
          ? 1.64 + 0.81 * rock
          : [
              1.32 + wave * 0.85,
              outside ? 2.16 + 0.52 * wave : 1 + 0.64 * rock,
              1.26 + 0.73 * s * rock,
              1.5 + 0.7 * wave,
            ][routine]
        const wide = electric ? 1.51 + 0.24 * wave : singing ? 0.95 + 1.25 * pulse : level
        arm.rotation.set(-0.42 - 0.28 * (outside ? 0 : 1), 0, s * (wide + 0.25 * hero))
        fore.rotation.set(-0.61, 0, s * (0.73 + 0.39 * b + (outside ? 0 : 0.32)))
        a.hand.rotation.x = 0.22 * b
      }
    }
    for (const { hip, shin, boot, s } of legs) {
      const kick = lead ? 0 : Math.max(0, s * rock) ** 4 * (0.54 + 0.34 * power)
      hip.position.y = base
      hip.rotation.order = 'ZXY'
      hip.rotation.set(-bend - kick, 0, s * stance)
      shin.rotation.x = 2 * bend + 0.36 * kick
      boot.rotation.order = 'XZY'
      boot.rotation.set(-bend + 0.54 * kick, -s * 0.18, -s * stance)
    }
  }
}
// Reuse a draw call across all moving parts sharing a mesh and finish.
// Their transform nodes stay attached for skeletal animation and hand targets.
function batches(root, world) {
  const groups = new Map()
  root.traverse((obj) => {
    if (!obj.isMesh || obj.material.transparent) return
    const key = obj.geometry.id + ':' + obj.material.id
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(obj)
  })
  const pools = []
  for (const parts of groups.values()) {
    if (parts.length < 3) continue
    const { geometry, material } = parts[0]
    const mesh = new T.InstancedMesh(geometry, material, parts.length)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled = false
    world.add(mesh)
    for (const obj of parts) obj.layers.disableAll()
    pools.push({ mesh, parts })
  }
  return () => {
    root.updateMatrixWorld()
    for (const { mesh, parts } of pools) {
      let count = 0
      for (const obj of parts) {
        let at = obj
        while (at && at.visible) at = at.parent
        if (!at) mesh.setMatrixAt(count++, obj.matrixWorld)
      }
      mesh.count = count
      mesh.visible = count > 0
      mesh.instanceMatrix.needsUpdate = true
    }
  }
}
function ensemble() {
  const world = new T.Scene(),
    grouping = group(world)
  world.environment = studio()
  world.environmentIntensity = 0.39
  const movers = [0, 1, 2].map((i) => robot(grouping, i))
  const stage = group(grouping, 0, -0.006, 0)
  const rimGlow = neon(0xe4ff54)
  cyl(stage, surface(0x17142c, 0.15, 0.65), 0, -0.12, 0, 3.03, 0.22)
  for (const [r, m] of [
    [3, rimGlow],
    [2.89, steel],
    [2.61, steel],
    [1.23, rimGlow],
  ])
    ring(stage, m, 0, 0, 0, r, 0.017).rotation.x = pi / 2
  for (let i = 0; i < 50; i++) {
    const a = (pi * i) / 25
    box(
      stage,
      i % 3 ? steel : shine,
      3.026 * sin(a),
      -0.104,
      3.026 * cos(a),
      0.105,
      0.067,
      0.032,
      0,
    ).rotation.y = a
  }
  // Soft contact shadows locate the performers on the moving dais.
  const floor = document.createElement('canvas')
  floor.width = floor.height = 128
  const pen = floor.getContext('2d'),
    fade = pen.createRadialGradient(64, 64, 0, 64, 64, 64)
  fade.addColorStop(0, '#000000ed')
  fade.addColorStop(0.52, '#08042399')
  fade.addColorStop(1, '#08042300')
  pen.fillStyle = fade
  pen.fillRect(0, 0, 128, 128)
  const shade = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(floor),
    transparent: true,
    depthWrite: false,
  })
  for (const s of [-1, 0, 1]) {
    const shadow = add(
      stage,
      new T.Mesh(new T.PlaneGeometry(s ? 1.66 : 2.52, 1.31), shade),
      s * 2.08,
      0.016,
      s ? -0.5 : 0.78,
    )
    shadow.rotation.x = -pi / 2
  }
  add(world, new T.DirectionalLight(0xffdfc4, 2.1), 2, 3, 4)
  add(world, new T.DirectionalLight(0x40ccff, 4), -4, 2, -1)
  const rim = add(world, new T.DirectionalLight(0xff428a, 5), 4, 2, -1)
  add(world, new T.HemisphereLight(0xffeeff, 0xa456ff, 1.02))
  const sync = batches(grouping, world)
  const camera = new T.PerspectiveCamera(33, 1, 0.1, 65)
  camera.position.set(0, 2.82, 8.98)
  camera.lookAt(0, 1.15, 0)
  return {
    world,
    camera,
    animate(t, power, id = showTime.venue, loop = false) {
      movers.forEach((move) => move(t, power, id, loop))
      rimGlow.color.setHex({ city: 0xe5ff40, alps: 0x83ffed, orbit: 0xf251ff, festival: 0xff7c21 }[id])
      rim.color.setHex({ city: 0xff428a, alps: 0x28ebff, orbit: 0x8c65ff, festival: 0xff7c1c }[id])
      rim.intensity = 4 + 3 * power
      const beat = pi * t * 0.5
      const arc = loop ? sin(beat) : sin(t * 0.38)
      const focus = loop ? 0 : (0.5 + 0.5 * cos(t * 0.27)) * power
      camera.position.set(
        arc * (0.43 + 0.58 * power),
        2.62 + 0.13 * cos(beat * 0.5 * (loop ? 2 : 1)) - 0.47 * focus,
        9.71 - 0.38 * focus,
      )
      camera.lookAt(0, 1.28 + 0.07 * focus, 0)
      grouping.rotation.y = 0.123 * arc
      sync()
    },
  }
}
import { showTime } from './venues.js'
export function band() {
  const mount = document.createElement('div')
  mount.id = 'concert'
  mount.innerHTML =
    '<div class="halo"><b></b><i></i></div><div class="rig"><i></i><i></i><i></i><i></i></div><div class="performers"></div>'
  document.querySelector('#ui').before(mount)
  const stage = mount.querySelector('.performers')
  let last = -100,
    view,
    renderer,
    still = false
  const motion = matchMedia('(prefers-reduced-motion: reduce)').matches
  function size() {
    const w = stage.clientWidth,
      h = stage.clientHeight
    if (!w || !h || !renderer) return
    renderer.setPixelRatio(Math.min(1.6, devicePixelRatio, 1300 / w))
    renderer.setSize(w, h)
    view.camera.aspect = w / h
    view.camera.updateProjectionMatrix()
  }
  let frames = [],
    previousVenue,
    shown
  function loadFrames(id) {
    for (const pic of frames) if (pic !== shown) pic.remove()
    frames = Array.from({ length: 24 }, (_, i) => {
      const pic = new Image()
      pic.src = '/art/' + id + i + '.webp'
      pic.hidden = true
      pic
        .decode()
        .then(() => {
          pic.ready = true
        })
        .catch(() => {})
      stage.append(pic)
      return pic
    })
  }
  function start() {
    try {
      if (document.querySelector('#hero.still')) throw Error()
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true })
      stage.append(renderer.domElement)
      view = ensemble()
      new ResizeObserver(size).observe(stage)
      size()
    } catch {
      still = true
      stage.classList.add('sprite')
      renderer?.domElement.remove()
      renderer?.dispose()
      renderer = null
    }
  }
  function show(now) {
    requestAnimationFrame(show)
    const playing = document.body.classList.contains('playing')
    if (
      !document.body.matches('.songs,.playing,.result') ||
      document.querySelector('dialog[open]') ||
      now - last < (playing ? 40 : 32)
    )
      return
    if (!view && !still) start()
    const t = motion ? 0 : playing ? (showTime.t * showTime.bpm) / 60 : now * 0.002
    const energy = playing && !motion ? showTime.energy : 0
    const reaction =
      playing && !motion ? 0.05 * showTime.bass + 0.07 * energy + 0.09 * showTime.flash : 0
    mount.style.setProperty('--reaction', reaction.toFixed(3))
    const id = showTime.venue
    if (previousVenue !== id) {
      if (still) loadFrames(id)
      if (!motion && previousVenue && document.body.classList.contains('songs')) {
        stage.getAnimations().forEach((a) => a.cancel())
        stage.animate(
          [
            { transform: 'translateY(4%) scale(.91)', opacity: 0.32 },
            { transform: 'translateY(-1%) scale(1.025)', opacity: 1, offset: 0.71 },
            { transform: 'none' },
          ],
          { duration: 480, easing: 'ease-out' },
        )
      }
      previousVenue = id
    }
    if (still) {
      const index = ((Math.floor(t * 6) % frames.length) + frames.length) % frames.length
      const next = frames[index]
      if (next !== shown && next.ready) {
        if (shown) {
          shown.hidden = true
          if (!frames.includes(shown)) shown.remove()
        }
        next.hidden = false
        shown = next
      }
    } else {
      view.animate(t, energy)
      renderer.render(view.world, view.camera)
    }
    last = now
  }
  requestAnimationFrame(show)
}
export function renderBand() {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
  const view = ensemble()
  renderer.setSize(896, 640)
  view.camera.aspect = 1.4
  view.camera.updateProjectionMatrix()
  return (i, id, frames) => {
    view.animate((i * 4) / frames, 0.32, id, true)
    renderer.render(view.world, view.camera)
    return renderer.domElement.toDataURL('image/webp', 0.93)
  }
}
