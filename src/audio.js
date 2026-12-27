import { PitchDetector } from 'pitchy'
export const devices = async () =>
  (await navigator.mediaDevices.enumerateDevices()).filter(
    (d) => d.kind === 'audioinput' && !['default', 'communications'].includes(d.deviceId),
  )
export let ctx
export function unlock() {
  ctx ??= new AudioContext({ latencyHint: 'interactive' })
  if (ctx.state !== 'running') ctx.resume()
  return ctx
}
export function pitchReader(size = 2048) {
  const detect = PitchDetector.forFloat32Array(size)
  return (data, rate, gate = -48) => {
    let sum = 0
    for (const v of data) sum += v * v
    const db = 10 * Math.log10(sum / data.length + 1e-10)
    if (db < gate) return { db, m: null }
    const [hz, clarity] = detect.findPitch(data, rate)
    return { db, m: hz >= 65 && hz < 1150 && clarity > 0.77 ? 69 + 12 * Math.log2(hz / 440) : null }
  }
}
export async function capture(id, stereo = false) {
  const ac = unlock()
  if (!navigator.mediaDevices) throw Error('Mikrofone brauchen HTTPS oder localhost.')
  const stream = await navigator.mediaDevices.getUserMedia({
    video: false,
    audio: {
      ...(id ? { deviceId: { exact: id } } : {}),
      channelCount: stereo ? { exact: 2 } : { ideal: 1 },
      noiseSuppression: false,
      autoGainControl: false,
      echoCancellation: false,
    },
  })
  const track = stream.getAudioTracks()[0]
  let source, splitter
  const channels = []
  function close() {
    stream.getTracks().forEach((t) => t.stop())
    source?.disconnect()
    splitter?.disconnect()
    for (const c of channels) {
      c.node.port.postMessage(null)
      c.node.disconnect()
      c.worker.terminate()
    }
  }
  try {
    if (stereo && track.getSettings().channelCount === 1)
      throw Error('Der Eingang liefert nur einen Kanal.')
    source = ac.createMediaStreamSource(stream)
    splitter = ac.createChannelSplitter(2)
    if (stereo) source.connect(splitter)
    if (!ac.audioWorklet) throw Error('Für die genaue Zeitmessung ist ein aktueller Browser nötig.')
    loaded ??= ac.audioWorklet.addModule('/tap.js').catch((e) => {
      loaded = null
      throw e
    })
    await loaded
    for (let i = 0; i < (stereo ? 2 : 1); i++) {
      const worker = new Worker('/detector.js')
      const node = new AudioWorkletNode(ac, 'frame-tap', {
        channelCount: 1,
        channelCountMode: 'explicit',
        outputChannelCount: [1],
      })
      const { port1, port2 } = new MessageChannel()
      const channel = { node, worker, queue: [], latest: null }
      channels.push(channel)
      worker.onmessage = ({ data: v }) => {
        if (track.muted || track.readyState !== 'live' || ac.state !== 'running') return
        v.time = performance.now() + (v.audioTime - ac.currentTime) * 1000
        channel.latest = v
        if (channel.listener) channel.listener(v)
        else {
          channel.queue.push(v)
          if (channel.queue.length > 580) channel.queue.shift()
        }
      }
      worker.postMessage(port1, [port1])
      node.port.postMessage(port2, [port2])
      if (stereo) splitter.connect(node, i)
      else source.connect(node)
      node.connect(ac.destination) // FrameTap's output is silent, no monitoring.
    }
    return {
      channels,
      track,
      id: track.getSettings().deviceId,
      groupId: track.getSettings().groupId,
      label: track.label,
      close,
    }
  } catch (e) {
    close()
    throw e
  }
}
let loaded
export function audioError(e) {
  if (e.name === 'NotAllowedError')
    return 'Bitte den Mikrofonzugriff im Browser und in den Systemeinstellungen erlauben.'
  if (e.name === 'OverconstrainedError')
    return 'Gerät oder Stereosignal nicht verfügbar. Anderen Eingang auswählen.'
  if (e.name === 'NotFoundError') return 'Kein Mikrofon gefunden.'
  return e.message || 'Das Mikrofon konnte nicht gestartet werden.'
}
