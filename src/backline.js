import * as T from 'three'
const pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos
const v = (x, y, z) => new T.Vector3(x, y, z)

// The controls stay on the stage. Hands are solved against their positions after the torso moves.
export function backline(tools, root, upper, hats, accent, cloth, index) {
  const { group, ball, cyl, box, ring, neon, surface, steel, white, black, shell, shine, add } = tools
  const lead = index === 0
  const sets = {}
  for (const id of ['city', 'alps', 'orbit', 'festival']) {
    sets[id] = { head: group(hats), body: group(upper), base: group(root) }
  }
  const { head: alpine, body: winter } = sets.alps
  // Knitted hat, double cuff, pompom and a wind-blown scarf.
  ball(alpine, cloth, 0, 0.457, -0.01, 0.636, 0.491, 0.555)
  cyl(alpine, white, 0, 0.458, 0, 0.676, 0.173, 0.7)
  cyl(alpine, accent, 0, 0.507, 0, 0.68, 0.032)
  ball(alpine, white, 0.16, 0.974, -0.08, 0.181)
  for (let i = 0; i < 14; i++) {
    const a = (pi * i) / 7
    box(alpine, white, 0.564 * sin(a), 0.652, 0.473 * cos(a), 0.035, 0.152, 0.036).rotation.z =
      -0.42 * sin(a)
  }
  const scarf = surface(index === 1 ? 0xff4081 : 0xff9742, 0.12, 0.58)
  ring(winter, scarf, 0, 0.412, 0, 0.413, 0.136).rotation.x = pi / 2
  const ends = group(winter, -0.405, 0.42, -0.238)
  for (let i = 0; i < 2; i++) {
    const flap = group(ends, 0, -0.17 * i, -0.12 * i)
    flap.rotation.z = 0.38 * i
    box(flap, scarf, -0.35, 0, 0, 0.82, 0.16, 0.082)
    box(flap, white, -0.655, 0, 0, 0.066, 0.165, 0.085)
  }
  // Space helmets with layered fins, a radio aerial and illuminated jet packs.
  const { head: space, body: pack } = sets.orbit
  const metal = surface(0xb7e6ff, 0.83, 0.18)
  for (const s of [-1, 1]) {
    const fin = group(space, s * 0.403, 0.43, -0.095)
    fin.rotation.z = -s * 0.26
    for (let j = 0; j < 3; j++) {
      const wing = box(
        fin,
        j === 1 ? accent : white,
        0,
        0.118 - 0.03 * j,
        0.18 - 0.136 * j,
        0.135,
        0.52 - 0.09 * j,
        0.135,
        0.05,
      )
      wing.rotation.x = -0.3
    }
    cyl(pack, metal, s * 0.34, 0.02, -0.44, 0.16, 0.846)
    cyl(pack, accent, s * 0.34, -0.423, -0.44, 0.126, 0.112)
  }
  const radar = group(space, 0, 0.59, 0)
  ring(radar, accent, 0, 0.22, 0, 0.41, 0.026).rotation.x = pi / 2
  ball(radar, shine, 0.41, 0.22, 0, 0.056)
  // Punk silhouettes and studded jackets.
  const { head: punk, body: jacket } = sets.festival
  const gold = surface(0xffad27, 0.55, 0.26)
  for (let j = -3; j <= 3; j++) {
    const fin = group(punk, 0.137 * j, 0.39 - 0.012 * j * j, -0.08)
    fin.rotation.z = -0.2 * j
    box(
      fin,
      Math.abs(j) % 2 ? gold : cloth,
      0,
      0.236,
      0,
      0.126,
      0.7 - 0.072 * Math.abs(j),
      0.346,
      0.04,
    ).rotation.x = -0.35
  }
  for (const s of [-1, 1]) {
    const lapel = group(jacket, s * 0.227, 0.092, 0.323)
    lapel.rotation.z = -s * 0.44
    box(lapel, shell, 0, 0, 0, 0.166, 0.636, 0.056)
    for (let i = 0; i < 4; i++) ball(lapel, gold, 0, -0.18 + i * 0.115, 0.043, 0.037)
  }
  const deck = sets.orbit.base,
    kit = sets.festival.base
  const pads = [],
    discs = [],
    sticks = [],
    plates = []
  let mic
  if (lead) {
    mic = group(winter)
    cyl(mic, black, 0, 0, 0, 0.069, 0.57, 0.046)
    cyl(mic, accent, 0, -0.242, 0, 0.055, 0.034)
    cyl(mic, gold, 0, 0.217, 0, 0.088, 0.084)
    ball(mic, steel, 0, 0.354, 0, 0.166, 0.189, 0.166)
    for (let i = -1; i <= 1; i++) cyl(mic, i ? black : accent, 0, 0.354 + 0.032 * i, 0, 0.17, 0.018)
    const booth = group(deck, 0, 1.08, 0.785)
    booth.rotation.x = 0.175
    box(booth, shell, 0, 0, 0, 2.4, 0.34, 0.872, 0.104)
    box(booth, accent, 0, -0.091, 0.436, 2.27, 0.018, 0.02)
    box(booth, black, 0, 0.036, 0.43, 2.245, 0.19, 0.035)
    for (let j = 0; j < 31; j++)
      pads.push(
        box(
          booth,
          neon(new T.Color().setHSL(0.49 + (0.43 * j) / 31, 1, 0.65)),
          (j - 15) * 0.069,
          0.026,
          0.455,
          0.047,
          0.142,
          0.012,
          0,
        ),
      )
    for (const s of [-1, 1]) {
      const disc = group(booth, s * 0.707, 0.18, 0)
      discs.push(disc)
      cyl(disc, black, 0, 0, 0, 0.344, 0.06)
      ring(disc, s > 0 ? accent : shine, 0, 0.032, 0, 0.308, 0.011).rotation.x = pi / 2
      cyl(disc, s > 0 ? accent : cloth, 0, 0.036, 0, 0.119, 0.021)
      box(disc, shine, 0.206, 0.042, 0, 0.132, 0.007, 0.024, 0)
      for (let j = 0; j < 4; j++)
        box(
          booth,
          j % 2 ? accent : white,
          s * (j * 0.09 + 0.06),
          0.19,
          0.175,
          0.057,
          0.032,
          0.066,
          0.006,
        )
      for (let j = 0; j < 3; j++) cyl(booth, steel, s * (j * 0.119 + 0.06), 0.206, -0.103, 0.043, 0.103)
      const leg = group(deck, s * 0.788, 0.49, 0.8)
      leg.rotation.z = -s * 0.175
      cyl(leg, metal, 0, 0, 0, 0.087, 1)
      cyl(leg, accent, 0, -0.427, 0, 0.12, 0.088)
    }
    const red = surface(0xc71937, 0.4, 0.24)
    const bass = group(kit, 0, 0.554, 0.998)
    bass.rotation.x = pi / 2
    cyl(bass, red, 0, 0, 0, 0.526, 0.654)
    cyl(bass, black, 0, 0.335, 0, 0.511, 0.022)
    ring(bass, gold, 0, 0.35, 0, 0.516, 0.034).rotation.x = pi / 2
    ring(bass, accent, 0, 0.352, 0, 0.414, 0.012).rotation.x = pi / 2
    const bolt = new T.Shape()
    for (const [x, y] of [
      [0.17, 0.348],
      [-0.18, -0.045],
      [0, -0.045],
      [-0.15, -0.35],
      [0.208, 0.055],
      [0.036, 0.055],
    ])
      bolt.lineTo(x, y)
    const mark = add(bass, new T.Mesh(new T.ShapeGeometry(bolt), accent), 0, 0.365, 0)
    mark.rotation.x = -pi / 2
    for (const s of [-1, 1]) {
      const tom = group(kit, s * 0.475, 1.004, 0.923)
      tom.rotation.z = -s * 0.17
      tom.rotation.x = 0.11
      cyl(tom, red, 0, 0, 0, 0.335, 0.402)
      cyl(tom, white, 0, 0.207, 0, 0.328, 0.016)
      for (const dir of [-1, 1]) cyl(tom, steel, 0, 0.19 * dir, 0, 0.358, 0.048)
      for (let i = -1; i < 2; i++)
        box(tom, steel, 0.258 * i, 0, i === 0 ? 0.34 : 0.22, 0.033, 0.382, 0.031, 0.009)
      const stand = group(kit, s * 1.03, 0, 0.516)
      cyl(stand, steel, 0, 0.77, 0, 0.032, 1.54)
      cyl(stand, black, 0, 0.08, 0, 0.155, 0.095)
      const plate = group(stand, 0, 1.538, 0)
      plates.push(plate)
      cyl(plate, gold, 0, 0, 0, 0.145, 0.085, 0.38)
      cyl(plate, black, 0, 0.066, 0, 0.041, 0.134)
      const stick = group(kit)
      box(stick, white, 0, 0.211, 0, 0.041, 0.717, 0.041)
      ball(stick, accent, 0, 0.573, 0, 0.041)
      sticks.push(stick)
    }
  }
  let last
  return (id, t, energy) => {
    if (id !== last) {
      for (const [name, set] of Object.entries(sets))
        for (const obj of Object.values(set)) obj.visible = id === name
      last = id
    }
    const phase = 2 * pi * t
    ends.rotation.set(0.24 * sin(phase), -0.17, 0.13 + 0.24 * sin(phase * 0.5))
    radar.rotation.y = phase * 0.5
    if (!lead || id === 'city') return
    if (id === 'alps') {
      mic.position.set(-0.34 + 0.084 * sin(phase * 0.25), 0.22 + 0.029 * cos(phase), 0.832)
      mic.rotation.z = -0.53 + 0.145 * cos(phase * 0.5)
      return [mic.position, null]
    }
    const inverse = upper.quaternion.clone().invert()
    const local = (point) => point.sub(upper.position).applyQuaternion(inverse)
    if (id === 'orbit') {
      pads.forEach((pad, i) => (pad.scale.y = 0.25 + 0.7 * sin(phase * 0.5 + i * 0.62) ** 2))
      discs[0].rotation.y = sin(phase) * 1.4
      discs[1].rotation.y = -phase
      return [
        local(v(-0.66 + 0.115 * cos(phase), 1.498, 0.692 + 0.059 * sin(phase))),
        sin(phase * 0.25) > 0.73
          ? null
          : local(v(0.32 + 0.226 * sin(phase * 0.5), 1.49 + 0.058 * cos(phase), 0.64)),
      ]
    }
    return [-1, 1].map((s, i) => {
      const hit = phase * 0.5 + i * pi
      const lift = (1 - cos(hit)) * 0.5
      const crash = Math.max(0, cos((hit - (i ? 2 : 0) * pi) * 0.5)) ** 4
      const pos = v(
        s * (0.446 + 0.174 * crash),
        1.546 + lift * (0.41 + energy * 0.14) + 0.144 * crash,
        0.538,
      )
      const tip = v(
        s * (0.485 + 0.55 * crash),
        1.23 + 0.355 * crash + lift * 0.99,
        0.956 - 0.314 * crash,
      )
      sticks[i].position.copy(pos)
      sticks[i].quaternion.setFromUnitVectors(v(0, 1, 0), tip.sub(pos).normalize())
      plates[i].rotation.z = -s * (0.14 + 0.15 * sin(hit * 4) * crash)
      return local(pos)
    })
  }
}
