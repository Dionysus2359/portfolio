/** A small, on-demand ray-traced gallery. All scene distances are in metres. */
const vertexSource = `#version 300 es
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

const fragmentSource = `#version 300 es
precision highp float;
uniform vec2 resolution;
uniform vec2 lampPosition;
uniform vec3 lampColour;
uniform int material;
out vec4 pixel;

float hash(vec3 p) {
  p = fract(p * .1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),
                 mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),
                 mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
mat2 turn(float angle) {
  float c=cos(angle), s=sin(angle);
  return mat2(c,-s,s,c);
}
const vec3 centre=vec3(0.,1.84,0.);

// A rolled ribbon with an eccentric bore, three lobes and a half twist.
float ribbon(vec3 p) {
  p -= centre;
  p.xz=turn(-.52)*p.xz;
  p.xy=turn(.28)*p.xy;
  vec2 ellipse=vec2(p.x/.91,p.y/1.09);
  float a=atan(ellipse.y,ellipse.x);
  float radius=.78+.11*cos(3.*a+.7);
  vec2 profile=vec2(length(ellipse)-radius,p.z-.32*sin(2.*a-.2));
  profile=turn(a*.5+.6)*profile;
  vec2 edge=abs(profile)-vec2(.19,.28);
  return (length(max(edge,0.))+min(max(edge.x,edge.y),0.)-.09)*.58;
}
vec3 ribbonNormal(vec3 p) {
  const vec2 e=vec2(.0015,0.);
  return normalize(vec3(ribbon(p+e.xyy)-ribbon(p-e.xyy),
                        ribbon(p+e.yxy)-ribbon(p-e.yxy),
                        ribbon(p+e.yyx)-ribbon(p-e.yyx)));
}
float ribbonHit(vec3 origin,vec3 ray,float limit) {
  vec3 offset=origin-centre;
  float along=dot(offset,ray);
  float disc=along*along-dot(offset,offset)+2.45;
  if(disc<0.) return limit;
  float t=max(.003,-along-sqrt(disc));
  float end=min(limit,-along+sqrt(disc));
  for(int i=0;i<84;i++){
    if(t>=end) break;
    float d=ribbon(origin+t*ray);
    if(d<.0013) return t;
    t+=max(d,.001);
  }
  return limit;
}

// Ray-box intersections keep the architecture cheap enough for reflected rays.
void boxHit(vec3 o,vec3 r,vec3 mid,vec3 halfSize,float id,
            inout float t,inout vec3 normal,inout float surface) {
  vec3 inv=1./(r+vec3(.000001));
  vec3 q=(mid-o)*inv, delta=halfSize*abs(inv);
  vec3 near=q-delta, far=q+delta;
  float entry=max(near.x,max(near.y,near.z));
  if(entry>.002 && entry<t && entry<min(far.x,min(far.y,far.z))) {
    normal=-sign(r)*step(near.yzx,near)*step(near.zxy,near);
    t=entry;surface=id;
  }
}
void architecture(vec3 o,vec3 r,out float t,out vec3 n,out float id) {
  t=60.;n=vec3(0,1,0);id=0.;
  boxHit(o,r,vec3(0,-.21,0),vec3(12,.21,12),1.,t,n,id);
  boxHit(o,r,vec3(-5.35,2.,-3.15),vec3(3.0,3.,.30),2.,t,n,id);
  boxHit(o,r,vec3(2.75,2.,-3.75),vec3(4.05,3.,.32),2.,t,n,id);
  boxHit(o,r,vec3(4.35,1.8,-.35),vec3(.28,3.0,3.4),3.,t,n,id);
  boxHit(o,r,vec3(-4.8,1.8,1.0),vec3(.22,3.,2.8),3.,t,n,id);
  boxHit(o,r,vec3(0,.28,0),vec3(1.42,.28,1.0),4.,t,n,id);
  boxHit(o,r,vec3(0,.60,0),vec3(1.51,.06,1.08),4.,t,n,id);
}
vec3 sky(vec3 r) {
  vec3 skyColour=mix(vec3(.075,.12,.11),vec3(1.9,2.05,1.95),smoothstep(-.45,.85,r.y));
  return skyColour+vec3(1.8)*(1.-smoothstep(.07,.085,abs(r.x+.25)))*smoothstep(.3,.7,r.y);
}
float stoneTexture(vec3 p){
  float grain=noise(p*27.)*.018+noise(p*6.)*.038;
  float seam=noise(vec3(p.x*3.,p.y*23.+p.z*8.,p.z*2.))*.04;
  return grain+seam;
}
vec3 surfaceColour(float id,vec3 p){
  float grit=stoneTexture(p);
  if(id==1.) {
    vec2 joint=abs(fract((p.xz+.4)/2.4)-.5);
    float grout=smoothstep(.494,.499,max(joint.x,joint.y));
    return (vec3(.36,.33,.27)+grit)*(1.-grout*.23);
  }
  if(id==4.) return vec3(.45,.35,.23)+2.*grit;
  if(id==3.) {
    float flute=.80+.20*cos(p.z*35.);
    return (vec3(.033,.067,.054)+grit*.43)*flute;
  }
  return vec3(.46,.41,.32)+grit;
}
vec3 lamp(){
  return vec3(mix(-3.9,3.9,lampPosition.x),mix(1.4,5.1,lampPosition.y),2.3);
}
float sculptureShadow(vec3 p,vec3 l,float distanceToLight){
  float t=.025, shade=1.;
  for(int i=0;i<32;i++){
    float d=ribbon(p+t*l);
    if(d<.0018) return .12;
    shade=min(shade,6.*d/t);
    t+=clamp(d,.018,.5);
    if(t>=distanceToLight)break;
  }
  return .12+.88*clamp(shade,0.,1.);
}
vec3 studioSurface(vec3 p,vec3 n,float id,float shade) {
  vec3 delta=lamp()-p, l=normalize(delta);
  // Daylight washes through the vertical opening in the back wall.
  float shaft=p.x+.47*p.y+.4*p.z+1.1;
  float sunStripe=smoothstep(-1.09,-.94,shaft)*(1.-smoothstep(.16,.38,shaft));
  float mullion=mix(.34,1.,smoothstep(.04,.07,abs(shaft+.35)));
  float daylight=.23+.42*max(dot(n,normalize(vec3(-.72,.85,.24))),0.)+sunStripe*mullion*.9;
  vec3 led=lampColour*8.*max(dot(n,l),0.)/(1.+dot(delta,delta)*.55)*shade;
  float ambientOcclusion=id==1.?mix(.62,1.,smoothstep(1.,2.0,length(p.xz))):1.;
  return surfaceColour(id,p)*(daylight*ambientOcclusion+led);
}
vec3 environment(vec3 p,vec3 ray) {
  float t,id;vec3 n;architecture(p,ray,t,n,id);
  vec3 col=id==0.?sky(ray):studioSurface(p+t*ray,n,id,1.);
  vec3 toLight=normalize(lamp()-p);
  float highlight=dot(ray,toLight);
  return col+3.5*lampColour*smoothstep(.978,.994,highlight);
}
vec3 sculpture(vec3 p,vec3 ray){
  vec3 n=ribbonNormal(p);
  vec3 refl=reflect(ray,n);
  vec3 env=environment(p+n*.012,refl);
  float fresnel=pow(1.-clamp(dot(n,-ray),0.,1.),5.);
  vec3 l=normalize(lamp()-p);
  float diffuse=max(dot(n,l),0.);
  if(material==0){
    return env*vec3(.89,.93,.90)+.08*lampColour*diffuse+fresnel*.14;
  }
  if(material==1){
    float pits=smoothstep(.66,.81,noise(p*49.));
    vec3 mineral=vec3(.52,.44,.32)+stoneTexture(p*1.8)*2.-pits*.15;
    return mineral*(.47+.30*max(n.y,0.)+.95*lampColour*diffuse)+env*.045;
  }
  // Approximate a thick green glass edge by tracing the transmitted room ray.
  vec3 transmitted=refract(ray,n,1./1.49);
  vec3 through=environment(p+transmitted*.34,transmitted);
  vec3 glass=through*mix(vec3(.73,.94,.84),vec3(.24,.63,.41),1.-abs(dot(n,ray)));
  return mix(glass,env,.12+.86*fresnel)+.07*lampColour*pow(max(dot(refl,l),0.),20.);
}
void main(){
  vec2 uv=(2.*gl_FragCoord.xy-resolution)/resolution.y;
  vec3 eye=vec3(2.25,2.15,6.);
  vec3 forward=normalize(vec3(0,1.46,0)-eye);
  vec3 right=normalize(cross(forward,vec3(0,1,0))), up=cross(right,forward);
  vec3 ray=normalize(forward*2.45+uv.x*right+uv.y*up);
  float t,id;vec3 normal;architecture(eye,ray,t,normal,id);
  float object=ribbonHit(eye,ray,t);vec3 col;
  if(object<t) col=sculpture(eye+object*ray,ray);
  else if(id==0.) col=sky(ray);
  else {
    vec3 p=eye+t*ray, delta=lamp()-p,l=normalize(delta);
    float shade=sculptureShadow(p+normal*.015,l,length(delta));
    float blocker,blockId;vec3 blockNormal;
    architecture(p+normal*.012,l,blocker,blockNormal,blockId);
    if(blocker<length(delta)) shade*=.13;
    col=studioSurface(p,normal,id,shade);
    if(id==1. || (id==4. && normal.y>.9)) {
      vec3 reflected=reflect(ray,normal), start=p+normal*.014;
      float contact=ribbonHit(start,reflected,7.);
      if(contact<7.) col=mix(col,sculpture(start+contact*reflected,reflected),id==1.?.13:.09);
    }
  }
  col=pow(col/(.91+col*.71),vec3(1./2.2));
  col*=1.-.08*min(dot(uv,uv),2.);
  pixel=vec4(col,1.);
}`;

export interface StudioSettings {
  material: number;
  light: readonly [number, number];
  colour: readonly [number, number, number];
}

export function createStudioRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", {
    alpha: false, antialias: false, depth: false, powerPreference: "low-power",
  });
  if (!gl) throw new Error("WebGL unavailable");
  const program = gl.createProgram();
  try {
    for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error("Shader unavailable");
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const error = gl.getShaderInfoLog(shader);
        gl.deleteShader(shader);
        throw new Error(error ?? "Shader compilation failed");
      }
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Program link failed");
  } catch (error) {
    gl.deleteProgram(program);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    throw error;
  }
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const resolution = uniform("resolution"), position = uniform("lampPosition");
  const colour = uniform("lampColour"), material = uniform("material");
  return {
    draw(settings: StudioSettings) {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const scale = Math.min(window.devicePixelRatio || 1, 1480 / rect.width, 820 / rect.height);
      const width = Math.round(rect.width * scale), height = Math.round(rect.height * scale);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width; canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.useProgram(program);
      gl.uniform2f(resolution, width, height);
      gl.uniform2f(position, ...settings.light);
      gl.uniform3f(colour, ...settings.colour);
      gl.uniform1i(material, settings.material);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteProgram(program);
    },
  };
}
