"""Gera o toca-discos 3D do site e exporta assets/3d/turntable.glb.

Uso (na raiz do repositório):
  blender -b -P tools/blender/turntable.py -- --out assets/3d/turntable.glb [--render pasta/preview]

Convenções para o site (Three.js):
  - Platter: gira em torno do eixo vertical.
  - Record: disco de vinil que é trocado a cada música.
  - TonearmPivot: empty no eixo do braço; girar no eixo vertical leva a agulha ao disco.
  - LedRing / TargetLight: materiais emissivos que acendem quando toca.
"""

import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
out_path = Path(argv[argv.index("--out") + 1]) if "--out" in argv else Path("assets/3d/turntable.glb")
render_dir = Path(argv[argv.index("--render") + 1]) if "--render" in argv else None

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"

PLINTH_W, PLINTH_D, PLINTH_H = 0.45, 0.35, 0.068
FOOT_H = 0.022
DECK_Z = FOOT_H + PLINTH_H
PLATTER_C = Vector((-0.045, 0.004, 0.0))
PLATTER_R, PLATTER_H = 0.166, 0.03
PIVOT = Vector((0.158, 0.098, 0.0))
ARM_LENGTH = 0.232


def material(name, color, metallic=0.0, roughness=0.5, emission=None, strength=0.0, clearcoat=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if clearcoat:
        bsdf.inputs["Coat Weight"].default_value = clearcoat
        bsdf.inputs["Coat Roughness"].default_value = 0.08
    if emission:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = strength
    return mat


M = {
    "body": material("Body", (0.018, 0.018, 0.02), 0.0, 0.42, clearcoat=0.2),
    "deck": material("Deck", (0.045, 0.046, 0.05), 0.85, 0.42),
    "alu": material("Aluminium", (0.72, 0.72, 0.74), 1.0, 0.22),
    "chrome": material("Chrome", (0.86, 0.86, 0.88), 1.0, 0.08),
    "rubber": material("Rubber", (0.012, 0.012, 0.012), 0.0, 0.9),
    "felt": material("Felt", (0.02, 0.02, 0.024), 0.0, 0.95),
    "vinyl": material("Vinyl", (0.006, 0.006, 0.007), 0.0, 0.32, clearcoat=0.25),
    "label": material("Label", (0.92, 0.9, 0.84), 0.0, 0.6),
    "black_plastic": material("BlackPlastic", (0.03, 0.03, 0.032), 0.0, 0.35),
    "accent": material("Accent", (0.24, 0.36, 1.0), 0.0, 0.3, emission=(0.24, 0.36, 1.0), strength=0.0),
    "warm": material("Warm", (1.0, 0.82, 0.55), 0.0, 0.3, emission=(1.0, 0.8, 0.5), strength=0.0),
    "print": material("Print", (0.62, 0.62, 0.64), 1.0, 0.3),
}


def activate(obj):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj


def finish(obj, name, mat, bevel=0.0, segments=3, smooth=True, parent=None):
    obj.name = name
    activate(obj)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if bevel:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel
        mod.segments = segments
        mod.limit_method = "ANGLE"
        mod.angle_limit = math.radians(40)
        mod.harden_normals = True
        bpy.ops.object.modifier_apply(modifier=mod.name)
    if smooth:
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
        obj.matrix_parent_inverse = parent.matrix_world.inverted()
    return obj


def box(name, size, loc, mat, bevel=0.0, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.scale = size
    return finish(obj, name, mat, bevel, parent=parent)


def cylinder(name, radius, depth, loc, mat, verts=128, bevel=0.0, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    return finish(bpy.context.active_object, name, mat, bevel, parent=parent)


def join(objects, name):
    activate(objects[0])
    for obj in objects[1:]:
        obj.select_set(True)
    bpy.ops.object.join()
    joined = bpy.context.active_object
    joined.name = name
    return joined


# Plinth: corpo laqueado preto + tampo de alumínio escovado escuro
body = box("Body", (PLINTH_W, PLINTH_D, PLINTH_H - 0.006), (0, 0, FOOT_H + (PLINTH_H - 0.006) / 2), M["body"], bevel=0.008)
deck = box("Deck", (PLINTH_W - 0.004, PLINTH_D - 0.004, 0.006), (0, 0, DECK_Z - 0.003), M["deck"], bevel=0.002)

for i, (sx, sy) in enumerate([(-1, -1), (1, -1), (-1, 1), (1, 1)]):
    x, y = sx * (PLINTH_W / 2 - 0.05), sy * (PLINTH_D / 2 - 0.05)
    cylinder(f"Foot{i}", 0.032, FOOT_H, (x, y, FOOT_H / 2), M["rubber"], verts=64, bevel=0.003)
    cylinder(f"FootRing{i}", 0.034, 0.004, (x, y, FOOT_H - 0.002), M["alu"], verts=64, bevel=0.001)

# Platter com pontos estroboscópicos na borda
platter_z = DECK_Z + 0.004 + PLATTER_H / 2
platter = cylinder("PlatterBody", PLATTER_R, PLATTER_H, (PLATTER_C.x, PLATTER_C.y, platter_z), M["alu"], bevel=0.0025)
dots = []
for row in range(3):
    for k in range(90):
        a = 2 * math.pi * k / 90 + row * 0.02
        r = PLATTER_R + 0.0004
        z = platter_z - 0.008 + row * 0.008
        bpy.ops.mesh.primitive_cube_add(size=1, location=(PLATTER_C.x + r * math.cos(a), PLATTER_C.y + r * math.sin(a), z), rotation=(0, 0, a))
        dot = bpy.context.active_object
        dot.scale = (0.0012, 0.0028, 0.0028)
        dots.append(dot)
dots_mesh = join(dots, "StrobeDots")
finish(dots_mesh, "StrobeDots", M["deck"], smooth=False)
slipmat = cylinder("Slipmat", PLATTER_R - 0.004, 0.003, (PLATTER_C.x, PLATTER_C.y, platter_z + PLATTER_H / 2 + 0.0015), M["felt"])
spindle = cylinder("Spindle", 0.0036, 0.022, (PLATTER_C.x, PLATTER_C.y, platter_z + PLATTER_H / 2 + 0.011), M["chrome"], verts=32, bevel=0.0012)

bpy.ops.object.empty_add(type="PLAIN_AXES", location=(PLATTER_C.x, PLATTER_C.y, platter_z))
platter_root = bpy.context.active_object
platter_root.name = "Platter"
for part in (platter, dots_mesh, slipmat, spindle):
    part.parent = platter_root
    part.matrix_parent_inverse = platter_root.matrix_world.inverted()

# Disco de vinil (com sulcos em anéis levemente diferentes) e selo
record_z = platter_z + PLATTER_H / 2 + 0.003 + 0.001
bpy.ops.object.empty_add(type="PLAIN_AXES", location=(PLATTER_C.x, PLATTER_C.y, record_z))
record_root = bpy.context.active_object
record_root.name = "Record"
cylinder("RecordVinyl", 0.1524, 0.0018, (PLATTER_C.x, PLATTER_C.y, record_z), M["vinyl"], verts=180, bevel=0.0006, parent=record_root)
cylinder("RecordLabel", 0.05, 0.0021, (PLATTER_C.x, PLATTER_C.y, record_z), M["label"], verts=128, parent=record_root)

# Braço (tonearm) montado num empty no eixo de giro
arm_z = DECK_Z + 0.046
cylinder("ArmBase", 0.034, 0.012, (PIVOT.x, PIVOT.y, DECK_Z + 0.006), M["alu"], verts=96, bevel=0.002)
cylinder("ArmBaseRing", 0.026, 0.01, (PIVOT.x, PIVOT.y, DECK_Z + 0.017), M["black_plastic"], verts=96, bevel=0.0015)
cylinder("AntiSkate", 0.011, 0.008, (PIVOT.x + 0.03, PIVOT.y + 0.035, DECK_Z + 0.004), M["alu"], verts=48, bevel=0.001)

bpy.ops.object.empty_add(type="PLAIN_AXES", location=(PIVOT.x, PIVOT.y, arm_z))
pivot = bpy.context.active_object
pivot.name = "TonearmPivot"

cylinder("Gimbal", 0.016, 0.034, (PIVOT.x, PIVOT.y, arm_z - 0.012), M["chrome"], verts=64, bevel=0.002, parent=pivot)
cylinder("GimbalCap", 0.018, 0.006, (PIVOT.x, PIVOT.y, arm_z + 0.006), M["black_plastic"], verts=64, bevel=0.0015, parent=pivot)

# tubo em "S" suave: três segmentos
arm_points = [
    Vector((PIVOT.x, PIVOT.y, arm_z)),
    Vector((PIVOT.x - 0.006, PIVOT.y - 0.07, arm_z)),
    Vector((PIVOT.x + 0.004, PIVOT.y - 0.15, arm_z)),
    Vector((PIVOT.x - 0.004, PIVOT.y - ARM_LENGTH + 0.03, arm_z - 0.004)),
]
for i in range(len(arm_points) - 1):
    a, b = arm_points[i], arm_points[i + 1]
    mid = (a + b) / 2
    direction = b - a
    length = direction.length
    rot = direction.to_track_quat("Z", "Y").to_euler()
    cylinder(f"ArmTube{i}", 0.0042, length + 0.004, mid, M["chrome"], verts=32, rot=rot, parent=pivot)
for i, p in enumerate(arm_points[1:-1]):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.0042, location=p, segments=24, ring_count=12)
    finish(bpy.context.active_object, f"ArmJoint{i}", M["chrome"], parent=pivot)

cylinder("ArmRear", 0.0048, 0.07, (PIVOT.x, PIVOT.y + 0.035, arm_z), M["chrome"], verts=32, rot=(math.radians(90), 0, 0), parent=pivot)
cylinder("Counterweight", 0.018, 0.032, (PIVOT.x, PIVOT.y + 0.058, arm_z), M["black_plastic"], verts=64, bevel=0.002, rot=(math.radians(90), 0, 0), parent=pivot)
cylinder("CounterweightRing", 0.0185, 0.006, (PIVOT.x, PIVOT.y + 0.045, arm_z), M["alu"], verts=64, bevel=0.001, rot=(math.radians(90), 0, 0), parent=pivot)

head = arm_points[-1]
head_offset = math.radians(22)
box("Headshell", (0.019, 0.05, 0.004), (head.x - 0.006, head.y - 0.022, head.z - 0.002), M["black_plastic"], bevel=0.0015, rot=(0, 0, head_offset), parent=pivot)
cylinder("FingerLift", 0.0018, 0.022, (head.x + 0.006, head.y - 0.028, head.z - 0.001), M["chrome"], verts=16, rot=(0, math.radians(90), head_offset), parent=pivot)
box("Cartridge", (0.016, 0.022, 0.014), (head.x - 0.007, head.y - 0.026, head.z - 0.011), M["accent"], bevel=0.0015, rot=(0, 0, head_offset), parent=pivot)
bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=0.0012, radius2=0.0002, depth=0.006, location=(head.x - 0.008, head.y - 0.03, head.z - 0.021), rotation=(math.radians(180), 0, 0))
finish(bpy.context.active_object, "Stylus", M["chrome"], parent=pivot)

# Descanso do braço
rest = Vector((PIVOT.x + 0.006, PIVOT.y - 0.17, 0))
cylinder("ArmRestPost", 0.004, 0.036, (rest.x, rest.y, DECK_Z + 0.018), M["chrome"], verts=24)
box("ArmRestCradle", (0.014, 0.008, 0.006), (rest.x, rest.y, DECK_Z + 0.038), M["black_plastic"], bevel=0.0015)

# Controles: start/stop, 33/45, pitch, power e luz-alvo
box("StartStop", (0.044, 0.03, 0.006), (-0.178, -0.14, DECK_Z + 0.003), M["black_plastic"], bevel=0.0018)
box("LedRing", (0.046, 0.002, 0.003), (-0.178, -0.1245, DECK_Z + 0.0015), M["accent"])
box("Speed33", (0.022, 0.014, 0.005), (-0.13, -0.146, DECK_Z + 0.0025), M["black_plastic"], bevel=0.0015)
box("Speed45", (0.022, 0.014, 0.005), (-0.103, -0.146, DECK_Z + 0.0025), M["black_plastic"], bevel=0.0015)
cylinder("PowerKnob", 0.012, 0.014, (-0.2, -0.155, DECK_Z + 0.007), M["alu"], verts=48, bevel=0.0015)
box("PitchSlot", (0.008, 0.12, 0.002), (0.19, -0.075, DECK_Z + 0.0005), M["rubber"])
box("PitchFader", (0.02, 0.012, 0.012), (0.19, -0.075, DECK_Z + 0.006), M["alu"], bevel=0.002)
cylinder("TargetLightBase", 0.009, 0.012, (-0.2, 0.15, DECK_Z + 0.006), M["alu"], verts=48, bevel=0.0012)
cylinder("TargetLight", 0.006, 0.004, (-0.2, 0.15, DECK_Z + 0.014), M["warm"], verts=32)
for x in (-0.12, 0.12):
    box(f"Hinge{x:+.2f}", (0.04, 0.014, 0.012), (x, PLINTH_D / 2 - 0.004, DECK_Z + 0.002), M["black_plastic"], bevel=0.002)

# Assinatura gravada no tampo
bpy.ops.object.text_add(location=(0.17, -0.155, DECK_Z + 0.0002))
text = bpy.context.active_object
text.data.body = "VEIGH  ·  SUPERNOVA"
text.data.size = 0.0085
text.data.extrude = 0.0003
text.data.align_x = "RIGHT"
bpy.ops.object.convert(target="MESH")
finish(text, "Signature", M["print"], smooth=False)

bpy.ops.object.empty_add(type="PLAIN_AXES", location=(0, 0, 0))
root = bpy.context.active_object
root.name = "Turntable"
for obj in list(bpy.data.objects):
    if obj is not root and obj.parent is None:
        obj.parent = root

out_path.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=str(out_path),
    export_format="GLB",
    export_yup=True,
    export_apply=True,
    export_cameras=False,
    export_lights=False,
)
print(f"EXPORTED {out_path}")

if render_dir:
    render_dir.mkdir(parents=True, exist_ok=True)
    world = bpy.data.worlds.new("World")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.012, 0.012, 0.016, 1)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.25
    scene.world = world

    def area(name, loc, energy, size, color=(1, 1, 1)):
        light = bpy.data.lights.new(name, "AREA")
        light.energy = energy
        light.size = size
        light.color = color
        obj = bpy.data.objects.new(name, light)
        obj.location = loc
        direction = Vector((0, 0, 0.1)) - Vector(loc)
        obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
        scene.collection.objects.link(obj)

    area("Key", (1.2, -1.0, 1.6), 260, 0.35)
    area("Fill", (-1.4, -0.6, 0.9), 70, 0.5, (0.7, 0.78, 1.0))
    area("Rim", (-0.2, 1.4, 0.9), 160, 0.3)

    cam_data = bpy.data.cameras.new("Cam")
    cam_data.lens = 50
    cam = bpy.data.objects.new("Cam", cam_data)
    scene.collection.objects.link(cam)
    scene.camera = cam
    try:
        bpy.ops.preferences.addon_enable(module="cycles")
    except Exception:
        pass
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 48
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 1200
    scene.render.resolution_y = 750
    scene.render.film_transparent = False

    views = {
        "hero": ((0.55, -0.62, 0.55), (0.0, 0.0, 0.09)),
        "top": ((0.0, -0.05, 1.05), (0.0, 0.0, 0.09)),
        "arm": ((0.42, -0.12, 0.28), (0.1, 0.02, 0.1)),
    }
    for name, (loc, target) in views.items():
        cam.location = loc
        cam.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        scene.render.filepath = str(render_dir / f"{name}.png")
        bpy.ops.render.render(write_still=True)
        print(f"RENDERED {name}")
