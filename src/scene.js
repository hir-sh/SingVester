import * as T from 'three'
const pi = Math.PI,
  tau = 2 * pi
const mat = (color, metalness = 0.7, roughness = 0.28, emissive = 0) =>
  new T.MeshStandardMaterial({ color, metalness, roughness, emissive })
function mesh(parent, geo, material, y = 0) {
  const m = new T.Mesh(geo, material)
  parent.add(m)
  m.position.y = y
  return m
}

// Continuous lathed shell, with a separate over/under wire weave on the grille.
function microphone() {
  const g = new T.Group()
  const nickel = mat(0xcfd2ed, 0.94, 0.23),
    black = mat(0x121224, 0.73, 0.34),
    carbon = mat(0x181929, 0.57, 0.45)
  const trim = mat(0x555568, 0.9, 0.27),
    light = mat(0xfaff42, 0.22, 0.21, 0xcacb06)
  const ring = (y, r, h, m, r2 = r) => mesh(g, new T.CylinderGeometry(r, r2, h, 96), m, y)
  const bead = (y, r, h, m) => {
    const a = mesh(g, new T.TorusGeometry(r, h, 10, 96), m, y)
    a.rotation.x = pi / 2
  }
  const lathe = (points, m) =>
    mesh(
      g,
      new T.LatheGeometry(
        points.map(([y, r]) => new T.Vector2(r, y)),
        96,
      ),
      m,
    )
  lathe(
    [
      [-3.3, 0],
      [-3.3, 0.282],
      [-3.27, 0.33],
      [-3.18, 0.34],
      [-2.8, 0.35],
      [0.88, 0.532],
      [0.99, 0.53],
      [1.14, 0.466],
      [1.15, 0],
    ],
    black,
  )
  ring(-3.17, 0.348, 0.12, trim, 0.341)
  bead(-3.24, 0.322, 0.017, nickel)
  ring(-3.04, 0.351, 0.07, light)
  ring(-2.87, 0.36, 0.25, carbon, 0.353)
  bead(-2.75, 0.355, 0.009, trim)
  for (let i = 0; i < 4; i++) bead(0.86 - i * 0.044, 0.524 - i * 0.002, 0.012, trim)
  ring(0.59, 0.53, 0.096, light)
  bead(0.535, 0.519, 0.012, nickel)
  ring(1.05, 0.555, 0.18, carbon, 0.537)
  bead(1.14, 0.547, 0.022, nickel)
  ring(1.21, 0.68, 0.14, trim, 0.542)
  bead(1.27, 0.665, 0.022, nickel)
  const y = 2.06,
    r = 1.055
  mesh(g, new T.SphereGeometry(r - 0.035, 80, 56), mat(0x010106, 0.8, 0.82), y)
  const paths = 84,
    steps = 192,
    sides = 5
  const positions = [],
    indices = []
  // A pair of diagonal families in spherical coordinates.
  for (const sign of [-1, 1])
    for (let i = 0; i < paths; i++) {
      const pts = []
      for (let j = 0; j <= steps; j++) {
        const a = -0.89 + (2.42 * j) / steps
        const t = (tau * i) / paths + sign * a
        const R = r + sign * 0.012 * Math.cos(a * paths)
        pts.push(
          new T.Vector3(R * Math.cos(a) * Math.sin(t), R * Math.sin(a), R * Math.cos(a) * Math.cos(t)),
        )
      }
      pts.forEach((v, j) => {
        const n = v.clone().normalize(),
          u = pts[Math.min(steps, j + 1)]
            .clone()
            .sub(pts[Math.max(0, j - 1)])
            .cross(n)
            .normalize()
        for (let k = 0; k < sides; k++) {
          const a = (tau * k) / sides,
            p = v
              .clone()
              .addScaledVector(n, 0.014 * Math.cos(a))
              .addScaledVector(u, 0.014 * Math.sin(a))
          const b = positions.length / 3,
            c = b + (k === sides - 1 ? 1 - sides : 1)
          positions.push(...p.toArray())
          if (j < steps) indices.push(b, b + sides, c, c, b + sides, c + sides)
        }
      })
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const wire = mat(0x666888, 0.76, 0.27)
  wire.side = T.DoubleSide
  mesh(g, geo, wire, y)
  ring(y, 1.103, 0.151, trim)
  bead(y + 0.074, 1.095, 0.019, nickel)
  bead(y - 0.074, 1.095, 0.019, nickel)
  ring(y, 1.105, 0.075, black)
  bead(3.11, 0.043, 0.018, trim)
  const panel = new T.Group()
  g.add(panel)
  panel.rotation.x = 0.05
  panel.position.set(0, -0.21, 0.473)
  const button = (radius, h, m, z, py = 0) => {
    const a = mesh(panel, new T.CylinderGeometry(radius, radius, h, 40), m, py)
    a.rotation.x = pi / 2
    a.position.z = z
  }
  button(0.164, 0.025, trim, 0.002)
  button(0.149, 0.026, black, 0.012)
  const power = mesh(panel, new T.TorusGeometry(0.074, 0.009, 6, 40, pi * 1.64), light)
  power.rotation.z = pi * 0.68
  power.position.z = 0.029
  mesh(panel, new T.BoxGeometry(0.017, 0.088, 0.01), light, 0.067).position.z = 0.029
  const logo = new T.Group()
  g.add(logo)
  logo.position.set(0, -1.69, 0.404)
  logo.rotation.x = 0.05
  ;[0.1, 0.19, 0.32, 0.49, 0.28, 0.16, 0.09].forEach((h, i) => {
    const b = mesh(logo, new T.BoxGeometry(0.032, h, 0.014), nickel)
    b.position.set(0.055 * (i - 3), 0, -0.004 * (i - 3) ** 2)
    b.rotation.z = -0.2
  })
  return g
}
export function studio() {
  // Softboxes reflected by the mic finish, in linear radiance.
  const w = 512,
    h = 256,
    data = new Float32Array(w * h * 4)
  const panels = [
    [-2.4, 0.15, 0.23, 1.1, 5, 1, 16],
    [-1.6, 0.65, 0.21, 0.6, 9, 7, 10],
    [-0.8, -0.25, 0.06, 0.82, 7, 4, 10],
    [0.19, 0.25, 0.32, 0.91, 4, 1, 9],
    [1.0, 0.48, 0.16, 0.78, 5, 4, 6],
    [1.57, -0.1, 0.035, 0.68, 0.9, 0.8, 1.3],
    [2.4, -0.23, 0.14, 1.06, 3, 0.6, 14],
    [2.98, 0.17, 0.22, 1.2, 12, 1, 5],
    [0, 1.38, 4, 0.21, 3, 3, 4],
    [0, -1.34, 4, 0.22, 2, 0.2, 6],
  ]
  for (let i = 0; i < w * h; i++) {
    const x = ((i % w) / w - 0.5) * tau,
      y = (Math.floor(i / w) / h - 0.5) * pi
    for (const [a, b, s, t, ...colors] of panels) {
      const f = Math.exp(-(((x - a) / s) ** 4 + ((y - b) / t) ** 4))
      for (let k = 0; k < 3; k++) data[i * 4 + k] += f * colors[k]
    }
    data[i * 4 + 3] = 1
  }
  const map = new T.DataTexture(data, w, h, T.RGBAFormat, T.FloatType)
  map.mapping = T.EquirectangularReflectionMapping
  map.needsUpdate = true
  return map
}
export function scene() {
  const root = document.querySelector('#hero')
  let renderer
  const gl = document.createElement('canvas').getContext('webgl2')
  const info = gl?.getExtension('WEBGL_debug_renderer_info')
  if (
    !window.force3d &&
    (!gl || (info && /swiftshader|llvmpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))))
  ) {
    root.classList.add('still')
    return (i) => (root.style.backgroundImage = 'url(/art/mic' + i + '.png)')
  }
  try {
    renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
  } catch {
    return (i) => (root.style.backgroundImage = 'url(/art/mic' + i + '.png)')
  }
  root.appendChild(renderer.domElement)
  const camera = new T.PerspectiveCamera(32, 1, 0.1, 80)
  camera.position.z = 12.8
  const world = new T.Scene()
  world.environment = studio()
  function spot(color, x, y, z, intensity) {
    const l = new T.DirectionalLight(color, intensity)
    l.position.set(x, y, z)
    world.add(l)
    return l
  }
  spot(0xff70bc, 4, -1, -3, 9)
  spot(0x9256ff, -3, 2, -2, 8)
  spot(0xffffff, -0.7, 3, 2, 2.1)
  spot(0x935cff, 1, -1, 1, 0.46)
  const mic = microphone(),
    other = mic.clone()
  world.add(mic, other)
  let mode = 0,
    change = 0,
    dx = 0,
    dy = 0,
    frame = -100
  function resize() {
    const w = root.clientWidth,
      h = root.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(2, devicePixelRatio))
    renderer.setSize(w, h)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  new ResizeObserver(resize).observe(root)
  resize()
  addEventListener('pointermove', (ev) => {
    dx = ev.clientX / innerWidth - 0.5
    dy = ev.clientY / innerHeight - 0.5
  })
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  function render(now) {
    requestAnimationFrame(render)
    if (
      !document.body.classList.contains('menu') ||
      document.querySelector('dialog[open]') ||
      now - frame < 30
    )
      return
    frame = now
    const t = reduce ? 0 : now / 1000,
      bump = reduce ? 0 : Math.max(0, 1 - (now - change) / 450) ** 3
    other.visible = mode > 0
    for (const [i, obj] of [mic, other].entries()) {
      const s = i ? -1 : 1,
        size = [1.04, 0.89, 0.86][mode]
      obj.scale.setScalar(size * (1 - bump * 0.14))
      obj.rotation.order = 'ZXY'
      obj.rotation.z = [-0.67, -s * 0.74, -s * 0.29][mode] + 0.026 * Math.sin(t * 0.73) + bump * 0.33 * s
      obj.rotation.x = 0.31 + 0.043 * Math.sin(t * 0.8) + dy * 0.09
      obj.rotation.y = -0.12 + Math.sin(t * 0.45) * 0.15 + dx * 0.42 + bump
      obj.position.set(
        s * [0, 0.36, 1.01][mode],
        -0.09 + 0.08 * Math.sin(t * 1.4 + i) + [0, 0.25, 0.12][mode] - (mode === 2 ? i * 0.42 : 0),
        i ? -1.35 : 0,
      )
    }
    renderer.render(world, camera)
  }
  requestAnimationFrame(render)
  return (i) => {
    if (i !== mode) {
      mode = i
      change = performance.now()
    }
  }
}
