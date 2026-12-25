import * as T from 'three'
const vertexShader = `
 varying vec3 p, n, v;
 void main(){
   p=position;
   n=normalMatrix*normal;
   vec4 pos=modelViewMatrix*vec4(p,1.);
   v=-pos.xyz;
   gl_Position=projectionMatrix*pos;
 }
`
const output = `
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
`
export function glassWall() {
  return new T.ShaderMaterial({
    vertexShader,
    transparent: true,
    depthWrite: false,
    fragmentShader:
      `
   varying vec3 n,v,p;
   void main(){
    vec3 N=normalize(n);
    float facing=max(0.,dot(N,normalize(v)));
    float fresnel=pow(1.-facing,3.);
    float a=N.x;
    float traces=.45*exp(-600.*pow(abs(a+.738),2.))+.67*exp(-4020.*pow(abs(a+.811),2.))+.3*exp(-720.*pow(abs(a-.69),2.));
    traces*=.6+.38*sin(p.y*1.09+.5);
    vec3 color=mix(vec3(.21,.108,.063),vec3(.99,.918,.705),smoothstep(0.,.16,facing));
    gl_FragColor=vec4(color,clamp(.052+traces+fresnel*.95,0.,.95));
  ` + output,
  })
}
export function liquid() {
  return new T.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      roast: { value: new T.Color() },
      baseColor: { value: new T.Color() },
      layer: { value: 0 },
      fill: { value: 1 },
      mixAmount: { value: 0 },
      spin: { value: 0 },
    },
    vertexShader,
    fragmentShader:
      `
   varying vec3 n,v,p;
   uniform float time, layer, fill, mixAmount, spin;
   uniform vec3 roast, baseColor;
   void main(){
    vec3 N=normalize(n);
    float facing=max(0.,dot(N,normalize(v)));
    float y=p.y+2.737;
    float u=atan(p.x,p.z)*3.;
    float a=u+sin(p.y*2.9+time*.71)+p.y*spin*4.5;
    float veins=.43*sin(a+time*.54)+.32*cos(a*2.+y*1.6)+.093*sin(8.*a);
    float h=y+veins*(.24+mixAmount*1.5)+.13*sin(y*4.+a*2.);
    float base=mix(6.8,5.474*layer,fill);
    float cream=layer>0. ? 1.-smoothstep(base-.29,base+.31+mixAmount*2.5,h) : 0.;
    float edge=pow(1.-facing,2.);
    vec3 coffee=mix(roast,baseColor,cream);
    vec3 blended=mix(roast,baseColor,layer);
    coffee=mix(coffee,blended*(1.+veins*.16),mixAmount);
    coffee+=roast*(.4*edge+.18*smoothstep(2.,5.46,y));
    coffee+=vec3(.16,.038,.002)*sin(h*1.8+a*2.)*sin(mixAmount*3.14159)*.38;
    coffee*=.83+.29*dot(N,normalize(vec3(-.56,.78,1.)));
    coffee+=vec3(.36,.114,.021)*smoothstep(5.24,5.46,y)*smoothstep(2.72,3.08,length(p.xz));
    gl_FragColor=vec4(coffee,1.);
  ` + output,
  })
}
// Cylindrical brushed stainless steel. Long, broken highlights follow the camera.
export function brushedSteel() {
  return new T.ShaderMaterial({
    vertexShader,
    fragmentShader:
      `
   varying vec3 n,v,p;
   void main(){
    vec3 N=normalize(n);
    float x=N.x;
    float y=p.y;
    float lines=fract(sin(dot(vec2(floor(y*500.),floor(x*14.)),vec2(6.28,17.34)))*1691.);
    float dark= .23*cos(x*8.1+.7)+.15*sin(x*4.2-.4)-.17*cos(x*15.2+.54);
    float val=.42+dark;
    val+=.34*exp(-66.*pow(abs(x+.56),2.))+.34*exp(-162.*pow(abs(x-.31),2.));
    val*=.91+.23*(1.-smoothstep(-2.74,-1.48,y));
    val-=.24*smoothstep(-1.28,-.68,y);
    val=clamp(val+lines*.038,.086,1.);
    vec3 color=mix(vec3(.11,.087,.064),vec3(1.,.988,.915),val);
    color+=vec3(.011,.009,.008)*sin(155.*y);
    gl_FragColor=vec4(color,1.);
  ` + output,
  })
}
