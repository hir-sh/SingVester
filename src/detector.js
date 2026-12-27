import { pitchReader } from './audio.js'
self.onmessage = ({ data: pipe }) => {
  let block, read, last
  pipe.onmessage = ({ data: { data, end, rate } }) => {
    if (!block || end - last !== data.length) {
      block = new Float32Array(data.length * 4)
      read = pitchReader(block.length)
    }
    last = end
    block.copyWithin(0, data.length)
    block.set(data, block.length - data.length)
    self.postMessage({ ...read(block, rate, -62), audioTime: (end - block.length / 2) / rate })
  }
}
