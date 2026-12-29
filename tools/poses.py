from pathlib import Path
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(Path('build/assets/stella.glb').resolve()))
s=bpy.context.scene
a=next(o for o in s.objects if o.type=='ARMATURE')
print('animation length',[(k.name,k.frame_range[:])for k in bpy.data.actions])
names=['hand.r_039','hand.l_064','foot.r_0179','foot.l_0135','head.x_057']
for n in [1,6,12,18,21,25,30,36,42,48,55,61,75,88,99,107,113,120,150,240,360,432,520,600,730]:
    s.frame_set(n)
    print('FRAME',n,' '.join(str(tuple(round(k,2) for k in a.matrix_world@a.pose.bones.get(b).head)) for b in names))
for o in s.objects:
    if o.type=='MESH' and o.data.materials and o.data.materials[0].name!='line':
        print('MESH',o.name,o.data.name,o.data.materials[0].name)
