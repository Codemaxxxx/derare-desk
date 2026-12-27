// Derare Desk Live – Photoshop
// Saves a small JPEG of the document to Documents/Derare Desk/Live/Photoshop/<name>/
// Set it up once: File > Scripts > Script Events Manager > tick "Enable Events to Run Scripts/Actions",
// Photoshop Event "Save Document", Script "Browse…" this file, Add, Done.
#target photoshop
(function () {
  if (!app.documents.length) return;
  var doc = app.activeDocument;
  var base = doc.name.replace(/\.[^.]+$/, '');
  var dir = new Folder(Folder.myDocuments + '/Derare Desk/Live/Photoshop/' + base);
  if (!dir.exists) dir.create();
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function q(s) { return '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"'; }
  var d = new Date();
  var stamp = d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + '-' + p2(d.getHours()) + p2(d.getMinutes()) + p2(d.getSeconds());
  var keepUnits = app.preferences.rulerUnits;
  app.preferences.rulerUnits = Units.PIXELS;
  var w = doc.width.as('px'), h = doc.height.as('px');
  var dup = doc.duplicate(base + ' live', true);
  try {
    if (dup.mode != DocumentMode.RGB) dup.changeMode(ChangeMode.RGB);
    if (dup.bitsPerChannel != BitsPerChannelType.EIGHT) dup.bitsPerChannel = BitsPerChannelType.EIGHT;
    if (w > 1600) dup.resizeImage(UnitValue(1600, 'px'), null, null, ResampleMethod.BICUBIC);
    var opt = new ExportOptionsSaveForWeb();
    opt.format = SaveDocumentType.JPEG; opt.quality = 72; opt.includeProfile = false;
    dup.exportDocument(new File(dir.fsName + '/' + stamp + '.jpg'), ExportType.SAVEFORWEB, opt);
  } finally {
    dup.close(SaveOptions.DONOTSAVECHANGES);
    app.preferences.rulerUnits = keepUnits;
  }
  var path = ''; try { path = doc.fullName.fsName; } catch (e) {}
  var info = new File(dir.fsName + '/info.json');
  info.encoding = 'UTF-8'; info.open('w');
  info.write('{"app":"Photoshop","name":' + q(doc.name) + ',"file":' + q(path) + ',"resolution":"' + Math.round(w) + '\u00d7' + Math.round(h) + '","layers":' + doc.layers.length + ',"updated":' + (d.getTime() / 1000) + '}');
  info.close();
  var all = dir.getFiles('*.jpg'); all.sort(function (a, b) { return a.name < b.name ? -1 : 1; });
  for (var i = 0; i < all.length - 60; i++) all[i].remove();
})();
