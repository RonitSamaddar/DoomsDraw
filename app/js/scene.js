// Live halftone press. One fragment shader draws fourteen original scenes, each picturing the words of a clue
// (never the villain's weakness), then prints them through two dot screens like a cheap comic.
const FS=`precision highp float;uniform vec2 R,P;uniform float T,K,D;uniform int S;uniform vec3 C0,C1,C2;
#define ro(a) mat2(cos(a),-sin(a),sin(a),cos(a))
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
float sg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.));}
float bx(vec2 p,vec2 b){vec2 d=abs(p)-b;return max(d.x,d.y);}
float sm(float a,float b,float x){return smoothstep(a,b,x);}
// returns (dark ink, bright ink)
vec2 sc(vec2 p){vec2 q=p;float dk=0.,lt=0.;
if(S==0){for(int L=0;L<2;L++){float l=float(L);q=(p+P*(.03+.05*l))*ro(-.28)*(3.2+l*1.6)+vec2(T*.03,l*3.);vec2 i=floor(q),f=fract(q)-.5;float h=h1(i+l*9.);
  float gone=step(.52,h);float fall=fract(T*.05+h*7.);
  if(L==0){float e=sm(.5,.42,max(abs(f.x),abs(f.y)));lt=mix(.75*e*(.45+.55*sm(-.6,.5,p.y)),0.,gone);dk=gone*(.55+.45*sm(-.5,.5,f.y));
   vec2 g=abs(f)-.38;lt*=1.-sm(.06,.03,length(g));}
  else if(h>.86){vec2 g=(f-vec2(0,.6-fall*1.4))*ro(fall*5.+h*9.);float b=bx(g,vec2(.2));lt=max(lt,sm(.02,0.,b));dk=max(dk*(1.-sm(.02,0.,b)),sm(.02,0.,bx(g+vec2(-.05,.07),vec2(.2)))*(1.-sm(.02,0.,b)));}}}
else if(S==1){for(int i=0;i<3;i++){float k=float(i)-1.;vec2 g=p-vec2(k*.17+P.x*.1*k,.05+.03*sin(T*.5+k*2.));float r=length(g*vec2(.62,1.));
  float w=sin(r*62.-T*1.3-k*1.5);lt+=.36*sm(-.1,.6,w)*sm(.62,.1,r);}
  float lid=abs(p.y-.05)-.30*cos(clamp(p.x*1.7,-1.57,1.57));float r=length(p-vec2(P.x*.12,.05+P.y*.06));dk=sm(-.03,.06,lid)*.95;lt*=1.-dk;dk=max(dk,sm(.1,.085,r));lt=mix(lt,1.,sm(.03,.02,length(p-vec2(P.x*.12+.03,.09+P.y*.06))));if(r<.1&&r>.035)lt*=.0;}
else if(S==2){dk=.25+.6*fb(p*3.+4.);q=(p+P*.05)*ro(.12);q.y*=5.2;float row=floor(q.y);q.y=fract(q.y)-.5;q.x=q.x*3.2+row*.37;float gr=floor(q.x);float x=fract(q.x)*6.-1.;
  float m=9.;for(int i=0;i<4;i++){float fi=float(i);float jx=.12*(h1(vec2(gr*4.+fi,row))-.5);m=min(m,abs(x-fi-jx-q.y*.25)*(1.1+abs(q.y)*1.2));}
  float len=sm(.42,.3,abs(q.y));float cr=abs(q.y-(x-1.5)*.17)*4.;float age=h1(vec2(gr,row));float on=step(age,.45+.4*sin(T*.12+age*3.)+.35);
  float s=max(sm(.24,.1,m)*len,sm(.3,.12,cr)*sm(2.4,2.,abs(x-1.5)));lt=s*on;dk=max(dk*(1.-lt),0.);}
else if(S==3){lt=.12+.3*sm(.6,-.4,p.y);for(int i=0;i<4;i++){float k=float(i);vec2 g=p-vec2(-.72+k*.47+P.x*.05*(1.+k),-.2+.05*sin(k*3.));float s=1.-.14*mod(k,2.);g/=s;
  float bd=length(g)-.19,nk=bx(g-vec2(0,.27),vec2(.052,.17)),d=min(bd,nk);d=min(d,bx(g-vec2(0,.44),vec2(.08,.018)));
  if(d<0.){float lv=-.03+.012*sin(g.x*30.+T*2.+k);lt=.08;dk=.55;if(g.y<lv){lt=.85;dk=0.;}
   for(int j=0;j<5;j++){float fj=float(j),c=fract(T*(.11+.03*fj)+fj*.23+k*.3);vec2 b=vec2(sin(fj*9.+c*7.)*.06,-.16+c*.6);float r=length(g-b)-.012-.012*mod(fj,3.);if(r<0.){lt=1.-lt;dk=0.;}}}
  dk=max(dk,sm(.016,.006,abs(d)));lt*=1.-sm(.016,.006,abs(d));if(d<-.02&&length(g-vec2(-.08,.07))<.035)lt=1.;}}
else if(S==4){float m=length(p-vec2(.28+P.x*.04,.18))-.34;lt=m<0.?.35+.6*sm(-.3,.3,p.x+p.y-.1):.06;dk=m<0.?.0:.35*fb(p*4.);
  for(int L=0;L<2;L++){float l=float(L),w=.42-.12*(1.-l);float x=p.x+P.x*(.05+l*.08)+l*.2;float i=floor(x/w);float f=(fract(x/w)-.5)*w;float hh=.05+.33*h1(vec2(i,l+3.))+l*.08;
   float c=.07+.025*l;float in1=step(abs(f),c)*step(p.y,hh)+step(abs(f),c*1.35)*step(abs(p.y-hh),.022);if(in1>0.){float fl=.5+.5*cos(f/c*16.);dk=.45+.55*sm(-c,c,f)*fl;lt=l*.8*sm(.0,-c,f)*fl+.12*(1.-l);}}
  float st=floor((p.y+.5)*16.);if(p.y<-.3){dk=mod(st,2.)<1.?.95:.4;lt=mod(st,2.)<1.?0.:.4;}}
else if(S==5){vec2 v=vec2(.12+P.x*.12,.06);q=p-v;float y=abs(q.y)+.0001,x=abs(q.x);bool side=x*.62>y;float z=side?.5/x:.31/y;float u=side?q.y*z:q.x*z;float a=floor(z*2.6+T*1.1);float r=floor(u*9.);
  float len=h1(vec2(a,side?1.:2.+sign(q.y)));float o=step(abs(fract(z*2.6+T*1.1)-.5),.24)*step(.18,h1(vec2(r,a)))*step(abs(u),.2+.3*len);lt=o*sm(9.,1.2,z);dk=(1.-o)*sm(.9,5.,z);lt=max(lt,sm(.05,.0,length(q)));}
else if(S==6){q=p-vec2(.08,.02)+P*.04;float r=length(q),a=atan(q.y,q.x);vec2 g=vec2(log(r+.02)*5.1+a*.7957*2.,a*2.0690*1.+log(r+.02)*-3.2);g=vec2(log(r+.015)*4.-T*.12+a*8./6.2832,-log(r+.015)*2.5+T*.075+a*13./6.2832);vec2 i=floor(g),f=fract(g)-.5;
  float s=length(f);float gl=sm(.44,.36,s);lt=gl*(.35+.65*sm(.3,-.3,f.x+f.y));dk=(1.-gl)*.85+gl*.5*sm(.05,.4,f.x+f.y);
  vec2 b=p-vec2(.62+.02*sin(T),-.18);float o=length(b)-.075;if(o<.03){dk=1.;lt=0.;if(o<0.)lt=1.,dk=0.;}}
else if(S==7){lt=.1+.25*sm(-.5,.5,p.y);for(int L=0;L<3;L++){float l=float(L),w=.2+.07*l;float x=p.x+P.x*(.03+.06*l)+l*.31;float i=floor(x/w);float h=h1(vec2(i,l)),f=(fract(x/w)-.5)*w+(h-.5)*w*.3;f+=p.y*(h-.5)*.25;
   float tip=-.32+.42*h+.012*sin(T*.8+h*9.)-l*.02;float y=p.y-tip;float wd=.03+.012*l;float b=y<.0?1.:abs(f)-min(wd,y*.34);if(y>.42)b=min(abs(f)-.013,y>.42&&y<.45?abs(f)-wd*2.2:1.);
   if(b<0.){bool e=f<0.;lt=e?.35+.3*l:.05;dk=e?0.:.7+.15*l;if(abs(f)<.003)dk=1.,lt=0.;}else if(b<.009){dk=1.;lt=0.;}}}
else if(S==8){vec2 s=p-vec2(.3+P.x*.03,.02);float r=length(s);lt=r<.25?1.:.55*sm(.9,.2,r)*step(.0,sin(atan(s.y,s.x)*22.+T*.1)+.3);if(r<.25&&mod(p.y*30.,3.)<.55*(1.-sm(-.2,.25,p.y))*3.)lt=.1;dk=.25*sm(.1,.5,p.y);
  for(int L=0;L<2;L++){float l=float(L);float x=p.x+P.x*(.05+.08*l)+l*.4;float gd=-.17-.15*l+.09*(fb(vec2(x*3.+l*7.,1.))-.4);float w=.17+.09*l;float i=floor(x/w);float h=h1(vec2(i,l+5.));vec2 b=vec2((i+.5)*w,gd-.02),t=b+vec2((h-.5)*.22,.18+.26*h);
   vec2 X=vec2(x,p.y);float d=sg(X,b,t)-.006-.003*l;if(h>.45){vec2 g=X-t;g.y+=.012*sin(g.x*30.-T*2.5);float rag=.12+.05*ns(vec2(g.y*60.,i));if(g.x>0.&&g.x<rag&&g.y<0.&&g.y>-.1)d=-1.;}else{vec2 g=(X-t)*ro(-(h-.5)*.9);if(g.y>-.01&&g.y<.055&&abs(g.x)<.02-.35*max(g.y,0.)+.001)d=-1.;}
   if(d<0.||p.y<gd){dk=.62+.38*l;lt=0.;if(l<.5)lt=.12;}}}
else if(S==9){q=p-vec2(.1,.03)+P*.06;float r=length(q*vec2(.85,1.)),a=atan(q.y,q.x);float lr=log(r+.004);float w=sin(lr*7.+a*2.+T*.6+1.4*fb(vec2(a*1.2+3.,lr*2.+T*.15)));lt=sm(.25,.75,w)*sm(.02,.16,r);dk=sm(.0,-.8,w)*.9;dk=max(dk,sm(.1,.03,r));float e=sin(lr*7.+a*2.+T*.6+2.4);lt=max(lt*.85,sm(.93,.97,e)*sm(.05,.2,r));}
else if(S==10){q=p-vec2(.2,.0)+P*.03;float r=length(q),a=atan(q.y,q.x);dk=.2;for(int i=0;i<5;i++){float k=float(i),R0=.12+k*.115;float an=a+T*(mod(k,2.)<1.?.05:-.035)*(1.+k*.4);float n=12.+k*12.;float tk=abs(fract(an/6.2832*n)-.5);float big=step(abs(fract(an/6.2832*n/ (3.+k))-.5),.5/(3.+k));
   if(r>R0&&r<R0+.1){dk=mod(k,2.)<1.?.7:.1;lt=step(.5-.13-.12*big,tk)*step(R0+.055-.045*big,r);if(lt>.5)dk=0.;}}
  float h=T*.4;vec2 g=q*ro(-h);float hd=bx(g-vec2(.27,0),vec2(.3,.011*(1.4-g.x)));if(hd<.012){dk=1.;lt=0.;if(hd<0.)lt=1.,dk=0.;}if(r<.05){dk=1.;lt=0.;}if(r<.03)lt=1.,dk=0.;}
else if(S==11){float c=fb(p*vec2(2.2,4.)+vec2(T*.05,0))+.35*fb(p*7.-T*.04);float cl=sm(-.12,.2,p.y+c*.3-.18);float t=T*.45,id=floor(t),fl=pow(1.-fract(t),5.)*step(.35,h1(vec2(id,2.)));fl=max(fl,K);dk=cl*(.35+.65*sm(.35,.75,c));lt=cl*sm(.62,.4,c)*(.35+.6*fl)+(1.-cl)*.14;
  float bxp=-.1+.7*(h1(vec2(id,4.))-.3);float w=0.;float yy=(p.y+.5)*7.;w=(ns(vec2(yy*1.4,id*3.))-.5)*.28+(ns(vec2(yy*4.,id))-.5)*.09;float b=abs(p.x-bxp-w);if(p.y>-.28&&p.y<.2){float L=sm(.016,.004,b)*step(.03,fl+.02);lt=max(lt,L);dk*=1.-L;lt=max(lt,.6*fl*sm(.25,.0,b));}
  for(int i=0;i<4;i++){float k=float(i),s=34.-k*7.;float x=(p.x+P.x*.02*k)*s+k*.5;float gy=-.25-k*.072;float f=fract(x)-.5,id2=floor(x);float hh=gy+.028+.008*k+.006*sin(id2*7.);if(p.y<hh&&(abs(f)<.3||p.y<gy)){dk=mod(k,2.)<1.?.95:.6;lt=mod(k,2.)<1.?.0:.2;}if(abs(f-.38)<.06&&p.y<hh+.05&&p.y>gy)dk=.95,lt=0.;}}
else if(S==12){q=p+P*.04+vec2(0,.5);float row=floor(q.y/.34),y=q.y-row*.34,x=q.x+row*.37,i=floor(x/.1),f=x/.1-i,h=h1(vec2(i,row+2.)),k=h1(vec2(i*3.+7.,row+1.)),bh=.17+.12*h;
  if(y<.026){dk=0.;lt=.45;if(y<.007)dk=1.,lt=0.;}else if(y<bh+.026&&abs(f-.5)<.47-.1*k){float o=step(.62,k);lt=o*.85*sm(1.,.3,f);dk=(1.-o)*(.25+.5*h)+o*.5*sm(.55,1.,f);if(abs(y-bh*.8)<.009){lt=1.-o;dk=o;}}else dk=1.;
  vec2 b=p-vec2(.27+P.x*.05,-.2+.015*sin(T*.8));float X=abs(b.x),glow=sm(.55,.0,length((b-vec2(0,.14))*vec2(.9,.75)));dk*=1.-.75*glow;lt=max(lt,.55*glow);
  float top=.05+.055*sin(clamp(X/.27,0.,1.)*3.14)-.02*X,pg=max(X-.27,max(b.y-top,-.045-b.y+.12*(top-.05)));if(pg<.016){dk=1.;lt=0.;}if(pg<0.){dk=0.;lt=1.;if(X<.007)dk=1.,lt=0.;float ln=abs(fract((b.y-top)*34.)-.5);if(ln>.36&&X>.035&&X<.235&&b.y<top-.02)dk=.8,lt=0.;}
  for(int n=0;n<7;n++){float j=float(n),c=fract(T*.045+j*.143);vec2 g=b-vec2(sin(j*2.4+c*5.)*(.06+.2*c),.12+c*.6);g*=ro(sin(j+T*.3)*.5);g/=.75+.5*h1(vec2(j,3.));float v=mod(j,3.),r;r=v<.5?min(abs(length(g)-.03),sg(g,vec2(0,-.045),vec2(0,.045))):v<1.5?min(sg(g,vec2(-.03,-.03),vec2(0,.035)),min(sg(g,vec2(0,.035),vec2(.03,-.03)),sg(g,vec2(-.03,.005),vec2(.03,.005)))):min(abs(bx(g*ro(.785),vec2(.026))),length(g)-.006);if(r<.017&&c<.92){dk=1.;lt=0.;}if(r<.0075&&c<.92){lt=1.;dk=0.;}}}
else {q=p-vec2(.0,.08)-P*.02;float a=atan(q.y,q.x);float r=length(q);lt=step(.1,sin(a*13.+T*.07))*sm(.0,.5,r)*.8;
  float m=p.y-.02-P.y*.02;float x=abs(p.x+P.x*.05);float sh=.36-.95*pow(x,1.5)+.05*ns(vec2(p.x*14.,2.))+.03*ns(vec2(p.x*40.,5.));float hd=.44-.0*x;float body=step(m,sh);float ex=x-.09;dk=body*(.45+.5*sm(-.4,.35,p.y));if(body>.5)lt=0.;
  float ey=bx((vec2(ex,p.y-.27))*ro(.32),vec2(.045,.009+.004*sin(T*.9)));if(ey<0.){lt=1.;dk=0.;}}
dk+=K*.0;return clamp(vec2(dk,lt),0.,1.);}
vec2 uv(vec2 c){return (c-.5*R)/R.y;}
// Tone is read per pixel, not per dot, so shapes keep hard edges and only the greys break into dots.
float dt(vec2 c,float an,float sz,float v){vec2 g=ro(an)*c/sz;float r=sqrt(v)*.78;return sm(r+.09,r-.09,length(fract(g)-.5))*step(.02,v);}
void main(){vec2 c=gl_FragCoord.xy;c+=K*6.*vec2(sin(c.y*.05+T*40.),0);vec3 o=C0;float z=D;
 vec2 s=sc(uv(c));float a=dt(c,.26,z,s.y);o=mix(o,C2,a);float b=dt(c,1.05,z,s.x);o=mix(o,C1,b);
 gl_FragColor=vec4(o,1.);}`;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
// Bright ink per scene. Chosen by eye for the picture, checked in tests not to line up with weak types.
export const ACCENT=['#A9CDE8','#F4B73F','#8BA8C0','#A9CDE8','#F6EBDD','#F4B73F','#F5CE86','#F6EBDD','#8BA8C0','#8BA8C0','#A9CDE8','#F4B73F','#F5CE86'];
const live=new Set();let raf=0,last=0,ptr=[0,0],goal=[0,0];
addEventListener('pointermove',e=>{goal=[e.clientX/innerWidth-.5,.5-e.clientY/innerHeight];document.documentElement.style.setProperty('--mx',(goal[0]*2).toFixed(3));document.documentElement.style.setProperty('--my',(-goal[1]*2).toFixed(3))},{passive:true});
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
class Press{
  constructor(cv){this.cv=cv;const gl=this.gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});if(!gl){cv.classList.add('nogl');return}
    const mk=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
    try{const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
      this.u={};for(const n of['R','P','T','K','D','S','C0','C1','C2'])this.u[n]=gl.getUniformLocation(p,n)}catch(e){console.warn('Scene off:',e.message);this.gl=null;cv.classList.add('nogl')}
    this.k=0;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();this.gl=null;cv.classList.add('nogl')})}
  set(n,cols){this.n=n;this.cols=cols.map(hex)}
  draw(t){const{gl,cv,u}=this;if(!gl||!this.cols)return;const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;const q=Math.min(devicePixelRatio||1,w*h>5e5?1:1.5);
    if(cv.width!==Math.round(w*q)||cv.height!==Math.round(h*q)){cv.width=Math.round(w*q);cv.height=Math.round(h*q)}
    gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(u.R,cv.width,cv.height);gl.uniform2f(u.P,ptr[0],ptr[1]);gl.uniform1f(u.T,t);gl.uniform1f(u.K,this.k);gl.uniform1f(u.D,Math.max(4.2,Math.min(7,h/62))*q);gl.uniform1i(u.S,this.n);
    gl.uniform3fv(u.C0,this.cols[0]);gl.uniform3fv(u.C1,this.cols[1]);gl.uniform3fv(u.C2,this.cols[2]);gl.drawArrays(gl.TRIANGLES,0,3);this.k*=.82;if(this.k<.01)this.k=0}
}
function loop(now){raf=0;if(document.hidden||!live.size)return;if(now-last>32){last=now;ptr=ptr.map((v,i)=>v+(goal[i]-v)*.12);for(const p of live)if(p.cv.isConnected)p.draw(now/1000%1000+20)}if(!still())raf=requestAnimationFrame(loop)}
const kick=()=>{if(!raf){last=0;raf=requestAnimationFrame(loop)}};
document.addEventListener('visibilitychange',kick);addEventListener('resize',kick);
// One canvas is kept for the whole session and moved between screens, so contexts never pile up.
let press;
export function mount(slot,n,cols){if(!press){const c=document.createElement('canvas');c.className='press';c.setAttribute('aria-hidden','true');press=new Press(c)}
  if(press.cv.parentNode!==slot)slot.prepend(press.cv);press.set(n,cols);live.add(press);kick()}
export function snap(t=30){press.draw(t);return press.cv.toDataURL()}
export function shock(){if(press&&!still()){press.k=1;kick()}}
