const NOISE = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
float fbm3(vec3 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*n3(p);p=p*2.1+vec3(4.1,2.7,7.3);a*=.5;}return s;}
`

export const QUAD_VERT = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}`

const WORLD_HEAD = `precision highp float;
varying vec2 vUv;uniform float uA,uT,uSink,uDim;uniform vec4 uW;uniform vec2 uM,uP;uniform float uE;uniform mat3 uCam;
${NOISE}
const vec3 SUN=vec3(.2391,.1196,-.9636);
`
const SKY = `vec3 sky(vec3 rd){
  float y=max(rd.y,0.);
  vec3 c=mix(vec3(.93,.46,.30),vec3(.16,.27,.56),smoothstep(0.,.34,y));
  c=mix(c,vec3(.03,.06,.20),smoothstep(.25,.9,y));
  float s=max(dot(rd,SUN),0.);
  return c+vec3(1.,.62,.34)*(pow(s,7.)*.32+pow(s,60.)*.3+pow(s,1400.)*2.5);}
`
// Worlds are added together. They dissolve into one another along the noise instead of simply crossfading.
const world = (body: string, pick: string, call: string) => `${WORLD_HEAD}${body}
void main(){
  vec2 u=(vUv*2.-1.)*vec2(uA,1.);
  float n=fbm3(vec3(u*1.5,uT*.05));
  vec4 w=clamp(uW+(n-.45)*3.2*uW*(1.-uW),0.,1.);w/=max(w.x+w.y+w.z+w.w,.001);
  vec3 c=${call}*w.${pick}*(1.-uDim)*(1.-.60*dot(vUv-.5,vUv-.5));
  gl_FragColor=vec4(c,1.);}`

/**
 * What lies behind everything: nebula, sky above the clouds, sea (above and below the surface) and desert.
 * One shader each, so that a graphics card can prepare them in the background instead of all at once.
 */
export const WORLDS = [
  world(`// Now and then, a shooting star
vec3 comet(vec2 u){float k=floor(uT/5.5),f=fract(uT/5.5)*4.2;if(f>1.)return vec3(0.);
  vec2 a=vec2(h3(vec3(k,1.,2.))*2.4-.8,.45+h3(vec3(k,5.,3.))*.5),v=normalize(vec2(-1.,-.32-h3(vec3(k,2.,7.))*.4));
  vec2 d=u-(a+v*f*1.5);float t=clamp(-dot(d,v),0.,.55);float w=length(d+v*t);
  return vec3(.75,.86,1.)*exp(-w*(260.+t*500.))*(1.-t/.55)*sin(f*3.1416)*1.5+vec3(.4,.6,1.)*exp(-dot(d,d)*1800.)*sin(f*3.1416);}
vec3 space(vec3 rd){
  vec3 p=rd*2.1+vec3(0.,0.,uT*.006);
  float w=fbm(p),f=fbm(p*1.3+w*1.9);
  float band=exp(-pow(rd.y*1.7+(w-.5)*1.5,2.)*3.2);
  vec3 c=vec3(.008,.010,.022);
  c+=vec3(.12,.22,.80)*pow(f,3.2)*2.6*band;
  c+=vec3(.95,.28,.42)*pow(max(w-.42,0.),1.6)*2.2*band;
  c+=vec3(.05,.55,.65)*pow(max(f-.52,0.),1.7)*2.4;
  return c;}
`, 'x', '(space(normalize(uCam*vec3(u*.62,-1.)))+comet(u))'),
  world(`${SKY}vec3 air(vec2 u){
  vec3 rd=normalize(vec3(u.x+uM.x*.12,u.y-.12+uM.y*.08,-1.35));
  vec3 c=sky(rd);
  if(rd.y<0.){
    float d=-1./min(rd.y,-.012);vec2 q=rd.xz*d*.62;q.y-=uT*.16;
    float f=fbm(vec3(q,uT*.03)),l=fbm(vec3(q+vec2(.10,-.34),uT*.03));
    float lit=clamp((f-l)*2.6+.46,0.,1.);
    vec3 cl=mix(vec3(.13,.15,.34),vec3(1.,.70,.54),lit);
    vec3 g=mix(vec3(.07,.12,.32),cl,smoothstep(.26,.60,f));
    c=mix(sky(vec3(rd.x,0.,rd.z)),g,exp(-d*.075));
  }else{
    vec2 q=rd.xz/(rd.y+.10);q.x-=uT*.05;
    c+=vec3(1.,.76,.66)*smoothstep(.48,.92,fbm(vec3(q*vec2(.45,1.5),3.)))*.45*smoothstep(0.,.2,rd.y);
  }
  return c*.92;}
`, 'y', 'air(u)'),
  world(`${SKY}vec2 gP;
// Swell, plus rings spreading from the pointer
float sea(vec2 q){float d=length(q-gP);return fbm3(vec3(q*vec2(.8,1.25),uT*.33))+sin(d*8.-uT*7.)*exp(-d*.85)*.15*uE;}
vec3 ocean(vec2 u){
  float L=mix(-1.35,1.45,uSink)+(n3(vec3(u.x*1.6,uT*.8,0.))-.5)*.20+(n3(vec3(u.x*5.,uT*1.4,4.))-.5)*.05;
  vec3 c;
  if(u.y>L){
    vec3 rd=normalize(vec3(u.x+uM.x*.08,u.y-.02+uM.y*.05,-1.35));
    c=sky(rd);
    if(rd.y<0.){
      float d=-1./min(rd.y,-.010);vec2 q=rd.xz*d;q.y-=uT*.35;
      vec3 pr=vec3(uP.x*uA+uM.x*.08,min(uP.y-.02+uM.y*.05,-.12),-1.35);gP=pr.xz/-pr.y;gP.y-=uT*.35;
      float e=.09,a=sea(q),k=1.6/(1.+d*.10);
      vec3 n=normalize(vec3((a-sea(q+vec2(e,0.)))/e*k,1.,(a-sea(q+vec2(0.,e)))/e*k));
      vec3 r=reflect(rd,n);r.y=abs(r.y);
      float fr=.04+.96*pow(1.-max(dot(-rd,n),0.),5.);
      c=mix(vec3(.010,.075,.125)+vec3(0.,.12,.13)*smoothstep(.4,.8,a),sky(normalize(r)),fr);
      c+=vec3(1.,.72,.45)*pow(max(dot(normalize(r),SUN),0.),240.)*1.8;
      c=mix(sky(vec3(rd.x,0.,rd.z)),c,exp(-d*.022));
    }
  }else{
    float y=u.y*.5+.5;
    c=mix(vec3(.002,.022,.055),vec3(.015,.30,.40),smoothstep(-.15,1.15,y));
    float x=(u.x+uM.x*.1)/(2.1-u.y);
    float ray=n3(vec3(x*7.,uT*.16,0.))*n3(vec3(x*17.,uT*.24,5.));
    c+=vec3(.30,.85,.85)*ray*smoothstep(-.1,1.1,y)*.62;
    vec2 q=vec2(u.x*3.,u.y*5.)/(1.9-u.y);
    float ca=1.-abs(2.*n3(vec3(q*2.2,uT*.5))-1.);ca*=1.-abs(2.*n3(vec3(q*2.9+3.,uT*.4))-1.);
    c+=vec3(.45,1.,.95)*pow(ca,5.)*smoothstep(.45,1.1,y)*.55;
    c+=vec3(.55,.95,1.)*smoothstep(.05,0.,L-u.y)*.55;
  }
  return c;}
`, 'z', 'ocean(u)'),
  world(`vec3 dust(vec2 u){
  vec2 s=vec2(.42*min(uA,1.6)+uM.x*.04,.63);float d=length(u-s);
  vec3 c=mix(vec3(.80,.40,.17),vec3(.13,.055,.07),smoothstep(-.35,1.1,u.y));
  c+=vec3(1.,.62,.30)*(exp(-d*3.2)*.55+smoothstep(.135,.125,d)*.55);
  float wind=fbm(vec3(u.x*1.2-uT*.35,u.y*4.2+n3(vec3(u.x*2.-uT*.3,u.y,1.)),uT*.08));
  c=mix(c,vec3(.86,.50,.25),smoothstep(.42,.85,wind)*.55);
  for(int i=0;i<4;i++){float k=float(i),x=u.x*(1.5-k*.27)+k*7.3+uM.x*.05*k;
    float r=n3(vec3(x,k*3.,0.))*.42+n3(vec3(x*2.7,k,2.))*.07-.42-k*.24;
    float m=smoothstep(.004,-.004,u.y-r);
    vec3 g=mix(vec3(.55,.26,.13),vec3(.10,.040,.045),k/3.);
    g+=vec3(.75,.38,.16)*exp(-(r-u.y)*16.)*.40*(1.-k*.2);
    g*=.86+.14*n3(vec3(u.x*9.,u.y*70.,k));
    c=mix(c,g,m);
    c=mix(c,vec3(.72,.40,.20),smoothstep(.5,.9,fbm3(vec3(u.x*1.6-uT*(.4+k*.15),u.y*5.,k*4.)))*.22);}
  return c;}
`, 'w', 'dust(u)'),
]

export const COPY_FRAG = `precision highp float;varying vec2 vUv;uniform sampler2D uMap;void main(){gl_FragColor=texture2D(uMap,vUv);}`

/* The lens: bright areas bleed into a soft glow and a thin horizontal flare, as on anamorphic film */
export const BRIGHT_FRAG = `precision highp float;varying vec2 vUv;uniform sampler2D uMap;uniform vec2 uStep;
void main(){vec3 c=vec3(0.);for(int x=0;x<2;x++)for(int y=0;y<2;y++)c+=texture2D(uMap,vUv+(vec2(float(x),float(y))-.5)*uStep).rgb*.25;
float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.62,1.,l),1.);}`
export const BLUR_FRAG = `precision highp float;varying vec2 vUv;uniform sampler2D uMap;uniform vec2 uStep;
void main(){vec3 c=vec3(0.);float s=0.;for(int i=-6;i<=6;i++){float f=float(i),w=exp(-f*f*.075);c+=texture2D(uMap,vUv+uStep*f).rgb*w;s+=w;}gl_FragColor=vec4(c/s,1.);}`
export const LENS_FRAG = `precision highp float;varying vec2 vUv;uniform sampler2D uMap,uGlow,uFlare;uniform float uT,uGain,uRush;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 q=vUv-.5;vec2 e=q*dot(q,q)*(.006+uRush*.03);
vec3 c=vec3(texture2D(uMap,vUv+e).r,texture2D(uMap,vUv).g,texture2D(uMap,vUv-e).b);
vec3 g=(texture2D(uGlow,vUv).rgb*.62+texture2D(uFlare,vUv).rgb*vec3(.35,.55,1.)*.55)*uGain;
c=1.-(1.-clamp(c,0.,1.))*(1.-clamp(g,0.,1.));
c+=(h(gl_FragCoord.xy*.37+fract(uT)*7.)-.5)*.032;gl_FragColor=vec4(c,1.);}`

export const PLANET_VERT = `varying vec3 vN,vP,vW;void main(){vP=normalize(position);vN=normalize(mat3(modelMatrix)*normal);
vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`

export const PLANET_FRAG = `precision highp float;varying vec3 vN,vP,vW;uniform vec3 uC1,uC2,uC3,uAtm;uniform float uBand,uScale,uT,uFade,uCloud,uHot;
${NOISE}
void main(){
  vec3 N=normalize(vN),V=normalize(cameraPosition-vW),L=normalize(-vW);
  float q=fbm3(vP*uScale*.8);
  float n=fbm(vP*uScale+q*1.4);
  float b=sin(vP.y*15.+n*6.)*.5+.5;
  n=mix(n,b*.45+n*.45,uBand);
  vec3 c=mix(uC1,uC2,smoothstep(.34,.52,n));c=mix(c,uC3,smoothstep(.54,.72,n));
  float e=fbm3(vP*uScale*5.);c*=.78+.44*e;
  float d=dot(N,L);
  float lit=smoothstep(-.12,.85,d);
  float sp=pow(max(dot(reflect(-L,N),V),0.),26.)*(1.-smoothstep(.34,.46,n))*uCloud;
  float cl=smoothstep(.50,.74,fbm(vP*3.1+vec3(uT*.012,0.,uT*.008)+q))*uCloud;
  c=mix(c,vec3(.95),cl);
  c=c*(lit*1.25+.018)+sp*vec3(1.,.85,.7)*.5;
  float rim=pow(1.-max(dot(N,V),0.),2.6);
  c+=uAtm*(rim*(smoothstep(-.35,.6,d)*1.15+.05+uHot)+uHot*.16);
  gl_FragColor=vec4(c,uFade);}`

export const HALO_FRAG = `precision highp float;varying vec3 vN,vP,vW;uniform vec3 uAtm;uniform float uFade;
void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW),L=normalize(-vW);
float a=pow(clamp(-dot(N,V)*1.9,0.,1.),3.2)*smoothstep(-.5,.7,dot(N,L));gl_FragColor=vec4(uAtm*a,a*uFade);}`

export const SUN_FRAG = `precision highp float;varying vec3 vN,vP,vW;uniform float uT,uFade;${NOISE}
void main(){float q=fbm(vP*3.+uT*.06);float n=fbm(vP*5.5+q*2.4-uT*.09);
vec3 c=mix(vec3(.85,.16,.02),vec3(1.,.62,.14),smoothstep(.28,.56,n));c=mix(c,vec3(1.,.95,.72),smoothstep(.54,.76,n));
float r=max(dot(normalize(vN),normalize(cameraPosition-vW)),0.);
c+=vec3(1.,.42,.10)*pow(1.-r,2.)*.9;gl_FragColor=vec4(c*1.12,uFade);}`

export const RING_FRAG = `precision highp float;varying vec3 vN,vP,vW;varying float vR;uniform float uFade;${NOISE}
void main(){float a=smoothstep(0.,.05,vR)*smoothstep(1.,.93,vR)*(.25+.75*n3(vec3(vR*42.,0.,0.)))*(1.-.85*smoothstep(.02,.0,abs(vR-.62)));
gl_FragColor=vec4(mix(vec3(.85,.66,.45),vec3(.62,.70,.95),vR),a*.75*uFade);}`
export const RING_VERT = `varying vec3 vN,vP,vW;varying float vR;uniform vec2 uR;void main(){vR=(length(position.xy)-uR.x)/(uR.y-uR.x);vP=position;vN=normal;
vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`

export const GALAXY_VERT = `attribute vec3 color;attribute float aS;varying vec3 vC;varying float vA;uniform float uPx,uT,uFade;
void main(){vec3 p=position;float r=length(p.xz),a=uT*.05*(1.-smoothstep(0.,260.,r)*.55);p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;
vec4 m=viewMatrix*vec4(p,1.);float d=-m.z;gl_Position=projectionMatrix*m;
gl_PointSize=clamp(aS*uPx*430./max(d,1.),1.1*uPx,7.*uPx);vC=color*1.35;vA=uFade*mix(.45,1.,smoothstep(120.,190.,length(cameraPosition)))*smoothstep(40.,130.,d);}`
export const STAR_VERT = `attribute vec3 color;attribute float aS;varying vec3 vC;varying float vA;uniform float uPx,uT,uFade;
void main(){vec4 m=viewMatrix*vec4(position+cameraPosition,1.);gl_Position=projectionMatrix*m;
gl_PointSize=max(aS*uPx,1.);vC=color;vA=uFade*(.62+.38*sin(uT*(.6+aS)+position.x));}`
export const POINT_FRAG = `precision mediump float;varying vec3 vC;varying float vA;
void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.0,d);gl_FragColor=vec4(vC,a*a*vA);}`

/** Specks close to the lens: star dust, mist, bubbles or sand, depending on the world */
export const SPECK_VERT = `attribute float aS;varying float vA;varying float vB;uniform vec3 uO;uniform float uPx,uSize,uT,uBubble;
void main(){vec3 b=vec3(26.,16.,18.);vec3 p=mod(position*b+uO*(.5+aS)+vec3(sin(uT*.7+position.z*40.)*.5*uBubble,0.,0.),b)-b*.5;p.z-=11.;
vec4 m=projectionMatrix*vec4(p,1.);gl_Position=m;gl_PointSize=clamp(uSize*uPx*(.35+aS*aS*2.4)*9./-p.z,1.,60.*uPx);
vA=smoothstep(-20.,-13.,p.z)*smoothstep(-2.,-4.,p.z);vB=uBubble;}`
export const SPECK_FRAG = `precision mediump float;varying float vA,vB;uniform vec3 uC;uniform float uO2;
void main(){vec2 q=gl_PointCoord-.5;float d=length(q);float soft=smoothstep(.5,0.,d);
float ring=smoothstep(.5,.44,d)*smoothstep(.30,.46,d)+smoothstep(.12,.0,length(q-vec2(-.16,-.16)))*.9;
gl_FragColor=vec4(uC,mix(soft*soft,ring,vB)*vA*uO2);}`

/** Sand that gathers into words */
export const WORD_VERT = `attribute vec3 aTo;attribute float aS;uniform float uF,uT,uPx;uniform vec2 uFit,uPtr;varying float vA;varying float vS;
void main(){float k=clamp(uF*1.7-aS*.7,0.,1.);k=k*k*(3.-2.*k);
vec3 to=vec3(aTo.xy*uFit.x,0.)+vec3(0.,uFit.y,-10.);to.xy+=vec2(sin(uT*1.3+aS*40.),cos(uT*1.1+aS*60.))*.018;
vec3 from=position*vec3(16.,9.,6.)+vec3(-6.+sin(uT*.5+aS*9.)*1.5,0.,-10.);
vec3 p=mix(from,to,k);p.y+=sin(k*3.14159)*(aS-.4)*2.4;p.x+=sin(k*3.14159)*2.*(aS-.5);
vec2 away=p.xy-uPtr;float near=exp(-dot(away,away)*(1.1+aS));p.xy+=normalize(away+.0001)*near*(.35+aS*.9)*k;p.y+=near*sin(uT*3.+aS*30.)*.12;
gl_Position=projectionMatrix*vec4(p,1.);gl_PointSize=max(uPx*(1.3+aS*1.5)*mix(1.3,1.,k),1.);vA=smoothstep(0.,.12,uF)*mix(.35,1.,k);vS=aS;}`
export const WORD_FRAG = `precision mediump float;varying float vA,vS;
void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(vec3(1.,.70,.38),vec3(1.,.95,.84),vS),smoothstep(.5,.15,d)*vA);}`
