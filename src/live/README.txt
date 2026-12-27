Derare Desk Live
================
These small helpers put a preview of what you are working on into
Documents\Derare Desk\Live. The Live room of Derare Desk (the installed
Windows app) reads that folder and shows the newest picture, a history of
snapshots and the file's details. Nothing leaves your PC.

Blender (automatic)
  Edit > Preferences > Add-ons > Install from Disk (the arrow at the top right) >
  pick derare_live.py > tick "Derare Desk Live". Then save your .blend file once.
  It saves a viewport snapshot every 20 s while the scene changes, and every
  F12 render. Keep the output format PNG or JPEG.

Photoshop (on save)
  File > Scripts > Script Events Manager. Tick "Enable Events to Run Scripts/Actions".
  Photoshop Event: Save Document. Script: Browse... > photoshop.jsx. Add. Done.

InDesign (on save)
  Copy indesign.jsx into InDesign's "Startup Scripts" folder and restart InDesign:
  Window > Utilities > Scripts > right-click "User" > Reveal in Explorer.
  Go one folder up and open (or make) "Startup Scripts". Each save exports the page you are on.

Illustrator (Ctrl+Shift+P)
  Copy illustrator.jsx into Illustrator's Presets\<language>\Scripts folder and restart.
  Window > Actions > New Action "Send to Derare Desk", Function Key: Ctrl+Shift+P (or any free key) > Record.
  Actions menu > Insert Menu Item > File > Scripts > illustrator.jsx > OK. Stop recording.

Each app keeps its last 60 pictures per file.
