import { describe, it, expect } from 'vitest';
import { encodeQrCode, qrCodeToSvgPath, rsComputeRemainder } from '../encode';

const TEST_URL = 'https://calculadorachile.cl/ir/omil-pudahuel-qr';

function maskBit(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    default: return false;
  }
}

function decodeVersion4M(modules: boolean[][]): { mask: number; text: string; ecValid: boolean } {
  const n = modules.length;
  expect(n).toBe(33);

  const tlCoords: [number, number][] = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
  ];
  let fmt = 0;
  for (const [r, c] of tlCoords) fmt = (fmt << 1) | (modules[r][c] ? 1 : 0);
  const unmaskedFmt = fmt ^ 0x5412;
  const ecLevel = (unmaskedFmt >>> 13) & 0x3;
  const mask = (unmaskedFmt >>> 10) & 0x7;
  expect(ecLevel).toBe(0b00);

  const isFunc = Array.from({ length: n }, () => Array<boolean>(n).fill(false));
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) isFunc[r][c] = true;
  for (let r = 0; r < 9; r++) for (let c = n - 8; c < n; c++) isFunc[r][c] = true;
  for (let r = n - 8; r < n; r++) for (let c = 0; c < 9; c++) isFunc[r][c] = true;
  for (let i = 0; i < n; i++) { isFunc[6][i] = true; isFunc[i][6] = true; }
  for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) isFunc[26 + dr][26 + dc] = true;

  const cw = new Uint8Array(100);
  let bitIdx = 0;
  for (let right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    const upward = ((right + 1) & 2) === 0;
    for (let vert = 0; vert < n; vert++) {
      const r = upward ? n - 1 - vert : vert;
      for (let j = 0; j < 2; j++) {
        const c = right - j;
        if (isFunc[r][c]) continue;
        if (bitIdx < 800) {
          const val = modules[r][c] !== maskBit(mask, r, c);
          if (val) cw[bitIdx >>> 3] |= 1 << (7 - (bitIdx & 7));
        }
        bitIdx++;
      }
    }
  }

  const b0Data = new Uint8Array(32);
  const b1Data = new Uint8Array(32);
  const b0Ec = new Uint8Array(18);
  const b1Ec = new Uint8Array(18);
  for (let i = 0; i < 32; i++) {
    b0Data[i] = cw[i * 2];
    b1Data[i] = cw[i * 2 + 1];
  }
  for (let i = 0; i < 18; i++) {
    b0Ec[i] = cw[64 + i * 2];
    b1Ec[i] = cw[64 + i * 2 + 1];
  }

  const ec0 = rsComputeRemainder(b0Data, 18);
  const ec1 = rsComputeRemainder(b1Data, 18);
  const ecValid =
    ec0.every((v, i) => v === b0Ec[i]) && ec1.every((v, i) => v === b1Ec[i]);

  const allData = new Uint8Array(64);
  allData.set(b0Data, 0);
  allData.set(b1Data, 32);
  let bitPos = 0;
  const readBits = (len: number) => {
    let out = 0;
    for (let i = 0; i < len; i++) {
      const b = (allData[bitPos >>> 3] >>> (7 - (bitPos & 7))) & 1;
      out = (out << 1) | b;
      bitPos++;
    }
    return out;
  };
  expect(readBits(4)).toBe(0b0100);
  const charCount = readBits(8);
  const payload = new Uint8Array(charCount);
  for (let i = 0; i < charCount; i++) payload[i] = readBits(8);

  return {
    mask,
    text: new TextDecoder().decode(payload),
    ecValid,
  };
}

describe('encodeQrCode (ISO/IEC 18004)', () => {
  it('genera un QR versión 4-M válido y decodificable para la URL de OMIL Pudahuel', () => {
    const qr = encodeQrCode(TEST_URL);
    expect(qr.version).toBe(4);
    expect(qr.size).toBe(33);
    expect(qr.modules[0][0]).toBe(true);
    expect(qr.modules[3][3]).toBe(true);
    expect(qr.modules[0][32]).toBe(true);
    expect(qr.modules[32][0]).toBe(true);
    expect(qr.modules[25][8]).toBe(true);

    const decoded = decodeVersion4M(qr.modules);
    expect(decoded.ecValid).toBe(true);
    expect(decoded.mask).toBe(qr.mask);
    expect(decoded.text).toBe(TEST_URL);
  });

  it('exporta un path SVG con zona silenciosa de 4 módulos por lado', () => {
    const qr = encodeQrCode(TEST_URL);
    const svg = qrCodeToSvgPath(qr, 4);
    expect(svg.viewBoxSize).toBe(41);
    expect(svg.pathD.length).toBeGreaterThan(1000);
  });
});
