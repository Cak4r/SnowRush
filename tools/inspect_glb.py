import sys,json,struct
from pathlib import Path
def show(p):
    with p.open('rb') as f:
        typ,ver,total,l,magic=struct.unpack('<4sIIII',f.read(20))
        doc=json.loads(f.read(l))
    print(p.name,'nodes',len(doc.get('nodes',[])),'mesh',len(doc['meshes']),'materials',len(doc.get('materials',[])),'animation',len(doc.get('animations',[])),'extensions',doc.get('extensionsUsed'))
    print([(m.get('name','')[:38],len(m['primitives']),[doc['accessors'][p['attributes']['POSITION']]['count'] for p in m['primitives']][:8]) for m in doc['meshes'][:13]])
    print([(m.get('name','')[:18],m.get('alphaMode'),m.get('pbrMetallicRoughness',{}).get('baseColorTexture')) for m in doc.get('materials',[])][:19])
    print('textures',len(doc.get('images',[])), 'extensions required',doc.get('extensionsRequired'))
    out=Path('build')/(p.stem+'-meta.json')
    out.write_text(json.dumps(doc,ensure_ascii=False,indent=1),encoding='utf-8')
    if '--blender' not in sys.argv:return
    import bpy
    from mathutils import Vector
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(p.resolve()),import_pack_images=True)
    print('frames',bpy.context.scene.frame_start,bpy.context.scene.frame_end)
    for o in bpy.context.scene.objects:
        if o.type=='MESH':
            vert=[o.matrix_world@Vector(pt) for pt in o.bound_box]
            a,b=[[round(op(v[k] for v in vert),3) for k in range(3)]for op in [min,max]]
            print(o.name,len(o.data.polygons),a,b)
        if o.type=='ARMATURE':
            print('armature',o.name,len(o.data.bones))
            Path('build/'+p.stem+'-bones.txt').write_text('\n'.join(x.name+'  '+str([round(v,4) for v in o.matrix_world@x.head_local]) for x in o.data.bones),encoding='utf8')
    print([(i.name[:27],list(i.size)) for i in list(bpy.data.images)[:16]])
if __name__=='__main__':
    for name in sys.argv[1:]:
        if name.startswith('--'):continue
        show(Path(name))
