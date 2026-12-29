"""Run from the project directory in Blender 4.5's Python after tools/meshes.cjs."""
import bpy, bmesh, math, json, random, sys
from mathutils import Vector, Quaternion, Matrix
from pathlib import Path
root=Path.cwd()
scene=bpy.context.scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='BLENDER_EEVEE_NEXT'
scene.view_settings.view_transform='Standard'
palette=bpy.data.materials.new("Snow Rush · Vertex paint")
palette.use_nodes=True
ns=palette.node_tree.nodes
col=ns.new("ShaderNodeVertexColor")
col.layer_name='Color'
mat=ns.get('Principled BSDF')
mat.inputs['Roughness'].default_value=.64
palette.node_tree.links.new(col.outputs[0],mat.inputs['Base Color'])
def linear(v):
    return v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4
def points(a):
    return [(a[i],-a[i+2],a[i+1]) for i in range(0,len(a),3)]
def rig(m,coll,par=None):
    geo=None
    if 'position' in m:
        geo=bpy.data.meshes.new(m['name'])
        idx=m['indices']
        faces=[idx[i:i+3] for i in range(0,len(idx),3)]
        geo.from_pydata(points(m['position']),[],faces)
        geo.materials.append(palette)
        geo.update()
        geo.polygons.foreach_set('use_smooth',[True]*len(faces))
        geo.normals_split_custom_set_from_vertices(points(m['normal']))
        attr=geo.color_attributes.new('Color','FLOAT_COLOR','POINT')
        rgb=m['color']
        attr.data.foreach_set('color',[ch for j in range(0,len(rgb),3) for ch in (linear(rgb[j]),linear(rgb[j+1]),linear(rgb[j+2]),1.)])
    ob=bpy.data.objects.new(m['name'],geo)
    coll.objects.link(ob)
    ob.parent=par
    if not geo: ob.empty_display_size=.12
    ob.location=points(m['p'])[0]
    x,y,z,w=m['q'];ob.rotation_mode='QUATERNION';ob.rotation_quaternion=Quaternion((w,x,-z,y))
    sx,sy,sz=m['s'];ob.scale=(sx,sz,sy)
    for c in m['children']:rig(c,coll,ob)
    return ob
def save():
    for i,m in enumerate(json.loads((root/'build/meshdata.json').read_text(encoding='utf-8'))):
        co=bpy.data.collections.new('%02d · %s'%(i+1,m['name']))
        scene.collection.children.link(co)
        ob=rig(m,co)
        ob.location=((-5.7,-2.6,.3,3.45,6.17,-4.85,.55,5.38)[i],(1.98 if i<5 else -1.94),0)
        ob.rotation_quaternion=Quaternion((0,0,1),math.pi-.36)
    for k,loc,energy,size in [('Key',(3,-6,10),1200,8),('Fill',(-6,-1,7),760,9),('Edge',(1,7,7),1270,7)]:
        li=bpy.data.lights.new(k,'AREA');li.energy=energy;li.shape='DISK';li.size=size
        ob=bpy.data.objects.new(k,li);scene.collection.objects.link(ob);ob.location=loc
        ob.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    cam=bpy.data.cameras.new('Lineup');cam.type='ORTHO';cam.ortho_scale=17.2
    ob=bpy.data.objects.new('Lineup',cam);scene.collection.objects.link(ob)
    ob.location=(.4,-20,8);ob.rotation_euler=(Vector((0,0,1.04))-ob.location).to_track_quat('-Z','Y').to_euler()
    scene.camera=ob;scene.render.resolution_x=2100;scene.render.resolution_y=920
    world=bpy.data.worlds.new('Ice');world.color=(.32,.56,.76);scene.world=world
    bpy.context.preferences.filepaths.save_version=0
    for space in [a.spaces.active for sc in bpy.data.screens for a in sc.areas if a.type=='VIEW_3D']:
        space.shading.type='SOLID';space.shading.color_type='VERTEX'
        space.overlay.show_overlays=False;space.region_3d.view_perspective='CAMERA'
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'art/SnowRush.blend'),compress=True)
def boulders():
    # Low polygon boulders. Slice a separate layer out of each rock and push it outward for snow.
    rocks=[]
    for k in range(4):
        rng=random.Random(k*567+137); bm=bmesh.new()
        bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1)
        for v in bm.verts:
            v.co*=rng.uniform(.846,1.138)
            x,y,z=v.co
            v.co=(x*1.46+.19*z,y*1.28,min(.88,z)*1.22+.34)
        bm.normal_update()
        out=[]
        for f in bm.faces:
            light=f.normal.z*.38-f.normal.x*.25
            color=[int(c+light*68+rng.uniform(-5,5)) for c in (66,89,128)]
            def cv(p):return [round(a,4) for a in (p.x,p.z,-p.y)]
            out.append([['#%02x%02x%02x'%tuple(color)],*[cv(v.co) for v in f.verts]])
        bmesh.ops.bisect_plane(bm,geom=list(bm.verts)+list(bm.edges)+list(bm.faces),dist=.0001,plane_co=(0,0,.92),plane_no=(.12,-.04,1),clear_inner=True)
        for f in bm.faces:
            out.append([['#effaff'],*[cv(Vector((v.co.x*1.055,v.co.y*1.055,v.co.z+.062))) for v in f.verts]])
        for e in bm.edges:
            if e.is_boundary:
                x,y=e.verts
                out.append([['#cde8ff'],cv(x.co),cv(y.co),cv(Vector((y.co.x*1.055,y.co.y*1.055,y.co.z+.062))),cv(Vector((x.co.x*1.055,x.co.y*1.055,x.co.z+.062)))])
        bm.free()
        rocks.append([[f[0][0],*f[1:]] for f in out])
    (root/'web/rocks.js').write_text('// Baked from Blender via tools/models.py\nconst Stones='+json.dumps(rocks,separators=(',',':'))+';\n',encoding='utf-8')
boulders()
save()
