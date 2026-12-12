// MetaLens metadata parser.
// Pure client-side parsing of JPEG EXIF, PNG chunks and WebP RIFF chunks.
// The image bytes are untrusted input: they are only read, never executed,
// and every string that comes out must be escaped before rendering.
(function (root) {
  'use strict';

  // ---------- tag name dictionaries ----------
  var IFD0_TAGS = {
    0x010e: 'ImageDescription', 0x010f: 'Make', 0x0110: 'Model',
    0x0112: 'Orientation', 0x011a: 'XResolution', 0x011b: 'YResolution',
    0x0128: 'ResolutionUnit', 0x0131: 'Software', 0x0132: 'DateTime',
    0x013b: 'Artist', 0x013e: 'WhitePoint', 0x013f: 'PrimaryChromaticities',
    0x0211: 'YCbCrCoefficients', 0x0213: 'YCbCrPositioning',
    0x0214: 'ReferenceBlackWhite', 0x8298: 'Copyright',
    0x8769: 'ExifIFDPointer', 0x8825: 'GPSIFDPointer'
  };
  var EXIF_TAGS = {
    0x829a: 'ExposureTime', 0x829d: 'FNumber', 0x8822: 'ExposureProgram',
    0x8827: 'ISOSpeedRatings', 0x8833: 'ISOSpeed', 0x9000: 'ExifVersion',
    0x9003: 'DateTimeOriginal', 0x9004: 'DateTimeDigitized',
    0x9101: 'ComponentsConfiguration', 0x9102: 'CompressedBitsPerPixel',
    0x9201: 'ShutterSpeedValue', 0x9202: 'ApertureValue',
    0x9203: 'BrightnessValue', 0x9204: 'ExposureBiasValue',
    0x9205: 'MaxApertureValue', 0x9206: 'SubjectDistance',
    0x9207: 'MeteringMode', 0x9208: 'LightSource', 0x9209: 'Flash',
    0x920a: 'FocalLength', 0x927c: 'MakerNote', 0x9286: 'UserComment',
    0x9290: 'SubSecTime', 0x9291: 'SubSecTimeOriginal',
    0x9292: 'SubSecTimeDigitized', 0xa000: 'FlashpixVersion',
    0xa001: 'ColorSpace', 0xa002: 'PixelXDimension', 0xa003: 'PixelYDimension',
    0xa005: 'InteroperabilityIFDPointer', 0xa20b: 'FlashEnergy',
    0xa20e: 'FocalPlaneXResolution', 0xa20f: 'FocalPlaneYResolution',
    0xa210: 'FocalPlaneResolutionUnit', 0xa217: 'SensingMethod',
    0xa300: 'FileSource', 0xa301: 'SceneType', 0xa401: 'CustomRendered',
    0xa402: 'ExposureMode', 0xa403: 'WhiteBalance', 0xa404: 'DigitalZoomRatio',
    0xa405: 'FocalLengthIn35mmFilm', 0xa406: 'SceneCaptureType',
    0xa407: 'GainControl', 0xa408: 'Contrast', 0xa409: 'Saturation',
    0xa40a: 'Sharpness', 0xa40c: 'SubjectDistanceRange',
    0xa420: 'ImageUniqueID', 0xa430: 'CameraOwnerName',
    0xa431: 'BodySerialNumber', 0xa432: 'LensSpecification',
    0xa433: 'LensMake', 0xa434: 'LensModel', 0xa435: 'LensSerialNumber',
    0x8830: 'SensitivityType', 0x8831: 'StandardOutputSensitivity',
    0x8832: 'RecommendedExposureIndex'
  };
  var GPS_TAGS = {
    0x0000: 'GPSVersionID', 0x0001: 'GPSLatitudeRef', 0x0002: 'GPSLatitude',
    0x0003: 'GPSLongitudeRef', 0x0004: 'GPSLongitude', 0x0005: 'GPSAltitudeRef',
    0x0006: 'GPSAltitude', 0x0007: 'GPSTimeStamp', 0x0008: 'GPSSatellites',
    0x0009: 'GPSStatus', 0x000a: 'GPSMeasureMode', 0x000b: 'GPSDOP',
    0x000c: 'GPSSpeedRef', 0x000d: 'GPSSpeed', 0x000e: 'GPSTrackRef',
    0x000f: 'GPSTrack', 0x0010: 'GPSImgDirectionRef', 0x0011: 'GPSImgDirection',
    0x0012: 'GPSMapDatum', 0x001d: 'GPSDateStamp'
  };
  var INTEROP_TAGS = { 0x0001: 'InteroperabilityIndex', 0x0002: 'InteroperabilityVersion' };

  var TYPE_SIZES = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8 };

  function ascii(view, off, len) {
    var s = '';
    for (var i = 0; i < len; i++) {
      var c = view.getUint8(off + i);
      if (c === 0) break;
      s += String.fromCharCode(c);
    }
    return s;
  }

  function readValue(view, type, count, valueOff, little) {
    var i, num, den, out = [];
    switch (type) {
      case 1: case 6: case 7: // BYTE / SBYTE / UNDEFINED
        for (i = 0; i < count; i++) out.push(view.getUint8(valueOff + i));
        return count === 1 ? out[0] : out;
      case 2: // ASCII
        return ascii(view, valueOff, count).replace(/\s+$/, '');
      case 3: // SHORT
        for (i = 0; i < count; i++) out.push(view.getUint16(valueOff + i * 2, little));
        return count === 1 ? out[0] : out;
      case 4: // LONG
        for (i = 0; i < count; i++) out.push(view.getUint32(valueOff + i * 4, little));
        return count === 1 ? out[0] : out;
      case 5: // RATIONAL
        for (i = 0; i < count; i++) {
          num = view.getUint32(valueOff + i * 8, little);
          den = view.getUint32(valueOff + i * 8 + 4, little);
          out.push(den === 0 ? 0 : num / den);
        }
        return count === 1 ? out[0] : out;
      case 8: // SSHORT
        for (i = 0; i < count; i++) out.push(view.getInt16(valueOff + i * 2, little));
        return count === 1 ? out[0] : out;
      case 9: // SLONG
        for (i = 0; i < count; i++) out.push(view.getInt32(valueOff + i * 4, little));
        return count === 1 ? out[0] : out;
      case 10: // SRATIONAL
        for (i = 0; i < count; i++) {
          num = view.getInt32(valueOff + i * 8, little);
          den = view.getInt32(valueOff + i * 8 + 4, little);
          out.push(den === 0 ? 0 : num / den);
        }
        return count === 1 ? out[0] : out;
      case 11: // FLOAT
        for (i = 0; i < count; i++) out.push(view.getFloat32(valueOff + i * 4, little));
        return count === 1 ? out[0] : out;
      case 12: // DOUBLE
        for (i = 0; i < count; i++) out.push(view.getFloat64(valueOff + i * 8, little));
        return count === 1 ? out[0] : out;
      default:
        return null;
    }
  }

  // Parse one IFD at tiffStart+ifdOff. Returns {tags: {name: value}, raw: [...]}
  function parseIFD(view, tiffStart, ifdOff, little, dict, ifdName, raw, depth) {
    var tags = {};
    if (!ifdOff || depth > 4) return tags;
    var base = tiffStart + ifdOff;
    if (base + 2 > view.byteLength) return tags;
    var count = view.getUint16(base, little);
    if (count > 512) count = 512; // corrupt-file guard
    for (var i = 0; i < count; i++) {
      var entry = base + 2 + i * 12;
      if (entry + 12 > view.byteLength) break;
      var tag = view.getUint16(entry, little);
      var type = view.getUint16(entry + 2, little);
      var num = view.getUint32(entry + 4, little);
      var size = (TYPE_SIZES[type] || 1) * num;
      if (num > 1000000) continue;
      var valueOff = size <= 4 ? entry + 8 : tiffStart + view.getUint32(entry + 8, little);
      if (valueOff + size > view.byteLength) continue;
      var name = dict[tag] || ('Tag 0x' + tag.toString(16).toUpperCase().padStart(4, '0'));
      var value;
      try { value = readValue(view, type, num, valueOff, little); }
      catch (e) { continue; }
      if (value === null || value === undefined) continue;
      // MakerNote / huge undefined blobs: summarize, don't dump
      if (name === 'MakerNote' || (Array.isArray(value) && value.length > 64)) {
        value = '[' + num + ' bytes]';
      }
      tags[name] = value;
      raw.push({ ifd: ifdName, tag: '0x' + tag.toString(16).toUpperCase().padStart(4, '0'), name: name, value: value });
    }
    return tags;
  }

  // Parse a TIFF block starting at tiffStart. Returns {ifd0, exif, gps, interop, raw} or null.
  function parseTiff(view, tiffStart) {
    if (tiffStart + 8 > view.byteLength) return null;
    var bo = ascii(view, tiffStart, 2);
    var little;
    if (bo === 'II') little = true;
    else if (bo === 'MM') little = false;
    else return null;
    if (view.getUint16(tiffStart + 2, little) !== 42) return null;
    var raw = [];
    var ifd0Off = view.getUint32(tiffStart + 4, little);
    var ifd0 = parseIFD(view, tiffStart, ifd0Off, little, IFD0_TAGS, 'IFD0', raw, 0);
    var exif = {}, gps = {}, interop = {};
    if (typeof ifd0.ExifIFDPointer === 'number') {
      exif = parseIFD(view, tiffStart, ifd0.ExifIFDPointer, little, EXIF_TAGS, 'Exif', raw, 1);
    }
    if (typeof ifd0.GPSIFDPointer === 'number') {
      gps = parseIFD(view, tiffStart, ifd0.GPSIFDPointer, little, GPS_TAGS, 'GPS', raw, 1);
    }
    if (typeof exif.InteroperabilityIFDPointer === 'number') {
      interop = parseIFD(view, tiffStart, exif.InteroperabilityIFDPointer, little, INTEROP_TAGS, 'Interop', raw, 2);
    }
    return { ifd0: ifd0, exif: exif, gps: gps, interop: interop, raw: raw, littleEndian: little };
  }

  function dmsToDecimal(dms, ref) {
    if (!Array.isArray(dms) || dms.length < 3) return null;
    var dec = dms[0] + dms[1] / 60 + dms[2] / 3600;
    if (ref === 'S' || ref === 'W') dec = -dec;
    return Math.round(dec * 1e7) / 1e7;
  }

  // Build the friendly summary from parsed TIFF data.
  function summarizeTiff(t) {
    if (!t) return null;
    var i0 = t.ifd0, ex = t.exif, gps = t.gps;
    var s = {
      make: i0.Make || null, model: i0.Model || null, software: i0.Software || null,
      artist: i0.Artist || null, copyright: i0.Copyright || null,
      description: i0.ImageDescription || null,
      orientation: i0.Orientation != null ? i0.Orientation : null,
      dateTime: i0.DateTime || null,
      dateTimeOriginal: ex.DateTimeOriginal || null,
      dateTimeDigitized: ex.DateTimeDigitized || null,
      exposureTime: ex.ExposureTime != null ? ex.ExposureTime : null,
      fNumber: ex.FNumber != null ? ex.FNumber : null,
      iso: ex.ISOSpeedRatings != null ? ex.ISOSpeedRatings : (ex.ISOSpeed != null ? ex.ISOSpeed : null),
      focalLength: ex.FocalLength != null ? ex.FocalLength : null,
      focalLength35mm: ex.FocalLengthIn35mmFilm != null ? ex.FocalLengthIn35mmFilm : null,
      flash: ex.Flash != null ? ex.Flash : null,
      whiteBalance: ex.WhiteBalance != null ? ex.WhiteBalance : null,
      meteringMode: ex.MeteringMode != null ? ex.MeteringMode : null,
      exposureProgram: ex.ExposureProgram != null ? ex.ExposureProgram : null,
      exposureMode: ex.ExposureMode != null ? ex.ExposureMode : null,
      exposureBias: ex.ExposureBiasValue != null ? ex.ExposureBiasValue : null,
      pixelX: ex.PixelXDimension != null ? ex.PixelXDimension : null,
      pixelY: ex.PixelYDimension != null ? ex.PixelYDimension : null,
      lensMake: ex.LensMake || null, lensModel: ex.LensModel || null,
      colorSpace: ex.ColorSpace != null ? ex.ColorSpace : null,
      gps: null
    };
    var lat = dmsToDecimal(gps.GPSLatitude, gps.GPSLatitudeRef);
    var lon = dmsToDecimal(gps.GPSLongitude, gps.GPSLongitudeRef);
    if (lat !== null && lon !== null) {
      s.gps = {
        latitude: lat, longitude: lon,
        altitude: gps.GPSAltitude != null
          ? (gps.GPSAltitudeRef === 1 ? -gps.GPSAltitude : gps.GPSAltitude) : null,
        speed: gps.GPSSpeed != null ? gps.GPSSpeed : null,
        speedRef: gps.GPSSpeedRef || null,
        direction: gps.GPSImgDirection != null ? gps.GPSImgDirection : null,
        dateStamp: gps.GPSDateStamp || null,
        mapsUrl: 'https://www.google.com/maps?q=' + lat + ',' + lon
      };
    }
    return s;
  }

  // ---------- JPEG ----------
  function parseJpeg(view) {
    var result = { format: 'JPEG', segments: [], width: null, height: null, exif: null, summary: null, hasXmp: false, progressive: false };
    var off = 2; // skip SOI
    while (off + 4 <= view.byteLength) {
      if (view.getUint8(off) !== 0xff) break;
      var marker = view.getUint8(off + 1);
      if (marker === 0xd9 || marker === 0xda) break; // EOI / SOS: image data begins
      var len = view.getUint16(off + 2, false);
      if (len < 2 || off + 2 + len > view.byteLength) break;
      var segStart = off + 4, segLen = len - 2;
      var name = 'FF' + marker.toString(16).toUpperCase().padStart(2, '0');
      if (marker === 0xe0) name = 'APP0 (JFIF)';
      else if (marker === 0xe1) {
        var id = ascii(view, segStart, Math.min(segLen, 29));
        if (id.indexOf('Exif') === 0) {
          name = 'APP1 (EXIF)';
          result.exif = parseTiff(view, segStart + 6);
        } else if (id.indexOf('http://ns.adobe.com/xap/1.0/') === 0) {
          name = 'APP1 (XMP)';
          result.hasXmp = true;
        } else name = 'APP1';
      }
      else if (marker === 0xe2) name = 'APP2 (ICC)';
      else if (marker === 0xed) name = 'APP13 (Photoshop/IPTC)';
      else if (marker === 0xee) name = 'APP14 (Adobe)';
      else if (marker === 0xdb) name = 'DQT';
      else if (marker === 0xc4) name = 'DHT';
      else if (marker === 0xdd) name = 'DRI';
      else if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        name = marker === 0xc2 ? 'SOF2 (progressive)' : 'SOF' + (marker - 0xc0);
        result.progressive = marker === 0xc2;
        result.height = view.getUint16(segStart + 1, false);
        result.width = view.getUint16(segStart + 3, false);
      }
      else if (marker >= 0xe0 && marker <= 0xef) name = 'APP' + (marker - 0xe0);
      result.segments.push({ name: name, size: len + 2 });
      off += 2 + len;
    }
    result.summary = summarizeTiff(result.exif);
    return result;
  }

  // ---------- PNG ----------
  var PNG_COLOR_TYPES = { 0: 'Grayscale', 2: 'RGB', 3: 'Palette', 4: 'Grayscale + Alpha', 6: 'RGBA' };

  function latin1(view, off, len) {
    var s = '';
    for (var i = 0; i < len; i++) s += String.fromCharCode(view.getUint8(off + i));
    return s;
  }
  function utf8(bytes) {
    try { return new TextDecoder('utf-8').decode(bytes); }
    catch (e) { return ''; }
  }

  function inflate(bytes) {
    if (typeof DecompressionStream === 'undefined') return Promise.resolve(null);
    try {
      var ds = new DecompressionStream('deflate');
      var stream = new Blob([bytes]).stream().pipeThrough(ds);
      return new Response(stream).arrayBuffer().then(function (buf) {
        return new Uint8Array(buf);
      }).catch(function () { return null; });
    } catch (e) { return Promise.resolve(null); }
  }

  function parsePng(view, bytes) {
    var result = { format: 'PNG', chunks: [], text: {}, width: null, height: null,
      bitDepth: null, colorType: null, dpi: null, time: null, exif: null, summary: null };
    var off = 8;
    var pending = [];
    while (off + 12 <= view.byteLength) {
      var len = view.getUint32(off, false);
      var type = ascii(view, off + 4, 4);
      var dataOff = off + 8;
      if (dataOff + len > view.byteLength) break;
      result.chunks.push({ name: type, size: len + 12 });
      if (type === 'IHDR' && len >= 13) {
        result.width = view.getUint32(dataOff, false);
        result.height = view.getUint32(dataOff + 4, false);
        result.bitDepth = view.getUint8(dataOff + 8);
        var ct = view.getUint8(dataOff + 9);
        result.colorType = PNG_COLOR_TYPES[ct] || ('Type ' + ct);
        result.interlaced = view.getUint8(dataOff + 12) === 1;
      } else if (type === 'tEXt') {
        var raw = latin1(view, dataOff, len);
        var z = raw.indexOf('\0');
        if (z > 0) result.text[raw.slice(0, z)] = raw.slice(z + 1);
      } else if (type === 'iTXt') {
        var rawI = bytes.subarray(dataOff, dataOff + len);
        var z1 = rawI.indexOf(0);
        if (z1 > 0 && rawI[z1 + 1] === 0) { // uncompressed only
          var rest = rawI.subarray(z1 + 3);
          var z2 = rest.indexOf(0);
          var rest2 = z2 >= 0 ? rest.subarray(z2 + 1) : rest;
          var z3 = rest2.indexOf(0);
          var textBytes = z3 >= 0 ? rest2.subarray(z3 + 1) : rest2;
          result.text[latin1(view, dataOff, z1)] = utf8(textBytes);
        }
      } else if (type === 'zTXt') {
        var rawZ = bytes.subarray(dataOff, dataOff + len);
        var zz = rawZ.indexOf(0);
        if (zz > 0) {
          (function (key, comp) {
            pending.push(inflate(comp).then(function (out) {
              result.text[key] = out ? latin1(new DataView(out.buffer, out.byteOffset, out.byteLength), 0, out.byteLength)
                                     : '[compressed text — inflate unavailable]';
            }));
          })(latin1(view, dataOff, zz), rawZ.subarray(zz + 2));
        }
      } else if (type === 'pHYs' && len >= 9) {
        var ppux = view.getUint32(dataOff, false);
        var unit = view.getUint8(dataOff + 8);
        if (unit === 1 && ppux > 0) result.dpi = Math.round(ppux * 0.0254);
      } else if (type === 'tIME' && len >= 7) {
        result.time = view.getUint16(dataOff, false) + '-' +
          String(view.getUint8(dataOff + 2)).padStart(2, '0') + '-' +
          String(view.getUint8(dataOff + 3)).padStart(2, '0') + ' ' +
          String(view.getUint8(dataOff + 4)).padStart(2, '0') + ':' +
          String(view.getUint8(dataOff + 5)).padStart(2, '0') + ':' +
          String(view.getUint8(dataOff + 6)).padStart(2, '0') + ' UTC';
      } else if (type === 'eXIf') {
        result.exif = parseTiff(view, dataOff);
      } else if (type === 'iCCP') {
        var rawC = latin1(view, dataOff, Math.min(len, 80));
        var zc = rawC.indexOf('\0');
        result.iccProfile = zc > 0 ? rawC.slice(0, zc) : null;
      }
      if (type === 'IEND') break;
      off = dataOff + len + 4; // data + CRC
    }
    return Promise.all(pending).then(function () {
      result.summary = summarizeTiff(result.exif);
      return result;
    });
  }

  // ---------- WebP ----------
  function parseWebp(view) {
    var result = { format: 'WebP', chunks: [], width: null, height: null, exif: null, summary: null, hasXmp: false, animated: false };
    var off = 12;
    while (off + 8 <= view.byteLength) {
      var type = ascii(view, off, 4);
      var len = view.getUint32(off + 4, true);
      var dataOff = off + 8;
      if (dataOff + len > view.byteLength) break;
      result.chunks.push({ name: type, size: len + 8 });
      if (type === 'VP8X' && len >= 10) {
        var flags = view.getUint8(dataOff);
        result.animated = (flags & 0x02) !== 0;
        result.hasAlpha = (flags & 0x10) !== 0;
        result.width = (view.getUint8(dataOff + 4) | (view.getUint8(dataOff + 5) << 8) | (view.getUint8(dataOff + 6) << 16)) + 1;
        result.height = (view.getUint8(dataOff + 7) | (view.getUint8(dataOff + 8) << 8) | (view.getUint8(dataOff + 9) << 16)) + 1;
      } else if (type === 'VP8 ' && len >= 10) {
        result.width = view.getUint16(dataOff + 6, true) & 0x3fff;
        result.height = view.getUint16(dataOff + 8, true) & 0x3fff;
      } else if (type === 'VP8L' && len >= 5) {
        var b0 = view.getUint8(dataOff + 1), b1 = view.getUint8(dataOff + 2),
            b2 = view.getUint8(dataOff + 3), b3 = view.getUint8(dataOff + 4);
        result.width = (((b1 & 0x3f) << 8) | b0) + 1;
        result.height = (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6)) + 1;
        result.lossless = true;
      } else if (type === 'EXIF') {
        result.exif = parseTiff(view, dataOff);
      } else if (type === 'XMP ') {
        result.hasXmp = true;
      }
      off = dataOff + len + (len % 2);
    }
    result.summary = summarizeTiff(result.exif);
    return result;
  }

  // ---------- entry point ----------
  function detectFormat(view, bytes) {
    if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'JPEG';
    if (bytes.length >= 8 && bytes[0] === 0x89 && ascii(view, 1, 3) === 'PNG') return 'PNG';
    if (bytes.length >= 12 && ascii(view, 0, 4) === 'RIFF' && ascii(view, 8, 4) === 'WEBP') return 'WebP';
    if (bytes.length >= 12 && ascii(view, 4, 4) === 'ftyp') {
      var brand = ascii(view, 8, 4);
      if (['heic', 'heix', 'hevc', 'mif1', 'mif2', 'heim', 'heis', 'avif'].indexOf(brand) >= 0) return 'HEIC';
    }
    if (bytes.length >= 6 && (ascii(view, 0, 6) === 'GIF87a' || ascii(view, 0, 6) === 'GIF89a')) return 'GIF';
    if (bytes.length >= 2 && ascii(view, 0, 2) === 'BM') return 'BMP';
    if (bytes.length >= 4 && (ascii(view, 0, 4) === 'II*\0' || ascii(view, 0, 4) === 'MM\0*')) return 'TIFF';
    return 'Unknown';
  }

  // Returns a Promise of the parse result. Never throws on corrupt input.
  function parseImageMetadata(arrayBuffer) {
    var bytes = new Uint8Array(arrayBuffer);
    var view = new DataView(arrayBuffer);
    var format = detectFormat(view, bytes);
    try {
      if (format === 'JPEG') return Promise.resolve(parseJpeg(view));
      if (format === 'PNG') return parsePng(view, bytes);
      if (format === 'WebP') return Promise.resolve(parseWebp(view));
      if (format === 'TIFF') {
        var t = parseTiff(view, 0);
        return Promise.resolve({ format: 'TIFF', exif: t, summary: summarizeTiff(t) });
      }
      return Promise.resolve({ format: format, exif: null, summary: null });
    } catch (e) {
      return Promise.resolve({ format: format, exif: null, summary: null, error: String(e && e.message || e) });
    }
  }

  root.MetaLensExif = {
    parseImageMetadata: parseImageMetadata,
    parseTiff: parseTiff,
    summarizeTiff: summarizeTiff,
    dmsToDecimal: dmsToDecimal
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.MetaLensExif;
})(typeof window !== 'undefined' ? window : globalThis);
