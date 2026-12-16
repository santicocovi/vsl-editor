# track_elem.py video start_s nframes x0 y0 x1 y1 mode(yellow|white|red|dark) -> per-frame bbox, coverage, sharpness
import sys,subprocess,numpy as np,cv2
v,t,n=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]); x0,y0,x1,y1=map(int,sys.argv[4:8]); mode=sys.argv[8]
p=subprocess.Popen(["ffmpeg","-v","error","-ss",str(t),"-i",v,"-frames:v",str(n),"-f","rawvideo","-pix_fmt","bgr24","-"],stdout=subprocess.PIPE)
for i in range(n):
    b=p.stdout.read(1920*1080*3)
    if len(b)<1920*1080*3: break
    f=np.frombuffer(b,np.uint8).reshape(1080,1920,3)[y0:y1,x0:x1].astype(int)
    B,G,R=f[...,0],f[...,1],f[...,2]
    if mode=="yellow": m=(R>200)&(G>180)&(B<90)
    elif mode=="white": m=(B>225)&(G>225)&(R>225)
    elif mode=="red": m=(R>180)&(G<70)&(B<70)
    elif mode=="gold": m=(R>180)&(G>120)&(G<200)&(B<90)
    else: m=(B<40)&(G<40)&(R<40)
    ys,xs=np.nonzero(m)
    lap=cv2.Laplacian(cv2.cvtColor(f.astype(np.uint8),cv2.COLOR_BGR2GRAY),cv2.CV_64F).var()
    if len(xs)>30: print(f"{i:3d} t={t+i/30:.3f} cov={len(xs):6d} bbox=({xs.min()+x0},{ys.min()+y0})-({xs.max()+x0},{ys.max()+y0}) w={xs.max()-xs.min()} h={ys.max()-ys.min()} sharp={lap:.0f}")
    else: print(f"{i:3d} t={t+i/30:.3f} none sharp={lap:.0f}")
