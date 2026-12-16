# Per-frame analysis: cut detection (frame diff spikes) + face box size (zoom tracking) + brightness
import sys, subprocess, json, numpy as np, cv2
src, out = sys.argv[1], sys.argv[2]
W,H=320,180
p=subprocess.Popen(["ffmpeg","-v","error","-i",src,"-vf",f"scale={W}:{H}","-f","rawvideo","-pix_fmt","bgr24","-"],stdout=subprocess.PIPE)
orb=cv2.ORB_create(500); bf=cv2.BFMatcher(cv2.NORM_HAMMING,crossCheck=True); pk=None
fps=float(eval(subprocess.check_output(["ffprobe","-v","error","-select_streams","v","-show_entries","stream=r_frame_rate","-of","csv=p=0",src]).decode().strip()))
prev=None; diffs=[]; faces=[]; luma=[]; sat=[]; i=0
while True:
    b=p.stdout.read(W*H*3)
    if len(b)<W*H*3: break
    f=np.frombuffer(b,np.uint8).reshape(H,W,3)
    g=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY).astype(np.float32)
    diffs.append(float(np.mean(np.abs(g-prev))) if prev is not None else 0.0); prev=g
    g8=g.astype(np.uint8); k,dsc=orb.detectAndCompute(g8,None); sc=[1.0,0.0,0.0]
    if pk is not None and dsc is not None and pk[1] is not None and len(k)>20:
        m=bf.match(pk[1],dsc)
        if len(m)>15:
            a=np.float32([pk[0][x.queryIdx].pt for x in m]); b2=np.float32([k[x.trainIdx].pt for x in m])
            M,_=cv2.estimateAffinePartial2D(a,b2,method=cv2.RANSAC)
            if M is not None: sc=[float(np.hypot(M[0,0],M[1,0])),float(M[0,2]),float(M[1,2])]
    pk=(k,dsc); faces.append(sc)
    if i%3==0:
        hsv=cv2.cvtColor(f,cv2.COLOR_BGR2HSV); luma.append(float(g.mean())); sat.append(float(hsv[...,1].mean()))
    i+=1
json.dump({"fps":fps,"n":i,"diffs":diffs,"faces":faces,"luma":luma,"sat":sat},open(out,"w"))
print(out,i,fps)
