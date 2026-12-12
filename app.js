// MetaLens UI. All parsing happens locally via exif.js; the photo never
// leaves the device. Metadata strings are untrusted input and are escaped
// before rendering, always.
(function () {
  'use strict';

  var I18N = {
    ar: {
      tagline: 'مستخرج بيانات الصور الوصفية',
      heroTitle: 'شو مخبّية صورتك؟ <em>اكشفها.</em>',
      heroSub: 'اسحب أي صورة وبيطلعلك كل بياناتها: الكاميرا، إعدادات التصوير، التاريخ، وحتى موقع GPS — بدون ما تطلع الصورة من جهازك أبداً.',
      b1: '100% داخل المتصفح', b2: 'بدون رفع أو حفظ', b3: 'EXIF + GPS + PNG', b4: 'تنظيف البيانات بنقرة',
      dzTitle: 'اسحب الصور هون أو اضغط للاختيار',
      dzSub: 'بتقدر تلصق من الحافظة كمان (Ctrl+V) — وعدة صور مرة وحدة عادي',
      preview: 'الصورة', strip: 'نظّف البيانات ونزّل نسخة آمنة',
      copyJson: 'انسخ التقرير JSON', downloadJson: 'نزّل التقرير JSON', clear: 'امسح الكل',
      footer: 'MetaLens — صورك ما بتغادر جهازك. التحليل كله بصير محلياً بمتصفحك.',
      fileName: 'الاسم', fileSize: 'الحجم', fileType: 'النوع', dimensions: 'الأبعاد',
      megapixels: 'ميغابكسل', aspect: 'نسبة العرض', modified: 'آخر تعديل',
      camera: 'الكاميرا والعدسة', capture: 'إعدادات الالتقاط', gps: 'الموقع GPS',
      details: 'تفاصيل الملف', rawTags: 'كل الوسوم الخام', textChunks: 'نصوص مضمّنة',
      make: 'الشركة', model: 'الموديل', lens: 'العدسة', software: 'البرنامج',
      artist: 'المصور', copyright: 'حقوق النشر', description: 'الوصف',
      takenAt: 'وقت الالتقاط', digitizedAt: 'وقت الرقمنة', fileDate: 'تاريخ الملف (EXIF)',
      exposure: 'سرعة الغالق', aperture: 'فتحة العدسة', iso: 'ISO',
      focal: 'البعد البؤري', focal35: 'المكافئ 35مم', flash: 'الفلاش',
      whiteBalance: 'توازن الأبيض', metering: 'قياس الإضاءة',
      expProgram: 'برنامج التعريض', expBias: 'تعويض التعريض', orientation: 'الاتجاه',
      colorSpace: 'فضاء الألوان', altitude: 'الارتفاع', speed: 'السرعة',
      direction: 'اتجاه الكاميرا', gpsDate: 'تاريخ GPS', openMaps: 'افتح في خرائط Google',
      noExif: 'ما لقينا بيانات EXIF بهالصورة — غالباً انمسحت لأنها مرت عبر واتساب أو إنستغرام أو تطبيق مشابه. جرّب الملف الأصلي من الكاميرا.',
      heicNote: 'هاي صورة HEIC. المتصفحات ما بتقدر تعرضها أو تفك ترميزها، فعرضنا معلومات الملف بس. حوّلها لـ JPEG من تلفونك عشان تشوف بياناتها كاملة.',
      corrupt: 'ما قدرنا نقرأ هالملف — يمكن تالف أو مش صورة أصلاً.',
      copied: 'اننسخ التقرير ✓', stripped: 'نزّلت نسخة نظيفة بدون بيانات ✓',
      stripFail: 'ما قدرنا ننظّف هالصورة بهالمتصفح.',
      segments: 'أقسام الملف', chunks: 'قطع الملف', bitDepth: 'عمق البت',
      colorType: 'نوع الألوان', dpi: 'الدقة DPI', pngTime: 'وقت الإنشاء',
      icc: 'ملف ICC', progressive: 'Progressive', interlaced: 'Interlaced',
      animated: 'متحركة', alpha: 'قناة شفافية', lossless: 'بدون فقدان',
      hasXmp: 'فيه بيانات XMP', yes: 'نعم',
      flashOff: 'مطفي', flashOn: 'مشتغل', flashAuto: 'تلقائي',
      wbAuto: 'تلقائي', wbManual: 'يدوي',
      tag: 'الوسم', name: 'الاسم', value: 'القيمة', group: 'المجموعة'
    },
    en: {
      tagline: 'Photo metadata extractor',
      heroTitle: 'What is your photo hiding? <em>Reveal it.</em>',
      heroSub: 'Drop any photo and see everything inside it: camera, capture settings, date, even GPS location — without the photo ever leaving your device.',
      b1: '100% in-browser', b2: 'No upload, no storage', b3: 'EXIF + GPS + PNG', b4: 'Strip metadata in one click',
      dzTitle: 'Drag photos here or click to choose',
      dzSub: 'You can also paste from the clipboard (Ctrl+V) — multiple photos at once is fine',
      preview: 'Photo', strip: 'Strip metadata & download clean copy',
      copyJson: 'Copy report as JSON', downloadJson: 'Download JSON report', clear: 'Clear all',
      footer: 'MetaLens — your photos never leave your device. All analysis runs locally in your browser.',
      fileName: 'Name', fileSize: 'Size', fileType: 'Type', dimensions: 'Dimensions',
      megapixels: 'Megapixels', aspect: 'Aspect ratio', modified: 'Last modified',
      camera: 'Camera & lens', capture: 'Capture settings', gps: 'GPS location',
      details: 'File details', rawTags: 'All raw tags', textChunks: 'Embedded text',
      make: 'Make', model: 'Model', lens: 'Lens', software: 'Software',
      artist: 'Artist', copyright: 'Copyright', description: 'Description',
      takenAt: 'Taken at', digitizedAt: 'Digitized at', fileDate: 'File date (EXIF)',
      exposure: 'Shutter speed', aperture: 'Aperture', iso: 'ISO',
      focal: 'Focal length', focal35: '35mm equivalent', flash: 'Flash',
      whiteBalance: 'White balance', metering: 'Metering',
      expProgram: 'Exposure program', expBias: 'Exposure bias', orientation: 'Orientation',
      colorSpace: 'Color space', altitude: 'Altitude', speed: 'Speed',
      direction: 'Camera direction', gpsDate: 'GPS date', openMaps: 'Open in Google Maps',
      noExif: 'No EXIF data found in this photo — it was likely stripped by WhatsApp, Instagram, or a similar app. Try the original file from the camera.',
      heicNote: 'This is a HEIC photo. Browsers cannot display or decode it, so only file info is shown. Convert it to JPEG on your phone to see its full metadata.',
      corrupt: 'Could not read this file — it may be corrupt or not an image at all.',
      copied: 'Report copied ✓', stripped: 'Clean copy downloaded ✓',
      stripFail: 'Could not strip this photo in this browser.',
      segments: 'File segments', chunks: 'File chunks', bitDepth: 'Bit depth',
      colorType: 'Color type', dpi: 'Resolution DPI', pngTime: 'Created',
      icc: 'ICC profile', progressive: 'Progressive', interlaced: 'Interlaced',
      animated: 'Animated', alpha: 'Alpha channel', lossless: 'Lossless',
      hasXmp: 'Contains XMP data', yes: 'Yes',
      flashOff: 'Off', flashOn: 'Fired', flashAuto: 'Auto',
      wbAuto: 'Auto', wbManual: 'Manual',
      tag: 'Tag', name: 'Name', value: 'Value', group: 'Group'
    }
  };

  var lang = localStorage.getItem('metalens-lang') || 'ar';
  var items = []; // {file, url, parsed, width, height}
  var activeIndex = -1;

  var $ = function (id) { return document.getElementById(id); };
  var dropzone = $('dropzone'), fileInput = $('fileInput'), fileList = $('fileList'),
      mainGrid = $('mainGrid'), previewImg = $('previewImg'), fileKv = $('fileKv'),
      report = $('report'), toast = $('toast');

  function t(key) { return (I18N[lang] && I18N[lang][key]) || I18N.ar[key] || key; }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 2600);
  }

  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $('langBtn').textContent = lang === 'ar' ? 'English' : 'العربية';
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      el.innerHTML = t(el.getAttribute('data-i18n-html'));
    });
    if (activeIndex >= 0) renderActive();
  }
  $('langBtn').addEventListener('click', function () {
    lang = lang === 'ar' ? 'en' : 'ar';
    localStorage.setItem('metalens-lang', lang);
    applyLang();
  });

  // ---------- formatting ----------
  function fmtBytes(n) {
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / 1024 / 1024).toFixed(2) + ' MB';
  }
  function fmtExposure(v) {
    if (v == null) return null;
    if (v >= 1) return v + 's';
    return '1/' + Math.round(1 / v) + 's';
  }
  function fmtDate(s) {
    if (!s) return null;
    var m = String(s).match(/^(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2}):(\d{2})/);
    if (!m) return s;
    return m[1] + '-' + m[2] + '-' + m[3] + ' ' + m[4] + ':' + m[5] + ':' + m[6];
  }
  function fmtFlash(v) {
    if (v == null) return null;
    var fired = (v & 1) === 1;
    var mode = (v >> 3) & 3;
    var parts = [fired ? t('flashOn') : t('flashOff')];
    if (mode === 3) parts.push(t('flashAuto'));
    return parts.join(' · ') + ' (' + v + ')';
  }
  var METERING = { 0: 'Unknown', 1: 'Average', 2: 'Center-weighted', 3: 'Spot', 4: 'Multi-spot', 5: 'Pattern / Matrix', 6: 'Partial' };
  var PROGRAMS = { 0: 'Not defined', 1: 'Manual', 2: 'Program AE', 3: 'Aperture priority', 4: 'Shutter priority', 5: 'Creative', 6: 'Action', 7: 'Portrait', 8: 'Landscape' };
  var ORIENTATIONS = { 1: 'Normal', 2: 'Mirrored', 3: 'Rotated 180°', 4: 'Mirrored + 180°', 5: 'Mirrored + 270°', 6: 'Rotated 90° CW', 7: 'Mirrored + 90°', 8: 'Rotated 270° CW' };

  function kvRows(pairs) {
    var rows = pairs.filter(function (p) { return p[1] !== null && p[1] !== undefined && p[1] !== ''; });
    if (!rows.length) return '';
    return '<dl class="kv">' + rows.map(function (p) {
      return '<dt>' + esc(p[0]) + '</dt><dd' + (p[2] ? ' class="mono"' : '') + '>' + esc(p[1]) + '</dd>';
    }).join('') + '</dl>';
  }
  function card(title, inner) {
    return '<div class="card"><h4>' + esc(title) + '</h4>' + inner + '</div>';
  }

  // ---------- rendering ----------
  function renderFileList() {
    fileList.innerHTML = items.map(function (it, i) {
      return '<div class="filechip' + (i === activeIndex ? ' active' : '') + '" data-i="' + i + '">' +
        '<img src="' + esc(it.url) + '" alt="">' +
        '<div style="min-width:0"><div class="fc-name">' + esc(it.file.name) + '</div>' +
        '<div class="fc-meta">' + esc(it.parsed.format) + ' · ' + esc(fmtBytes(it.file.size)) + '</div></div></div>';
    }).join('');
    fileList.querySelectorAll('.filechip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        activeIndex = parseInt(chip.getAttribute('data-i'), 10);
        renderFileList(); renderActive();
      });
    });
  }

  function renderActive() {
    var it = items[activeIndex];
    if (!it) { mainGrid.hidden = true; return; }
    mainGrid.hidden = false;
    previewImg.src = it.url;
    var p = it.parsed, s = p.summary;
    var w = it.width || p.width, h = it.height || p.height;
    fileKv.innerHTML = kvRows([
      [t('fileName'), it.file.name],
      [t('fileSize'), fmtBytes(it.file.size), 1],
      [t('fileType'), p.format + (it.file.type ? ' · ' + it.file.type : ''), 1],
      [t('dimensions'), w && h ? w + ' × ' + h : null, 1],
      [t('megapixels'), w && h ? (w * h / 1e6).toFixed(1) + ' MP' : null, 1],
      [t('aspect'), w && h ? (w / h).toFixed(3) + ' : 1' : null, 1],
      [t('modified'), it.file.lastModified ? new Date(it.file.lastModified).toLocaleString(lang === 'ar' ? 'ar-JO' : 'en-GB') : null]
    ]).replace(/^<dl class="kv">|<\/dl>$/g, '');

    var html = '';
    if (p.format === 'HEIC') {
      html += '<div class="notice info">' + esc(t('heicNote')) + '</div>';
    } else if (p.error || p.format === 'Unknown') {
      html += '<div class="notice bad">' + esc(t('corrupt')) + '</div>';
    } else if (!s && !(p.text && Object.keys(p.text).length)) {
      html += '<div class="notice warn">' + esc(t('noExif')) + '</div>';
    }

    if (s) {
      var cam = kvRows([
        [t('make'), s.make], [t('model'), s.model],
        [t('lens'), [s.lensMake, s.lensModel].filter(Boolean).join(' — ') || null],
        [t('software'), s.software], [t('artist'), s.artist],
        [t('copyright'), s.copyright], [t('description'), s.description]
      ]);
      if (cam) html += card(t('camera'), cam);

      var cap = kvRows([
        [t('takenAt'), fmtDate(s.dateTimeOriginal), 1],
        [t('digitizedAt'), fmtDate(s.dateTimeDigitized), 1],
        [t('fileDate'), fmtDate(s.dateTime), 1],
        [t('exposure'), fmtExposure(s.exposureTime), 1],
        [t('aperture'), s.fNumber != null ? 'f/' + s.fNumber : null, 1],
        [t('iso'), s.iso, 1],
        [t('focal'), s.focalLength != null ? s.focalLength + ' mm' : null, 1],
        [t('focal35'), s.focalLength35mm != null ? s.focalLength35mm + ' mm' : null, 1],
        [t('flash'), fmtFlash(s.flash)],
        [t('whiteBalance'), s.whiteBalance == null ? null : (s.whiteBalance === 0 ? t('wbAuto') : t('wbManual'))],
        [t('metering'), s.meteringMode == null ? null : (METERING[s.meteringMode] || s.meteringMode)],
        [t('expProgram'), s.exposureProgram == null ? null : (PROGRAMS[s.exposureProgram] || s.exposureProgram)],
        [t('expBias'), s.exposureBias != null ? (s.exposureBias > 0 ? '+' : '') + s.exposureBias + ' EV' : null, 1],
        [t('orientation'), s.orientation == null ? null : (ORIENTATIONS[s.orientation] || s.orientation) + ' (' + s.orientation + ')'],
        [t('colorSpace'), s.colorSpace == null ? null : (s.colorSpace === 1 ? 'sRGB' : s.colorSpace === 65535 ? 'Uncalibrated' : s.colorSpace)]
      ]);
      if (cap) html += card(t('capture'), cap);

      if (s.gps) {
        var g = s.gps;
        var gpsInner = '<div class="gps-coords">' + esc(g.latitude.toFixed(6)) + ', ' + esc(g.longitude.toFixed(6)) + '</div>' +
          '<div style="height:12px"></div>' + kvRows([
            [t('altitude'), g.altitude != null ? g.altitude + ' m' : null, 1],
            [t('speed'), g.speed != null ? g.speed + ' ' + (g.speedRef === 'M' ? 'mph' : g.speedRef === 'N' ? 'kn' : 'km/h') : null, 1],
            [t('direction'), g.direction != null ? g.direction + '°' : null, 1],
            [t('gpsDate'), g.dateStamp ? fmtDate(g.dateStamp.replace(/:/g, '-')) || g.dateStamp : null, 1]
          ]) +
          '<a class="maps-link" href="' + esc(g.mapsUrl) + '" target="_blank" rel="noopener">' + esc(t('openMaps')) + ' ↗</a>';
        html += card(t('gps'), gpsInner);
      }
    }

    if (p.text && Object.keys(p.text).length) {
      html += card(t('textChunks'), kvRows(Object.keys(p.text).map(function (k) {
        return [k, p.text[k]];
      })));
    }

    var details = [];
    if (p.bitDepth != null) details.push([t('bitDepth'), p.bitDepth, 1]);
    if (p.colorType) details.push([t('colorType'), p.colorType]);
    if (p.dpi) details.push([t('dpi'), p.dpi, 1]);
    if (p.time) details.push([t('pngTime'), p.time, 1]);
    if (p.iccProfile) details.push([t('icc'), p.iccProfile]);
    if (p.progressive) details.push([t('progressive'), t('yes')]);
    if (p.interlaced) details.push([t('interlaced'), t('yes')]);
    if (p.animated) details.push([t('animated'), t('yes')]);
    if (p.hasAlpha) details.push([t('alpha'), t('yes')]);
    if (p.lossless) details.push([t('lossless'), t('yes')]);
    if (p.hasXmp) details.push([t('hasXmp'), t('yes')]);
    var struct = p.segments || p.chunks;
    var structHtml = '';
    if (struct && struct.length) {
      structHtml = '<div style="height:12px"></div><div class="chips">' + struct.map(function (c) {
        return '<span class="chip"><b>' + esc(c.name) + '</b> ' + esc(fmtBytes(c.size)) + '</span>';
      }).join('') + '</div>';
    }
    if (details.length || structHtml) {
      html += card(t('details'), kvRows(details) + structHtml);
    }

    if (p.exif && p.exif.raw && p.exif.raw.length) {
      var rows = p.exif.raw.map(function (r) {
        var v = Array.isArray(r.value) ? r.value.join(', ') : String(r.value);
        if (v.length > 120) v = v.slice(0, 120) + '…';
        return '<tr><td class="tag">' + esc(r.ifd) + '</td><td class="tag">' + esc(r.tag) +
          '</td><td class="name">' + esc(r.name) + '</td><td class="val">' + esc(v) + '</td></tr>';
      }).join('');
      html += card(t('rawTags') + ' (' + p.exif.raw.length + ')',
        '<div style="overflow-x:auto"><table class="raw"><thead><tr><th>' + esc(t('group')) +
        '</th><th>' + esc(t('tag')) + '</th><th>' + esc(t('name')) + '</th><th>' + esc(t('value')) +
        '</th></tr></thead><tbody>' + rows + '</tbody></table></div>');
    }

    report.innerHTML = html;
    $('stripBtn').disabled = p.format === 'HEIC' || p.format === 'Unknown';
  }

  function reportObject(it) {
    var p = it.parsed;
    return {
      file: { name: it.file.name, size: it.file.size, type: it.file.type || null,
              format: p.format, width: it.width || p.width || null, height: it.height || p.height || null },
      summary: p.summary || null,
      textChunks: p.text || undefined,
      rawTags: p.exif ? p.exif.raw : [],
      structure: p.segments || p.chunks || undefined
    };
  }

  // ---------- file intake ----------
  function addFiles(fileListLike) {
    var files = Array.prototype.slice.call(fileListLike || []);
    files.forEach(function (file) {
      file.arrayBuffer().then(function (buf) {
        return window.MetaLensExif.parseImageMetadata(buf);
      }).then(function (parsed) {
        var item = { file: file, url: URL.createObjectURL(file), parsed: parsed, width: null, height: null };
        items.push(item);
        activeIndex = items.length - 1;
        renderFileList(); renderActive();
        var img = new Image();
        img.onload = function () {
          item.width = img.naturalWidth; item.height = img.naturalHeight;
          if (items[activeIndex] === item) renderActive();
        };
        img.src = item.url;
      }).catch(function () {
        var item = { file: file, url: URL.createObjectURL(file),
                     parsed: { format: 'Unknown', error: 'read failed' }, width: null, height: null };
        items.push(item);
        activeIndex = items.length - 1;
        renderFileList(); renderActive();
      });
    });
  }

  dropzone.addEventListener('click', function () { fileInput.click(); });
  dropzone.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); }
  });
  fileInput.addEventListener('change', function () {
    addFiles(fileInput.files);
    fileInput.value = '';
  });
  ['dragenter', 'dragover'].forEach(function (ev) {
    dropzone.addEventListener(ev, function (e) { e.preventDefault(); dropzone.classList.add('drag'); });
  });
  ['dragleave', 'drop'].forEach(function (ev) {
    dropzone.addEventListener(ev, function (e) { e.preventDefault(); dropzone.classList.remove('drag'); });
  });
  dropzone.addEventListener('drop', function (e) {
    if (e.dataTransfer) addFiles(e.dataTransfer.files);
  });
  document.addEventListener('paste', function (e) {
    if (e.clipboardData && e.clipboardData.files && e.clipboardData.files.length) {
      addFiles(e.clipboardData.files);
    }
  });

  // ---------- actions ----------
  function download(blob, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
  }
  function baseName(name) { return name.replace(/\.[^.]+$/, ''); }

  $('copyJsonBtn').addEventListener('click', function () {
    var it = items[activeIndex]; if (!it) return;
    var text = JSON.stringify(reportObject(it), null, 2);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { showToast(t('copied')); });
    }
  });
  $('downloadJsonBtn').addEventListener('click', function () {
    var it = items[activeIndex]; if (!it) return;
    download(new Blob([JSON.stringify(reportObject(it), null, 2)], { type: 'application/json' }),
             baseName(it.file.name) + '-metadata.json');
  });
  $('stripBtn').addEventListener('click', function () {
    var it = items[activeIndex]; if (!it) return;
    var img = new Image();
    img.onload = function () {
      try {
        var canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        canvas.getContext('2d').drawImage(img, 0, 0);
        var asPng = it.parsed.format === 'PNG';
        canvas.toBlob(function (blob) {
          if (!blob) { showToast(t('stripFail')); return; }
          download(blob, baseName(it.file.name) + '-clean.' + (asPng ? 'png' : 'jpg'));
          showToast(t('stripped'));
        }, asPng ? 'image/png' : 'image/jpeg', 0.92);
      } catch (e) { showToast(t('stripFail')); }
    };
    img.onerror = function () { showToast(t('stripFail')); };
    img.src = it.url;
  });
  $('clearBtn').addEventListener('click', function () {
    items.forEach(function (it) { URL.revokeObjectURL(it.url); });
    items = []; activeIndex = -1;
    renderFileList(); renderActive();
  });

  applyLang();
})();
