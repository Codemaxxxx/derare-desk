// Derare Desk Live – Illustrator
// Sends the active artboard as a JPEG to Documents/Derare Desk/Live/Illustrator/<name>/
// Illustrator has no "on save" hook, so you send it yourself:
// Window > Actions > new action "Send to Derare Desk", Function key Ctrl+Shift+P (or another free key),
// then in the Actions menu: Insert Menu Item > File > Scripts > this file (put it in Illustrator's Presets/Scripts folder first).
#target illustrator
(function () {
  if (!app.documents.length) return;
  var doc = app.activeDocument;
  var base = doc.name.replace(/\.[^.]+$/, '');
  var dir = new Folder(Folder.myDocuments + '/Derare Desk/Live/Illustrator/' + base);
  if (!dir.exists) dir.create();
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function q(s) { return '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"'; }
  var d = new Date();
  var stamp = d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + '-' + p2(d.getHours()) + p2(d.getMinutes()) + p2(d.getSeconds());
  var ab = doc.artboards[doc.artboards.getActiveArtboardIndex()];
  var r = ab.artboardRect, w = r[2] - r[0];
  var opt = new ExportOptionsJPEG();
  opt.artBoardClipping = true;
  opt.qualitySetting = 72;
  opt.antiAliasing = true;
  var scale = Math.min(300, Math.max(25, 1600 / w * 100));
  opt.horizontalScale = scale; opt.verticalScale = scale;
  doc.exportFile(new File(dir.fsName + '/' + stamp + '.jpg'), ExportType.JPEG, opt);
  var path = ''; try { path = doc.fullName.fsName; } catch (e) {}
  var info = new File(dir.fsName + '/info.json');
  info.encoding = 'UTF-8'; info.open('w');
  info.write('{"app":"Illustrator","name":' + q(doc.name) + ',"file":' + q(path) + ',"artboard":' + q(ab.name) + ',"updated":' + (d.getTime() / 1000) + '}');
  info.close();
  var all = dir.getFiles('*.jpg'); all.sort(function (a, b) { return a.name < b.name ? -1 : 1; });
  for (var i = 0; i < all.length - 60; i++) all[i].remove();
})();
