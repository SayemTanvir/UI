"""Record a silent walkthrough from the same offline interactive prototype."""
from pathlib import Path
import base64, subprocess, sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root/'tmp/video-tools'))
import imageio_ffmpeg
ffmpeg=imageio_ffmpeg.get_ffmpeg_exe()
target=root/'output/DSS-Walkthrough.mp4'
fps=30
with sync_playwright() as p:
    browser=p.chromium.launch(channel="chrome",headless=True)
    tab=browser.new_page(viewport={'width':1440,'height':900},device_scale_factor=1)
    tab.goto((root/'output/DSS-Interactive.html').as_uri())
    tab.evaluate("document.fonts.ready")
    tab.wait_for_timeout(400)
    session=tab.context.new_cdp_session(tab)
    tab.evaluate(r"""()=>{
    let old = document.createElement('style');
    old.textContent='* {scrollbar-width: none!important} #pointer {position:fixed;left:0;top:0;z-index:999;pointer-events:none;width:19px;height:19px;border-radius:50%;background:#063d37;border:3px solid white;box-shadow:0 1px 6px #003b3299} #pointer:before {position:absolute;content:"";inset:-4px;border:2px solid white;border-radius:50%;transform:scale(var(--scale));opacity:var(--alpha)}';
    document.head.append(old);
    const dot=document.createElement('div');dot.id='pointer';document.body.append(dot);
    const clamp=x=>Math.min(1,Math.max(0,x));
    const motion=x=>clamp(x)*clamp(x)*(3-2*clamp(x));
    const actions=[
        [-12.2,'.guide-open',.75],
        [-10.4,'[data-do="guide-person-0"]',.72],
        [-8.94,'.need-options label:nth-child(1)',.55],
        [-7.93,'.need-options label:nth-child(2)',.46],
        [-6.85,'[data-do="guide-results"]',.6],
        [-4.1,'.match-group [data-do="detail"]',.74],
        [-1.4,'.apply [data-do="q1"]',.79],
        [0.6,'.answers button:first-child',.75],
        [1.95,'.answers button:first-child',.3],
        [3.3,'.answers button:first-child',.3],
        [4.65,'.answers button:first-child',.3],
        [6.3,'.answers button:last-child',.57],
        [8.5,'.outcome [data-do="prepare"]',.65],
        [9.85,'.proof label:nth-of-type(1) input',.75],
        [10.85,'.proof label:nth-of-type(2) input',.45],
        [11.85,'.proof label:nth-of-type(3) input',.45],
        [13.05,'.prepared button',.63],
        [15.4,'.page-guide button:nth-child(4)',.65],
        [16.95,'.office [data-do="office"]',.82],
        [19.1,'dialog .zone0',.8],
        [20.24,'dialog [data-district="ফরিদপুর"]',.55,'district'],
        [22.2,'dialog .tool',.7],
        [24,'header .brand',.8],
        [25.6,'header [data-do="highlights"]',.66],
        [27.65,'.event-thumbs [data-photo="2"]',.82,'hover'],
        [29.75,'.event-thumbs [data-photo="1"]',.50,'hover'],
        [31.9,'.event-stage [data-photo="prev"]',.86],
        [33.8,'.event-open',.6],
        [35.95,'#photoViewer .tool',.73],
        [38.1,'.language-switch',.6],
        [39.75,'.theme-switch',.55],
        [42,'.popular .jump',.8],
        [43.2,'.directory-search input',.5,'search'],
        [46.5,'#dialog .tool',.7],
        [47.85,'.access-open',.85],
        [49.25,'[data-setting="large-print"]',.6],
        [50.75,'.reader-actions .btn',.65]
    ];
    let officeTop=0,galleryTop=0,pos=[660,521],i=0,latest=-16,last=-1;
    let times=new WeakMap();
    window.advance=async t=>{
      if(t>43.2&&t<46.4){
        const input=document.querySelector('.directory-search input');
        const text='kidney'.slice(0,1+Math.floor((t-43.2)*6));
        if(input&&input.value!==text){input.value=text;input.dispatchEvent(new Event('input'))}
      }
      if(t>15.5&&t<16.2)officeTop=window.scrollY;
      if(t>22.3&&t<23.95)scrollTo(0,Math.round(officeTop*(1-motion((t-22.48)/.8))));
      if(t>34&&t<=36.1)galleryTop=window.scrollY;
      if(t>36.1&&t<37.55)scrollTo(0,Math.round(galleryTop*(1-motion((t-36.3)/.98))));
      let x=pos[0],y=pos[1];
      if(i<actions.length){
        const [at,selector,dur,kind]=actions[i];
        if(t>=at-dur){
          const next=document.querySelector(selector);
          if(!next)throw Error(selector);
          const r=next.getBoundingClientRect(),k=motion((t-at+dur)/dur);
          const targetX=selector.includes('answers')?.76:selector.includes('apply')?.83:selector.includes('brand')?.93:.54;
          x+=(r.x+r.width*targetX-x)*k;y+=(r.y+r.height*.54-y)*k;
          if(kind==='district'){
            const center=officeMap.districts[next.dataset.district];
            const dst=new DOMPoint(center.x,center.y).matrixTransform(next.getScreenCTM());
            x=pos[0]+(dst.x-pos[0])*k;y=pos[1]+(dst.y-pos[1])*k;
          }
          if(t>=at){
            pos=[x,y];i++;
            if(kind==='hover'){
              const ev=()=>new PointerEvent('pointerenter',{pointerType:'mouse'});
              next.closest('.event-feature').dispatchEvent(ev());
              next.dispatchEvent(ev());
              await new Promise(resolve=>setTimeout(resolve,100));
              if(next.getAttribute('aria-pressed')!=='true')throw Error('Thumbnail preview failed');
            }else{
              latest=t;
              if (next instanceof SVGElement) next.dispatchEvent(new MouseEvent('click',{bubbles:true}));else next.click();
            }
            if(selector.includes('match-group')||selector.includes('brand'))await new Promise(resolve=>setTimeout(resolve,18));
          }
        }
      }
      if(modal.open&&dot.parentElement!==modal)modal.append(dot);
      if(!modal.open&&dot.parentElement!==document.body)document.body.append(dot);
      if(document.querySelector('#photoViewer').open)document.querySelector('#photoViewer').append(dot);
      const phase=clamp((t-latest)/.4);
      dot.style.cssText='transform:translate('+(x-9)+'px,'+(y-9)+'px) scale('+(1-.2*Math.sin(Math.PI*clamp(phase*1.7)))+');--alpha:'+(1-phase)+';--scale:'+(1+phase*2.1)+';opacity:'+Math.min(clamp((t+13.5)*3),clamp((51.4-t)*3));
      for(const a of document.getAnimations()){
        if(!times.has(a)){times.set(a,t);a.pause()}
        a.currentTime=1000*(t-times.get(a));
      }
      return [Math.round(x),Math.round(y),i,window.scrollY]
    };
    }""")
    cmd=[ffmpeg,'-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',str(fps),'-vcodec','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',str(target)]
    proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
    current=0
    try:
        for frame in range(-14*fps,52*fps):
            t=frame/fps
            loc=tab.evaluate('t=>window.advance(t)',t)
            if loc[2]!=current:
                assert 0<=loc[0]<=1440 and 0<=loc[1]<=900,(t,loc)
                print(t,loc,flush=True)
                current=loc[2]
            encoded=session.send("Page.captureScreenshot",{'format':'jpeg','quality':96,'fromSurface':True,'optimizeForSpeed':True})['data']
            chunk=base64.b64decode(encoded)
            if frame in [-340,-216,-142,90,150,215,306,368,422,475,548,670,802,905]:
                (root/'tmp'/f'frame{frame}.jpg').write_bytes(chunk)
            proc.stdin.write(chunk)
    finally:
        proc.stdin.close()
        proc.wait()
        browser.close()
    assert proc.returncode==0 and current==37
print(target,target.stat().st_size)
for name,start,duration in [
    ('Find-Services',0,11),('Prepare',20,9.25),('District-Map',31.6,5),('Gallery',39.25,10),
    ('Language-Theme',51.6,3.8),('Search-Reading',55,11)
]:
    subprocess.run([ffmpeg,'-hide_banner','-loglevel','error','-y','-ss',str(start),'-i',str(target),
                    '-t',str(duration),'-c:v','libx264','-crf','17','-preset','veryfast',
                    '-pix_fmt','yuv420p','-movflags','+faststart',str(root/'output'/f'DSS-{name}.mp4')],check=True)
