import {
  Mic,
  MicVocal,
  MicOff,
  Settings,
  Maximize,
  Minimize,
  UsersRound,
  Swords,
  Trophy,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  ChevronRight,
  ChevronLeft,
  AudioLines,
  Play,
  Pause,
  Plus,
  X,
  Smartphone,
  Check,
  Flame,
  Music2,
  RotateCcw,
  Volume2,
  Trash2,
  House,
  TriangleAlert,
  Headphones,
  Disc3,
  Wifi,
  Unplug,
  Crown,
  Search,
  Heart,
  Shuffle,
  Pencil,
  Star,
} from 'lucide'
const icons = {
  Mic,
  MicVocal,
  MicOff,
  Settings,
  Maximize,
  Minimize,
  UsersRound,
  Swords,
  Trophy,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  ChevronRight,
  ChevronLeft,
  AudioLines,
  Play,
  Pause,
  Plus,
  X,
  Smartphone,
  Check,
  Flame,
  Music2,
  RotateCcw,
  Volume2,
  Trash2,
  House,
  TriangleAlert,
  Headphones,
  Disc3,
  Wifi,
  Unplug,
  Crown,
  Search,
  Heart,
  Shuffle,
  Pencil,
  Star,
}
export const $ = (s) => document.querySelector(s)
export const icon = (name) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
  icons[name]
    .map(
      ([tag, attr]) =>
        '<' +
        tag +
        ' ' +
        Object.entries(attr)
          .map(([k, v]) => k + '="' + v + '"')
          .join(' ') +
        '/>',
    )
    .join('') +
  '</svg>'
export const logo = '<span class="logo"><i><b></b><b></b><b></b><b></b><b></b></i>SingVester</span>'
export const esc = (x) =>
  String(x)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export const btn = (id, label, ico = '', style = '') =>
  '<button class="btn ' +
  style +
  '" data-action="' +
  id +
  '" title="' +
  esc(label) +
  '">' +
  (ico ? icon(ico) : '') +
  '<span>' +
  esc(label) +
  '</span></button>'
export const ui = $('#ui')
let timer
export function toast(text) {
  const el = $('#toast')
  ;($('dialog[open]') || document.body).append(el)
  el.textContent = text
  el.classList.add('show')
  clearTimeout(timer)
  timer = setTimeout(() => {
    el.classList.remove('show')
    document.body.append(el)
  }, 4300)
}
export const clock = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')
export const noteName = (m) =>
  m == null
    ? '–'
    : ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B', 'H'][(Math.round(m) + 120) % 12] +
      (Math.floor(Math.round(m) / 12) - 1)
export function meter(i) {
  return (
    '<div class="meter"><div><b id="level' +
    i +
    '"></b></div><strong id="pitch' +
    i +
    '">–</strong></div>'
  )
}
export function updateLevel(i, value) {
  const level = $('#level' + i)
  if (!level) return
  level.style.width = Math.max(0, Math.min(100, (value?.db + 65) * 1.6 || 0)) + '%'
  $('#pitch' + i).textContent = noteName(value?.m)
}
