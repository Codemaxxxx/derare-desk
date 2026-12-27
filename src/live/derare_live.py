bl_info = {
    "name": "Derare Desk Live",
    "author": "Derare Studio",
    "version": (1, 0, 0),
    "blender": (4, 0, 0),
    "location": "Runs in the background",
    "description": "Sends viewport snapshots and finished renders to the Live room of Derare Desk",
    "category": "System",
}

# What it does
# - Every 20 seconds, if the scene changed, it saves a viewport snapshot.
# - After every F12 render it saves the render and how long it took.
# Files go to Documents/Derare Desk/Live/Blender/<file name>/ (last 60 kept).
# Snapshots use the scene's output format: keep it PNG or JPEG.

import bpy, os, json, time
from bpy.app.handlers import persistent

LIVE = os.path.join(os.path.expanduser("~"), "Documents", "Derare Desk", "Live", "Blender")
EVERY = 20.0
KEEP = 60
state = {"changed": False, "busy": False, "render_start": None}


def doc_name():
    p = bpy.data.filepath
    return os.path.splitext(os.path.basename(p))[0] if p else "untitled"


def out_dir():
    d = os.path.join(LIVE, doc_name())
    os.makedirs(d, exist_ok=True)
    return d


def ext():
    f = bpy.context.scene.render.image_settings.file_format
    return {"JPEG": ".jpg", "PNG": ".png"}.get(f)


def prune(d):
    files = sorted(f for f in os.listdir(d) if f.lower().endswith((".jpg", ".png")))
    for f in files[:-KEEP]:
        try:
            os.remove(os.path.join(d, f))
        except OSError:
            pass


def write_info(d, render_secs=None):
    sc = bpy.context.scene
    r = sc.render
    path = os.path.join(d, "info.json")
    info = {}
    if os.path.exists(path):
        try:
            with open(path, encoding="utf-8") as fh:
                info = json.load(fh)
        except Exception:
            info = {}
    samples = None
    if r.engine == "CYCLES":
        samples = sc.cycles.samples
    elif hasattr(sc, "eevee"):
        samples = getattr(sc.eevee, "taa_render_samples", None)
    info.update({
        "app": "Blender",
        "name": os.path.basename(bpy.data.filepath) or "untitled.blend",
        "file": bpy.data.filepath,
        "engine": r.engine.replace("BLENDER_", "").replace("_", " ").title(),
        "samples": samples,
        "resolution": "%d×%d" % (r.resolution_x * r.resolution_percentage // 100, r.resolution_y * r.resolution_percentage // 100),
        "objects": len(sc.objects),
        "camera": sc.camera.name if sc.camera else "",
        "updated": time.time(),
    })
    if render_secs is not None:
        info["lastRender"] = {"at": time.time(), "seconds": round(render_secs, 1)}
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(info, fh, ensure_ascii=False)


def find_view():
    wm = bpy.context.window_manager
    for w in wm.windows:
        for a in w.screen.areas:
            if a.type == "VIEW_3D":
                for rg in a.regions:
                    if rg.type == "WINDOW":
                        return w, a, rg
    return None


def snapshot():
    e = ext()
    v = find_view()
    if not e or not v:
        return
    w, a, rg = v
    state["busy"] = True
    try:
        with bpy.context.temp_override(window=w, area=a, region=rg):
            bpy.ops.render.opengl(view_context=True)
        img = bpy.data.images.get("Render Result")
        if img:
            d = out_dir()
            img.save_render(os.path.join(d, time.strftime("%Y%m%d-%H%M%S") + e))
            write_info(d)
            prune(d)
    except Exception as err:
        print("Derare Desk Live:", err)
    finally:
        state["busy"] = False
        state["changed"] = False


def tick():
    if state["changed"] and not state["busy"]:
        snapshot()
    return EVERY


@persistent
def on_change(scene, depsgraph):
    if not state["busy"]:
        state["changed"] = True


@persistent
def on_render_start(scene, *_):
    state["render_start"] = time.time()


@persistent
def on_render_done(scene, *_):
    e = ext()
    img = bpy.data.images.get("Render Result")
    if not e or not img:
        return
    secs = time.time() - state["render_start"] if state["render_start"] else None
    try:
        d = out_dir()
        img.save_render(os.path.join(d, time.strftime("%Y%m%d-%H%M%S") + "-render" + e))
        write_info(d, secs if secs is not None else 0)
        prune(d)
    except Exception as err:
        print("Derare Desk Live:", err)


@persistent
def on_load(*_):
    state["changed"] = True


def register():
    bpy.app.handlers.depsgraph_update_post.append(on_change)
    bpy.app.handlers.render_init.append(on_render_start)
    bpy.app.handlers.render_complete.append(on_render_done)
    bpy.app.handlers.load_post.append(on_load)
    if not bpy.app.timers.is_registered(tick):
        bpy.app.timers.register(tick, first_interval=EVERY, persistent=True)


def unregister():
    for lst, fn in ((bpy.app.handlers.depsgraph_update_post, on_change),
                    (bpy.app.handlers.render_init, on_render_start),
                    (bpy.app.handlers.render_complete, on_render_done),
                    (bpy.app.handlers.load_post, on_load)):
        if fn in lst:
            lst.remove(fn)
    if bpy.app.timers.is_registered(tick):
        bpy.app.timers.unregister(tick)
