"""Prepare licensed character appearances for Snow Rush. Blender 4.5, bundled numpy.
Run from the repository root. Supply the downloaded glb files locally in build/assets.
Only the selected poses, reduced mesh attributes and needed colours are embedded in game.
"""
from pathlib import Path
import sys,math,json,struct,base64,os,random
import bpy, numpy as np
from mathutils import Vector,Matrix,Quaternion
from mathutils.bvhtree import BVHTree

work=Path('build/baked')
work.mkdir(parents=True,exist_ok=True)
assets=Path('build/assets')
# key, height in world, which axis looks forward in Blender, target triangles
cast={'stella':(3.01,'-Y',56000),'model':(2.56,'-Y',40000),'redpanda':(2.57,'-Y',27000),
  'chick':(2.234,'+X',23700),'panda':(2.21,'+Y',15000),'sheep':(2.27,'-Y',15600),
  'bunny1':(2.78,'-Y',10700),'bunny2':(2.78,'-Y',10700)}
def arr(values,count,dtype,prop):
    a=np.zeros(len(values)*count,dtype=dtype)
    values.foreach_get(prop,a)
    return a.reshape(-1,count)
def transform(axis):
    return np.array({'-Y':[[-1,0,0],[0,0,1],[0,1,0]],'+Y':[[1,0,0],[0,0,1],[0,-1,0]],'+X':[[0,-1,0],[0,0,1],[-1,0,0]],'-X':[[0,1,0],[0,0,1],[1,0,0]]}[axis],dtype='f')
def radial(v):
    return v/(np.linalg.norm(v,axis=-1)[:,None]+1e-12)
def base64str(a):return base64.b64encode(a.tobytes()).decode('ascii')
def shaded(positions,normals,triangles):
    if '--quick' in sys.argv:return np.ones(len(positions),dtype='f')
    bvh=BVHTree.FromPolygons(positions.tolist(),triangles.tolist(),all_triangles=True)
    dirs=[]
    for j in range(20):
        z=(j+.5)*.1-1;r=math.sqrt(max(0,1-z*z))
        dirs.append(Vector((math.cos(2.4*j)*r,z,math.sin(2.4*j)*r)))
    values=np.zeros(len(positions),dtype='f')
    for i,(p,n) in enumerate(zip(positions.tolist(),normals.tolist())):
        n=Vector(n);orig=Vector(p)+n*.0058;v=0
        for d in dirs:
            f=n.dot(d)
            if f<.12:continue
            _,_,_,dist=bvh.ray_cast(orig,d,.358)
            if dist is not None:v+=(1.-dist/.358)*f
        values[i]=max(.61,1.-.099*v)
    return values
def pose_character(key,armature,sc):
    if key=='stella':
        sc.frame_set(1)
        # Use the actual rig to form a balanced skiing stance. Preserve the face and secondary accessories.
        bpy.context.view_layer.update()
        if '--salute' not in sys.argv:
            bones=armature.pose.bones
            armature.animation_data_clear()
            for bone in bones:
                if bone.name.startswith(('arm_stretch.','forearm_stretch.','hand.','shoulder.','thigh_stretch.','leg_stretch.','foot.','toes_')):
                    bone.matrix_basis=Matrix.Identity(4)
            bpy.context.view_layer.update()
            def turn(name,axis,angle):
                bone=bones[name]
                w=armature.matrix_world@bone.matrix
                pts=Matrix.Translation(w.translation)
                m=pts@Matrix.Rotation(angle,4,axis)@pts.inverted()@w
                bone.matrix=armature.matrix_world.inverted()@m
                bpy.context.view_layer.update()
            for sign,side in [(-1,'r'),(1,'l')]:
                fore='forearm_stretch.'+('r_038' if side=='r' else 'l_063')
                turn(fore,'Z',-.923*sign)
                turn(fore,'X',-.25)
                turn('thigh_stretch.'+('r_0157' if side=='r' else 'l_03'),'X',-.435)
                turn('leg_stretch.'+('r_0168' if side=='r' else 'l_0112'),'X',.884)
                turn('foot.'+('r_0179' if side=='r' else 'l_0135'),'X',-.449)
            for name in ['hand.r_039','hand.l_064','foot.r_0179','foot.l_0135']:
                print('Joint',name,tuple(round(v,3) for v in armature.matrix_world@bones[name].head))
    if key=='chick':sc.frame_set(1)
def bake(key):
    H,axis,budget=cast[key];src=assets/(('bunny' if key.startswith('bunny') else key)+'.glb')
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.use_scripts_auto_execute=False
    bpy.ops.import_scene.gltf(filepath=str(src.resolve()),import_pack_images=True)
    sc=bpy.context.scene
    raw=src.read_bytes();_,_,_,size,kind=struct.unpack('<4sIIII',raw[:20])
    data=json.loads(raw[20:20+size]);buff=28+size
    glmat={m['name']:m for m in data.get('materials',[]) if m.get('name')}
    arm=next((o for o in sc.objects if o.type=='ARMATURE'),None)
    pose_character(key,arm,sc)
    objs=[o for o in sc.objects if o.type=='MESH' and len(o.data.polygons) and o.name!='Icosphere']
    if key.startswith('bunny'):objs=[o for o in objs if key in o.name]
    def keep(o):
        mat=o.data.materials[0] if o.data.materials else None
        if mat and key=='stella' and mat.name in ['line','shadow']:return False
        return True
    objs=[o for o in objs if keep(o)]
    faces=sum(len(o.data.polygons) for o in objs)
    for o in objs:
        if faces>budget*1.07 and len(o.data.polygons)>940:
            mod=o.modifiers.new('Piste LOD','DECIMATE');mod.ratio=min(1,budget/faces);mod.use_collapse_triangulate=True
    bpy.context.view_layer.update()
    dg=bpy.context.evaluated_depsgraph_get()
    xy=transform(axis)
    pieces=[];index=0;textures={}
    flip=key in ('panda','chick','bunny1','bunny2')
    for obj in objs:
        ob=obj.evaluated_get(dg);m=ob.to_mesh();m.calc_loop_triangles()
        if not m.vertices:continue
        mat=o=None
        if len(m.materials):mat=m.materials[0]
        label=mat.name if mat else ''
        material=glmat.get(label,{})
        if not material and mat:
            material=glmat.get(label.rstrip('.001'),{})
        props=material.get('pbrMetallicRoughness',{})
        color=props.get('baseColorFactor',[1,1,1,1])
        if mat and not material:color=list(mat.diffuse_color)
        tex=props.get('baseColorTexture',{}).get('index',-1)
        if tex>=0:
            img=data['images'][data['textures'][tex]['source']]
            v=data['bufferViews'][img['bufferView']];off=buff+v.get('byteOffset',0)
            file=key+'_'+str(tex)+'.pic'
            if file not in textures:
                (work/file).write_bytes(raw[off:off+v['byteLength']]);textures[file]=1
        else:file=''
        M=np.asarray(ob.matrix_world,dtype='f')
        pos=(arr(m.vertices,3,'f','co')@M[:3,:3].T+M[:3,3])@xy.T
        norms=radial(arr(m.vertices,3,'f','normal')@np.linalg.inv(M[:3,:3])@xy.T)
        tris=arr(m.loop_triangles,3,'i','vertices')
        loops=arr(m.loop_triangles,3,'i','loops')
        if m.uv_layers and tex>=0:
            uvs=arr(m.uv_layers.active.data,2,'f','uv')
            # Split only the seams that the decimator has joined.
            keys=np.concatenate([tris.reshape(-1,1),np.round(uvs[loops.flatten()]*16384).astype('i')],axis=1)
            uniques,idx=np.unique(keys,axis=0,return_inverse=True)
            pos=pos[uniques[:,0]];norms=norms[uniques[:,0]];uvs=uniques[:,1:]/16384.;tris=idx.reshape(-1,3).astype('i')
        else:uvs=np.zeros((len(pos),2),'f')
        color=np.array([max(.075,float(t)**(1/2.2)) for t in color[:3]],dtype='f')
        shade=np.tile(color,(len(pos),1))
        if key=='model':shade*=np.array([.828,.89,.974])
        name=m.name
        if key=='stella' and label=='eye_specular':pass
        alpha=props.get('baseColorFactor',[1,1,1,1])[3]
        if np.linalg.det(M[:3,:3])<0:tris=tris[:,[0,2,1]]
        part=1 if key=='stella' and 'tail' in m.name else 0
        pieces.append([pos,norms,uvs,shade,tris,file,alpha,part,name])
        ob.to_mesh_clear()
    positions=np.concatenate([p[0] for p in pieces])
    lo=positions.min(0);hi=positions.max(0);mid=(lo+hi)*.5;mid[1]=lo[1]
    scale=H/(hi[1]-lo[1])
    if key=='stella':
        boots=np.concatenate([p[0] for p in pieces if 'shose' in p[8]])
        mid[0],mid[2]=boots[:,0].mean(),boots[:,2].mean()
    if key=='chick':mid[2]=0
    for p in pieces:p[0]=(p[0]-mid)*scale
    pos=np.concatenate([p[0] for p in pieces])
    norms=np.concatenate([p[1] for p in pieces])
    tris=[];index=0
    for p in pieces:tris.append(p[4]+index);index+=len(p[0])
    tris=np.concatenate(tris)
    if key=='model':
        np.savez(work/'knight.npz',p=pos,n=norms,i=tris)
        # The display plinth is not part of the rider.
        p=pieces[0];p[4]=p[4][(p[0][p[4],1].mean(axis=1)>.070)]
        tris=p[4]
    ao=shaded(pos,norms,tris)
    groups={};index=0
    for p in pieces:
        pos,n,uv,col,tri,file,alpha,part,name=p
        if key=='model' and Path('tools/paint_knight.py').exists():
            sys.path.insert(0,str(Path('tools').resolve()))
            from paint_knight import enamel
            col=enamel(pos,n)
        strength={'panda':.19,'stella':.23,'model':.59,'bunny1':.29,'bunny2':.29,'chick':.45}.get(key,.69)
        col*=1.-strength*(1.-ao[index:index+len(pos),None])
        index+=len(pos)
        groups.setdefault((file,alpha,part),[]).append(p[:3]+[col,tri])
    dst=[]
    for (file,alpha,part),parts in groups.items():
        idx=[];index=0
        for p in parts:idx.append(p[4]+index);index+=len(p[0])
        pos,n,uv,col=[np.concatenate([p[k] for p in parts]) for k in range(4)]
        if np.max(np.abs(uv))>3.92:print(key,file,'unusual uv',uv.min(0),uv.max(0))
        assert len(pos)<65535
        # Interleaved normalized ski-space position, UV, normals and ambient colour.
        q=np.zeros((len(pos),16),dtype='u1')
        q[:,:6]=np.round(pos*8192).astype('<i2').view('u1').reshape(-1,6)
        q[:,6:10]=np.round(uv*8192).astype('<i2').view('u1').reshape(-1,4)
        q[:,10:13]=np.round(n*127).astype('i1').view('u1')
        q[:,13:16]=np.round(np.clip(col*255,0,255)).astype('u1')
        dst.append([file,alpha,part,base64str(q),base64str(np.array(np.concatenate(idx),'<u2'))])
    (work/(key+'.json')).write_text(json.dumps(dst,separators=(',',':')))
    print('DONE',key,len(tris),len(positions),'vertices,',len(dst),'groups',textures)
if __name__=='__main__':
    targets=[p for p in sys.argv[1:] if not p.startswith('--')] or list(cast)
    for key in targets:bake(key)
