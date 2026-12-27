// The Mac initiates a data-only peer connection with LAN candidates.
// The original WebSocket remains available when the network isolates clients.
function peer(signal) {
  if (!window.RTCPeerConnection) return null
  const pc = new RTCPeerConnection({ iceServers: [] })
  pc.onicecandidate = ({ candidate }) => {
    if (candidate) signal({ candidate })
  }
  return pc
}
async function receive(pc, s, send) {
  if (!pc) return
  try {
    if (s.candidate) await pc.addIceCandidate(s.candidate)
    else if (s.description) {
      await pc.setRemoteDescription(s.description)
      if (s.description.type === 'offer') {
        await pc.setLocalDescription(await pc.createAnswer())
        send({ description: pc.localDescription })
      }
    }
  } catch {
    /* Socket fallback stays connected. */
  }
}
const transmit = (sock, msg) => {
  if (sock?.readyState === 1 && sock.bufferedAmount < 64000) sock.send(JSON.stringify(msg))
}
export function phoneConnection(key, events) {
  let pc,
    channel,
    fallback = false,
    online = false,
    lastHost = -Infinity
  const recent = []
  const socket = new WebSocket(
    (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/pair/' + key,
  )
  const send = (msg) => transmit(socket, msg)
  const signal = (s) => send({ signal: s })
  const direct = () => !fallback && channel?.readyState === 'open'
  const push = (msg) => {
    if (msg.sample) {
      if (!online || performance.now() - lastHost > 2000) return
      recent.push(msg)
      if (recent.length > 95) recent.shift()
    }
    if (direct() && channel.bufferedAmount < 2048) {
      try {
        channel.send(JSON.stringify(msg))
        return
      } catch {}
    }
    send(msg)
  }
  function incoming(m) {
    if (m.hostOnline != null) {
      online = m.hostOnline
      if (!online) {
        lastHost = -Infinity
        recent.length = 0
        pc?.close()
        channel = null
      }
    }
    if (m.relay && !fallback) {
      fallback = true
      for (const sample of recent) send(sample)
    }
    if (m.ping != null) {
      lastHost = performance.now()
      push({ pong: [m.ping, lastHost] })
    }
    if (m.signal) {
      if (m.signal.description) {
        pc?.close()
        fallback = false
        channel = null
        pc = peer(signal)
        if (pc)
          pc.ondatachannel = (e) => {
            channel = e.channel
            channel.onmessage = (ev) => incoming(JSON.parse(ev.data))
          }
      }
      receive(pc, m.signal, signal)
    }
    events(m)
  }
  socket.onmessage = (e) => incoming(JSON.parse(e.data))
  socket.onclose = () => {
    pc?.close()
    events({ closed: true })
  }
  return {
    send,
    push,
    leave() {
      pc?.close()
      recent.length = 0
      fallback = false
      channel = null
      lastHost = -Infinity
      send({ leave: true })
    },
    direct,
  }
}
export function hostConnection(onChange) {
  let socket
  const slots = [null, null]
  function clear(i) {
    const old = slots[i]
    if (old) {
      clearInterval(old.timer)
      old.pc?.close()
      slots[i] = null
    }
  }
  function join(i) {
    const send = (msg) => transmit(socket, { slot: i, ...msg })
    const signal = (s) => send({ signal: s })
    const pc = peer(signal)
    const slot = (slots[i] = { pc, signal, queue: [], times: [], offset: null, latest: null })
    if (pc) {
      const ch = (slot.ch = pc.createDataChannel('pitch', { ordered: false, maxRetransmits: 0 }))
      ch.onopen = () => {
        slot.lastRTC = performance.now()
      }
      ch.onmessage = (e) => {
        slot.lastRTC = performance.now()
        if (slots[i] === slot) incoming(i, JSON.parse(e.data))
      }
      pc.createOffer()
        .then((o) => pc.setLocalDescription(o))
        .then(() => signal({ description: pc.localDescription }))
        .catch(() => {})
    }
    function ping() {
      const msg = { ping: performance.now() }
      if (slot.ch?.readyState === 'open' && !slot.relay) {
        if (msg.ping - slot.lastRTC < 700) {
          try {
            slot.ch.send(JSON.stringify(msg))
            return
          } catch {}
        }
        slot.relay = true
        slot.times.length = 0
        msg.relay = true
      }
      send(msg)
    }
    ping()
    slot.timer = setInterval(ping, 250)
  }
  function incoming(i, m) {
    const s = slots[i]
    if (!s) return
    if (m.changed) {
      delete s.measured
      delete s.floor
      s.latest = null
      s.queue.length = 0
      onChange(s)
    }
    if (m.signal) receive(s.pc, m.signal, s.signal)
    const now = performance.now()
    if (Array.isArray(m.pong) && m.pong.every(Number.isFinite) && m.pong.length === 2) {
      const [sent, remote] = m.pong,
        rtt = now - sent
      if (rtt < 0 || rtt > 2000) return
      s.times.push({ rtt, offset: (now + sent) / 2 - remote })
      if (s.times.length > 12) s.times.shift()
      const best = s.times.reduce((a, b) => (a.rtt < b.rtt ? a : b))
      s.rtt = Math.round(rtt)
      s.offset = best.offset
    }
    if (Array.isArray(m.sample)) {
      const [time, n, db] = m.sample
      if (!Number.isFinite(time) || !Number.isFinite(db) || !(n === null || Number.isFinite(n))) return
      const t = s.offset === null ? now - 22 : Math.min(now, time + s.offset)
      if (now - t > 5000) return
      const v = { time: t, m: n, db }
      s.queue.push(v)
      if (!s.latest || s.latest.time < t) s.latest = v
      if (s.queue.length > 580) s.queue.shift()
    }
  }
  function open() {
    socket = new WebSocket('ws://' + location.host + '/control')
    socket.onclose = (e) => {
      const occupied = slots.some(Boolean)
      clear(0)
      clear(1)
      if (occupied) onChange()
      if (e.code !== 4001) setTimeout(open, 1800)
      else document.dispatchEvent(new Event('superseded'))
    }
    socket.onmessage = (e) => {
      const m = JSON.parse(e.data)
      if (m.state) {
        const changed = m.state.some((v, i) => v !== !!slots[i])
        m.state.forEach((v, i) => {
          if (!v) clear(i)
          else if (!slots[i]) join(i)
        })
        if (changed) onChange()
      } else incoming(m.slot, m)
    }
  }
  open()
  return slots
}
