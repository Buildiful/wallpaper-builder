// Native display pixel dimensions, width first in portrait orientation.
export const groups = [
  ['Apple iPhone', [
    ['iPhone 17 / 17 Pro / 16 Pro',1206,2622],
    ['iPhone 17 Pro Max / 16 Pro Max',1320,2868],
    ['iPhone 17e / 16e / 14 / 13',1170,2532],
    ['iPhone 16 / 15 / 15 Pro',1179,2556],
    ['iPhone 16 Plus / 15 Plus / 15 Pro Max',1290,2796],
    ['iPhone Air',1260,2736]
  ]],
  ['Samsung Galaxy', [
    ['Galaxy S26 Ultra / S26+',1440,3120],
    ['Galaxy S26 / A17 / A16 / A56 / A36 / A26',1080,2340],
    ['Galaxy A07 / A06',720,1600],
    ['Galaxy S25 Ultra / S25+',1440,3120],
    ['Galaxy S25',1080,2340]
  ]],
  ['Google Pixel', [
    ['Pixel 11 / 10',1080,2424],
    ['Pixel 11 Pro / 10 Pro',1280,2856],
    ['Pixel 11 Pro XL / 10 Pro XL',1344,2992]
  ]],
  ['Xiaomi', [['Redmi A5',720,1640]]],
  ['Other phones', [['HD+ (20:9)',720,1600],['Full HD+ (20:9)',1080,2400],['QHD+ (20:9)',1440,3200]]],
  ['Computers', [['Full HD',1920,1080],['QHD',2560,1440],['4K UHD',3840,2160],['5K',5120,2880],['WUXGA (16:10)',1920,1200],['Ultrawide',3440,1440],['MacBook 2560 × 1600',2560,1600]]]
];
export function validSize(w,h) {
  return Number.isInteger(w) && Number.isInteger(h) && w>=64 && h>=64 && w<=8192 && h<=8192 && w*h<=32000000;
}
