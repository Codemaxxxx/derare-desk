// Derare Desk Live – InDesign
// Exports the page you are on as a JPEG each time you save, to Documents/Derare Desk/Live/InDesign/<name>/
// Set it up once: put this file in InDesign's "startup scripts" folder
// (Window > Utilities > Scripts, right-click "User" > Reveal in Explorer, go one folder up,
// make a folder named "Startup Scripts" next to "Scripts Panel" if there is none), then restart InDesign.
#targetengine "derareLive"
(function () {
  var NAME = 'derareLiveAfterSave';
  for (var i = app.eventListeners.length - 1; i >= 0; i--) {
    if (app.eventListeners[i].name == NAME) app.eventListeners[i].remove();
  }
  var l = app.addEventListener('afterSave', onSave);
  l.name = NAME;

  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function q(s) { return '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"'; }

  function onSave(ev) {
    try {
      var doc = ev.target;
      if (!(doc && doc.constructor && doc.constructor.name == 'Document')) doc = app.activeDocument;
      send(doc);
    } catch (e) {}
  }

  function send(doc) {
    var base = doc.name.replace(/\.[^.]+$/, '');
    var dir = new Folder(Folder.myDocuments + '/Derare Desk/Live/InDesign/' + base);
    if (!dir.exists) dir.create();
    var d = new Date();
    var stamp = d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + '-' + p2(d.getHours()) + p2(d.getMinutes()) + p2(d.getSeconds());
    var page = '1';
    try { page = app.activeWindow.activePage.name; } catch (e) {}
    var jp = app.jpegExportPreferences;
    jp.jpegExportRange = ExportRangeOrAllPages.EXPORT_RANGE;
    jp.pageString = page;
    jp.exportResolution = 110;
    jp.jpegQuality = JPEGOptionsQuality.MEDIUM;
    jp.jpegColorSpace = JpegColorSpaceEnum.RGB;
    doc.exportFile(ExportFormat.JPG, new File(dir.fsName + '/' + stamp + '.jpg'), false);
    var info = new File(dir.fsName + '/info.json');
    info.encoding = 'UTF-8'; info.open('w');
    info.write('{"app":"InDesign","name":' + q(doc.name) + ',"file":' + q(doc.fullName.fsName) + ',"page":' + q(page) + ',"pages":' + doc.pages.length + ',"updated":' + (d.getTime() / 1000) + '}');
    info.close();
    var all = dir.getFiles('*.jpg'); all.sort(function (a, b) { return a.name < b.name ? -1 : 1; });
    for (var i = 0; i < all.length - 60; i++) all[i].remove();
  }
})();
