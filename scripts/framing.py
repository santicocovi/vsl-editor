# framing.py video t_ref t0 t1 step -> scale & shift of each frame vs reference frame (ORB on background)
import sys,subprocess,numpy as np,cv2
v=sys.argv[1]; tr,t0,t1,st=map(float,sys.argv[2:6])
def grab(t):
    b=subprocess.check_output(["ffmpeg","-v","error","-ss",str(t),"-i",v,"-frames:v","1","-vf","scale=960:540","-f","rawvideo","-pix_fmt","gray","-"])
    return np.frombuffer(b,np.uint8).reshape(540,960)
orb=cv2.ORB_create(3000); R=grab(tr); kr,dr=orb.detectAndCompute(R,None); bf=cv2.BFMatcher(cv2.NORM_HAMMING,crossCheck=True)
t=t0
while t<=t1+1e-6:
    F=grab(t); k,d=orb.detectAndCompute(F,None); m=bf.match(dr,d)
    a=np.float32([kr[x.queryIdx].pt for x in m]); b=np.float32([k[x.trainIdx].pt for x in m])
    M,inl=cv2.estimateAffinePartial2D(a,b,method=cv2.RANSAC,ransacReprojThreshold=2)
    s=np.hypot(M[0,0],M[1,0]); cx=(M[0,0]*480+M[0,1]*270+M[0,2])-480; cy=(M[1,0]*480+M[1,1]*270+M[1,2])-270
    print(f"t={t:7.2f} scale={s:.3f} centerShift=({cx*2:+.0f}px,{cy*2:+.0f}px) inliers={int(inl.sum())}")
    t+=st
