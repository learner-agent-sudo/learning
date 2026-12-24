// In December 2026 "stage" and "volume" became "chapter" and "course" in the
// courses' own cross-references. Nothing else in these texts changed, so a
// reading record made before then still counts: each entry maps the hash of the
// old wording to the hash of the new one. Full texts have eight characters,
// single sentences six.

const TEXTS: Record<string, string> = {
  '01e86d33': '672af676', '07c44416': '5e9296d7', '0a0d4b67': 'd8fbe204', '0bc28b33': 'c12024ea', '10749c9d': 'd2eb2c3a',
  '1341e3fe': '932cef1d', '13e05db7': '26749302', '173deda0': '5effb9a7', '194b074e': '56c1293d', '1cda0452': '44517221',
  '1ce50859': 'b81345d6', '2d409f9c': '362f1f4f', '2e122dfb': 'e1240c40', '31688815': '9e74dac8', '3333e61a': 'fbfd4289',
  '40c903f1': '42e887e6', '47255f8f': '97959ede', '4a1d3dd7': '0c009fcc', '4dab6518': 'c6647b5b', '6149a921': '76f17b7e',
  '6476dcb9': '04681a34', '6d2b8cfc': '7a4b3095', '6d64bd43': 'dc7962e8', '70b8e254': 'dc2659ad', '73dec623': 'eaee5dee',
  '74c3fc05': '04fbbc89', '80be1128': 'd1ab3c81', '92e356c6': 'f43fc4d1', '9c08baf6': '821b602f', 'a0920f49': '61a37004',
  'a3ab5bdb': 'cc6478c6', 'a7976dc8': '93e4d745', 'aeb33498': 'e8d81be1', 'c076c4f9': 'f0fc6466', 'c3562656': '94eef540',
  'c5c62757': '6368f5f0', 'ca731c70': 'cd4a3041', 'd2058ee8': 'cd7d91e9', 'd3a0c020': '3e67a731', 'd5ee965a': 'da889963',
  'e13893d1': 'c29070ee', 'e15628e5': '28e7bd18', 'eec3204f': '5ca3ea42', 'f5f7bacd': 'aeb9c64e', 'f98cb506': '5bad798d',
  'ff852ee2': '5e855f4f', 'ff95a399': '3783c2e6',
};

const SENTENCES: Record<string, string> = {
  '016bf9': 'e0824a', '019172': '138f7d', '0bb881': '7f4eb9', '132682': '6ab3d4', '1fccde': '43de68',
  '270ccc': '2a9f32', '280a09': '9f4e72', '2b30d1': 'e59097', '2b9141': '42f00f', '2be3da': '28db62',
  '326516': 'bbfff8', '358850': '9cfbde', '385cab': '6b52a0', '3a852b': 'd29e95', '42bd45': 'f4df90',
  '46dc60': '247a0e', '4c169c': '4eae99', '4ddad6': '1bb8ec', '50f1ea': 'ac3c6d', '63d740': 'b171c9',
  '6adf72': '51c4b1', '6f2d24': 'f5dcef', '770c10': '4393ab', '7a9b73': '177965', '7feeb1': '93805f',
  '862ca2': '8ae6fc', '8e1e8e': '124d5c', '92c03c': 'd9826d', '9a6f86': 'caa91d', '9d8379': 'eb675e',
  'b0b766': '9efece', 'b1d706': '23edb8', 'b5fa99': '964f54', 'b768ea': '9bf99d', 'c33aa4': '050271',
  'c4a35d': 'fc243b', 'c77f27': '3c82d8', 'cbfe97': '47fe71', 'd2abcd': '28775c', 'd6853f': '1ecf43',
  'd7ea7c': '04a3c2', 'e335b5': '1c8510', 'f0d4a1': 'a47988', 'f32df6': '8de568', 'f3ca14': '76126a',
  'f41e25': 'b0813d', 'fa7487': '161367', 'fd1e3f': 'bef018',
};

export const currentHash = (h: string) => TEXTS[h] ?? h;

export const currentParts = (parts: string) => parts.replace(/.{6}/g, (h) => SENTENCES[h] ?? h);
