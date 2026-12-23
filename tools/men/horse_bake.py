import sys;sys.path.insert(0,'/root/w/b')
from lib import *
reset();n=imp('animals_pack/Horse');A=[o for o in n if o.type=='ARMATURE'][0];H=[o for o in n if o.type=='MESH' and o.name=='Horse'][0];s=bpy.context.scene;d={}
A.animation_data_create()
def ev():
  v,f,m=rawmesh(H);return v,f,m
def seat():return np.array(A.matrix_world@A.pose.bones['Torso2'].matrix)
for t in A.animation_data.nla_tracks:t.mute=True
A.animation_data.action=None
for b in A.pose.bones:b.matrix_basis.identity()
bpy.context.view_layer.update();v,f,m=ev();print(v.min(0),v.max(0),sorted(set(m)));d['rest']=v;d['S_rest']=seat();import json
json.dump([f,m],open('horse.json','w'))
c=v[(abs(v[:,1]+.1)<.3)];print('гръб',c[:,2].max(),abs(c[:,0]).max(),c[:,2].min())
for k in('Gallop','Walk','Idle','Death','Idle_HitReact_Left'):
  a=bpy.data.actions['AnimalArmature|'+k];A.animation_data.action=a
  if not A.animation_data.action_slot:A.animation_data.action_slot=a.slots[0]
  r=a.frame_range;V=[];S=[]
  for i in range(int(r[0]),int(r[1])+1):s.frame_set(i);bpy.context.view_layer.update();V.append(ev()[0]);S.append(seat())
  d['V_'+k]=np.array(V,np.float32);d['S_'+k]=np.array(S);print(k,r[:],V[0].min(0).round(2),V[0].max(0).round(2),V[-1].min(0).round(2),V[-1].max(0).round(2))
np.savez('horse.npz',**d)
