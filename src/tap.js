// The audio thread only copies short blocks. Analysis lives in a dedicated worker.
class FrameTap extends AudioWorkletProcessor {
  constructor() {
    super()
    this.hop = sampleRate > 52000 ? 1024 : 512
    this.buffer = new Float32Array(this.hop)
    this.offset = 0
    this.port.onmessage = (e) => {
      if (!e.data) this.closed = true
      this.pipe = e.data
    }
  }
  process(inputs) {
    if (this.closed) return false
    const src = inputs[0]?.[0]
    if (!this.pipe || !src) return true
    let pos = 0
    while (pos < src.length) {
      const size = Math.min(src.length - pos, this.hop - this.offset)
      this.buffer.set(src.subarray(pos, pos + size), this.offset)
      pos += size
      this.offset += size
      if (this.offset === this.hop) {
        this.pipe.postMessage({ data: this.buffer, end: currentFrame + pos, rate: sampleRate }, [
          this.buffer.buffer,
        ])
        this.buffer = new Float32Array(this.hop)
        this.offset = 0
      }
    }
    return true
  }
}
registerProcessor('frame-tap', FrameTap)
