# записва движенията: за всяка кост завъртане спрямо Т-поза + място на таза
import bpy,sys,numpy as np
f,out,names=sys.argv[-3],sys.argv[-2],sys.argv[-1].split(',')
bpy.ops.wm.open_mainfile(filepath=f)
A=bpy.data.objects['Armature'];s=bpy.context.scene
for o in list(bpy.data.objects):
  if o.type=='MESH': bpy.data.objects.remove(o)
B=[b.name for b in A.data.bones if b.name.split('_')[0] in('pelvis','spine','neck','Head','clavicle','upperarm','lowerarm','hand','index','middle','ring','pinky','thumb','thigh','calf','foot','ball') and 'leaf' not in b.name and '.' not in b.name]
R0=np.array([np.array(A.data.bones[b].matrix_local)[:3,:3] for b in B]);d={'bones':B}
for n in names:
  a=bpy.data.actions[n];A.animation_data.action=a
  if not A.animation_data.action_slot: A.animation_data.action_slot=a.slots[0]
  F=int(round(a.frame_range[1]));Q=[];P=[]
  for i in range(F+1):
    s.frame_set(i);M=np.array([np.array(A.pose.bones[b].matrix) for b in B]);Q.append(np.einsum('nij,nkj->nik',M[:,:3,:3],R0));P.append(M[0,:3,3])
  d['R_'+n]=np.array(Q,dtype=np.float32);d['P_'+n]=np.array(P,dtype=np.float32);print(n,F,P[0].round(2),P[-1].round(2))
np.savez(out,**d);print(s.render.fps)
