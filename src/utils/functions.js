import { ModeOfOperation as aes } from 'aes-js'
import * as base64 from './base64.js'

const cSharpHeader = [0, 1, 0, 0, 0, 255, 255, 255, 255, 1, 0, 0, 0, 0, 0, 0, 0, 6, 1, 0, 0, 0]
const aesKey = StringToBytes('UKu52ePUBwetZ9wNX88o54dnfKRu0T1l')
const ecb = new aes.ecb(aesKey)

String.prototype.reverse = function () {
  return this.split('').reverse().join('')
}

export function StringToBytes(string) {
  return new TextEncoder().encode(string)
}

export function BytesToString(bytes) {
  return new TextDecoder().decode(bytes)
}

// aes decrypts and removes pkcs7 padding 
export function AESDecrypt(bytes) {
  const data = ecb.decrypt(bytes)
  return data.subarray(0, -data[data.length - 1])
}

// pkcs7 pads and encrypts 
export function AESEncrypt(bytes) {
  let padValue = 16 - bytes.length % 16
  const padded = new Uint8Array(bytes.length + padValue)
  padded.fill(padValue)
  padded.set(bytes)
  return ecb.encrypt(padded)
}

// LengthPrefixedString https://msdn.microsoft.com/en-us/library/cc236844.aspx
export function GenerateLengthPrefixedString(length) {
  length = Math.min(0x7FFFFFFF, length) // maximum value
  const bytes = []
  for (let i = 0; i < 4; i++) {
    if (length >> 7 != 0) {
      bytes.push(length & 0x7F | 0x80)
      length >>= 7
    } else {
      bytes.push(length & 0x7F)
      length >>= 7
      break
    }
  }
  if (length != 0) {
    bytes.push(length)
  }

  return bytes
}

export function AddHeader(bytes) {
  const lengthData = GenerateLengthPrefixedString(bytes.length)
  const newBytes = new Uint8Array(bytes.length + cSharpHeader.length + lengthData.length + 1)
  newBytes.set(cSharpHeader) // fixed header 
  newBytes.subarray(cSharpHeader.length).set(lengthData) // variable LengthPrefixedString header 
  newBytes.subarray(cSharpHeader.length + lengthData.length).set(bytes) // our data 
  newBytes.subarray(cSharpHeader.length + lengthData.length + bytes.length).set([11]) // fixed header (11) 
  return newBytes
}

export function RemoveHeader(bytes) {
  // remove fixed csharp header, plus the ending byte 11. 
  bytes = bytes.subarray(cSharpHeader.length, bytes.length - 1)
  // remove LengthPrefixedString header 
  let lengthCount = 0
  for (let i = 0; i < 5; i++) {
    lengthCount++
    if ((bytes[i] & 0x80) == 0) {
      break
    }
  }
  bytes = bytes.subarray(lengthCount)
  return bytes
}

export function Decode(bytes) {
  bytes = bytes.slice()
  bytes = RemoveHeader(bytes)
  bytes = base64.decode(bytes)
  bytes = AESDecrypt(bytes)
  return BytesToString(bytes)
}

export function Encode(jsonString) {
  let bytes = StringToBytes(jsonString)
  bytes = AESEncrypt(bytes)
  bytes = base64.encode(bytes)
  // bytes = bytes.filter(v => v != 10 && v != 13)
  return AddHeader(bytes)
}

export function Hash(string) {
  return string.split('').reduce((a, b) => {
    return ((a << 5) - a) + b.charCodeAt(0)
  }, 0)
}

function pad(value) {
  return String(value).padStart(2, '0')
}

export function FormatDateTime(date) {
  const value = date instanceof Date ? date : new Date(date)
  if (Number.isNaN(value.getTime())) {
    return ''
  }
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())} ${pad(value.getHours())}:${pad(value.getMinutes())}`
}

export function RelativeTime(date) {
  const value = date instanceof Date ? date : new Date(date)
  const diff = Date.now() - value.getTime()
  if (Number.isNaN(diff)) {
    return ''
  }

  const minutes = Math.floor(diff / 60_000)
  if (minutes < 1) {
    return '刚刚'
  }
  if (minutes < 60) {
    return `${minutes} 分钟前`
  }

  const hours = Math.floor(minutes / 60)
  if (hours < 24) {
    return `${hours} 小时前`
  }

  const days = Math.floor(hours / 24)
  if (days === 1) {
    return '昨天'
  }
  if (days < 7) {
    return `${days} 天前`
  }

  return FormatDateTime(value).slice(0, 10)
}

export function DownloadData(data, fileName) {
  if (!data) {
    return
  }
  const a = document.createElement('a')
  a.setAttribute('href', window.URL.createObjectURL(new Blob([data], { type: 'octet/stream' })))
  a.setAttribute('download', fileName)
  a.setAttribute('style', `position: fixed; opacity: 0; left: 0; top: 0;`)
  document.body.append(a)
  a.click()
  document.body.removeChild(a)
}
