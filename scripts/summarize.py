import json, numpy as np, sys
for name in sys.argv[1:]:
    d=json.load(open(f"_work/analysis/vid{name}.json")); fps=d["fps"]; df=np.array(d["diffs"]); sc=np.array(d["faces"])
    n=len(df); dur=n/fps
    # cut: diff spike > max(12, 4x local median), or matched scale jump with big diff
    med=np.array([np.median(df[max(0,i-15):i+15]) for i in range(n)])
    cuts=[i for i in range(1,n) if df[i]>max(6,3.5*med[i]+2) and df[i]>=df[max(0,i-1)] and df[i]>=df[min(n-1,i+1)]]
    # merge cuts within 3 frames
    c2=[]
    for c in cuts:
        if not c2 or c-c2[-1]>3: c2.append(c)
    cuts=c2
    s=sc[:,0]; s[(s<0.5)|(s>2)]=1.0
    # punch cuts: at cut frame, scale estimate meaningful (diff moderate) and |s-1|>4%
    punch=[(c, round(float(s[c]),3)) for c in cuts if abs(s[c]-1)>0.04]
    # continuous zoom: rolling product of scale between cuts excluding cut frames
    ls=np.log(s); 
    for c in cuts: ls[c]=0
    cum=np.cumsum(ls)
    # find ramps: windows where over 30 frames scale changes >3%
    ramps=[]; i=0
    while i<n-10:
        if abs(ls[i])>0.0012:
            j=i
            while j<n-1 and abs(ls[j+1])>0.0006 and np.sign(ls[j+1])==np.sign(ls[i]) and j+1 not in cuts: j+=1
            tot=float(np.exp(cum[j]-cum[i-1]))
            if abs(tot-1)>0.025 and j-i>=4: ramps.append((round(i/fps,2),j-i+1,round(tot,3)))
            i=j+1
        else: i+=1
    sl=np.diff([0]+cuts+[n])/fps
    print(f"== ref{name}: dur {dur:.1f}s cuts {len(cuts)} ({len(cuts)/dur*60:.1f}/min) shot mean {sl.mean():.2f}s median {np.median(sl):.2f}s")
    print("  punch cuts (t, scale):", [(round(c/fps,2),v) for c,v in punch][:40], "count", len(punch))
    print("  ramps (t, frames, total scale):", ramps[:40], "count", len(ramps))
    print("  luma mean", round(np.mean(d['luma']),1), "sat mean", round(np.mean(d['sat']),1))
    json.dump({"cuts":[c/fps for c in cuts],"punch":[(c/fps,v) for c,v in punch],"ramps":ramps},open(f"_work/analysis/summary{name}.json","w"))
