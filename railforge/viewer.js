import * as THREE from "three";
import { OrbitControls } from "./vendor/OrbitControls.js";

// A true Z-up orthographic CAD preview of the exact export triangles.
const canvas=document.getElementById("orbitCanvas");
const fallback=document.getElementById("canvas");
try {
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.setClearColor(0x0d1620);
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(0x0d1620);
  const camera=new THREE.OrthographicCamera(-100,100,100,-100,.1,10000);
  camera.up.set(0,0,1);
  camera.position.set(1,-2,1.4);
  const controls=new OrbitControls(camera,canvas);
  controls.enableDamping=true;controls.dampingFactor=.12;
  controls.rotateSpeed=.82;controls.zoomSpeed=1;controls.panSpeed=.9;
  controls.enablePan=true;controls.screenSpacePanning=true;
  controls.minPolarAngle=0;controls.maxPolarAngle=Math.PI;
  controls.minAzimuthAngle=-Infinity;controls.maxAzimuthAngle=Infinity;
  controls.minZoom=.08;controls.maxZoom=30;
  controls.enableZoom=true;
  controls.listenToKeyEvents(canvas);
  scene.add(new THREE.HemisphereLight(0xe6f2ff,0x5c718a,2.2));
  const key=new THREE.DirectionalLight(0xfff5df,2.7);
  key.position.set(-2,-3,6);scene.add(key);
  const rim=new THREE.DirectionalLight(0xc3dfff,1.25);
  rim.position.set(4,5,2);scene.add(rim);
  const underside=new THREE.DirectionalLight(0xa4bfda,.8);
  underside.position.set(0,-1,-4);scene.add(underside);
  const group=new THREE.Group();scene.add(group);
  const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:.04,side:THREE.FrontSide});
  const box=new THREE.Box3(),center=new THREE.Vector3(),size=new THREE.Vector3();
  const dirs={
    "3d":new THREE.Vector3(.54,-1,.85),
    top:new THREE.Vector3(0,-.00001,1),
    bottom:new THREE.Vector3(0,-.00001,-1),
    front:new THREE.Vector3(0,-1,0),
    back:new THREE.Vector3(0,1,0),
    left:new THREE.Vector3(-1,0,0),
    right:new THREE.Vector3(1,0,0)
  };
  let current=null,mode=null,lastExploded=false,aspect=1,dirty=true;
  let forceReset=false;
  function clear(){
    for(const item of [...group.children]){group.remove(item);item.geometry.dispose()}
  }
  function rebuild(model,exploded){
    clear();
    if(!model){box.makeEmpty();return}
    const zTop=model.p.thick+(model.p.base==="grid"?4.75:0),at=(t,z)=>t.every(v=>Math.abs(v[2]-z)<.00002);
    for(const [i,m] of model.preview.entries()){
      const positions=new Float32Array(m.tris.length*9),colors=new Float32Array(positions.length);
      const color=new THREE.Color();let j=0;
      for(const t of m.tris){
        let c=t.previewColor||m.color;
        if(!t.previewColor&&m.name.toLowerCase().includes("rail")){
          if(model.p.base==="grid"&&model.p.magMode!=="none"&&at(t,model.p.magDepth))c="#23374c";
          else if(model.p.join&&at(t,zTop+.6))c="#34465b";
        }
        color.set(c);
        for(const v of t){positions[j]=v[0];colors[j++]=color.r;positions[j]=v[1];colors[j++]=color.g;positions[j]=v[2];colors[j++]=color.b;}
      }
      const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.BufferAttribute(positions,3));geo.setAttribute("color",new THREE.BufferAttribute(colors,3));
      geo.computeVertexNormals();geo.computeBoundingBox();
      const mesh=new THREE.Mesh(geo,material);
      if(exploded&&!m.name.toLowerCase().includes("rail"))mesh.position.z=15+(i%3)*2;
      group.add(mesh);
    }
    group.updateMatrixWorld(true);box.setFromObject(group);box.getCenter(center);box.getSize(size);
  }
  function fit(direction,resetZoom=true){
    if(box.isEmpty())return;
    const d=Math.max(100,size.length()*2);
    camera.position.copy(center).addScaledVector(direction.clone().normalize(),d);
    controls.target.copy(center);camera.lookAt(center);camera.updateMatrixWorld(true);
    let maxX=0,maxY=0;
    for(let x of [box.min.x,box.max.x])for(let y of [box.min.y,box.max.y])for(let z of [box.min.z,box.max.z]){
      const v=new THREE.Vector3(x,y,z).applyMatrix4(camera.matrixWorldInverse);
      maxX=Math.max(maxX,Math.abs(v.x));maxY=Math.max(maxY,Math.abs(v.y));
    }
    const half=Math.max(5,maxY,maxX/aspect)*1.18;
    camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;
    camera.near=.1;camera.far=d+size.length()*4+100;
    if(resetZoom)camera.zoom=1;
    camera.updateProjectionMatrix();controls.update();dirty=true;
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const next=w/h;
    renderer.setSize(w,h,false);aspect=next;
    if(current)fit(camera.position.clone().sub(controls.target),false);
    dirty=true;
  }
  function update(model,nextMode,exploded){
    const modelChanged=model!==current||exploded!==lastExploded,viewChanged=nextMode!==mode||forceReset;
    const direction=viewChanged?dirs[nextMode]:camera.position.clone().sub(controls.target);
    if(modelChanged){current=model;lastExploded=exploded;rebuild(model,exploded)}
    if(viewChanged||modelChanged){mode=nextMode;forceReset=false;controls.enableRotate=mode==="3d";fit(direction||dirs["3d"]);dirty=true;}
  }
  controls.addEventListener("change",()=>dirty=true);
  function animate(){requestAnimationFrame(animate);controls.update();if(dirty){renderer.render(scene,camera);dirty=false}}
  window.RailView={update,reset(){forceReset=true}};
  fallback.classList.add("hidden");canvas.classList.remove("hidden");resize();
  new ResizeObserver(resize).observe(canvas);
  window.addEventListener("resize",resize);
  canvas.addEventListener("pointerdown",()=>canvas.focus({preventScroll:true}));
  canvas.addEventListener("webglcontextlost",event=>{event.preventDefault();window.RailView=null;canvas.classList.add("hidden");fallback.classList.remove("hidden");window.viewButtons();window.draw()});
  window.viewButtons();window.draw();animate();
} catch(error) {
  // The older software renderer remains available on devices without WebGL.
  console.warn("RailForge WebGL preview unavailable; using basic preview",error);
  window.RailView=null;canvas.classList.add("hidden");fallback.classList.remove("hidden");window.viewButtons();window.draw();
}
