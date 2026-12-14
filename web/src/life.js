import * as T from 'three'

// All moving objects share four batches. Their colours stay constant between frames.
export function createLife(scene, blur) {
  const dummy = new T.Object3D(), tint = new T.Color(), batches = []
  let first = true
  function batch(geometry, material, capacity) {
    const mesh = new T.InstancedMesh(geometry, material, capacity)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled = false
    batches.push(mesh)
    scene.add(mesh)
    return (x,y,z,w,h,d,color,angle=0) => {
      dummy.position.set(x,y,z)
      dummy.rotation.z = angle
      dummy.scale.set(w,h,d)
      dummy.updateMatrix()
      if (first) mesh.setColorAt(mesh.count,tint.setHex(color))
      mesh.setMatrixAt(mesh.count++,dummy.matrix)
    }
  }
  const solid = batch(new T.BoxGeometry(),new T.MeshLambertMaterial(),1600)
  const head = batch(new T.SphereGeometry(.5,8,6),new T.MeshLambertMaterial(),160)
  const light = batch(new T.BoxGeometry(),new T.MeshBasicMaterial(),320)
  const pool = batch(new T.PlaneGeometry().rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map:blur, transparent:true, depthWrite:false, opacity:.68}),240)
  const paints = [0xffbe39,0xebeae4,0x569cdf,0xea5747,0x39beae,0xedefff,0x344969]
  function car(x,z,axis,dir,color) {
    function part(draw,along,y,across,l,h,w,c) {
      if(axis) draw(x+across,y,z+dir*along,w,h,l,c)
      else draw(x+dir*along,y,z+across,l,h,w,c)
    }
    part(pool,0,.09,0,7,1,3.6,0x041225)
    part(pool,3.35,.095,0,6,1,3.1,0xffffbb)
    part(solid,0,.63,0,4.1,.68,1.81,color)
    part(solid,-.15,1.15,0,2.5,.49,1.62,0x163549)
    part(solid,-.19,1.44,0,2.27,.16,1.65,color)
    part(solid,-.25,1.18,0,.12,.51,1.66,color)
    for(const side of [-1,1]) {
      for(const end of [-1,1]) part(solid,end*1.34,.34,side*.82,.63,.58,.28,0x0e192f)
      part(light,2.06,.75,side*.59,.07,.21,.49,0xfff4cc)
      part(light,-2.06,.76,side*.6,.07,.19,.43,0xff473c)
    }
  }
  function walk(t,id,cx,z) {
    const phase = (t*(1.07+.09*(id%5))+id*13.43+7)%52
    const x = cx+13-Math.abs(phase-26)
    const swing = Math.sin(phase*4.7)*.57
    const y = 1.07+.055*Math.abs(swing)
    const coat = paints[(id*5)%7], skin=[0xfac89a,0xab694e,0xeaa67d][id%3]
    pool(x,.336,z,1.5,1,1,0x06142b)
    solid(x,y+.35,z,.39,.7,.43,coat)
    head(x,y+.9,z,.4,.46,.4,skin)
    head(x,y+1.03,z,.43,.27,.42,id%4?0x38251d:0xcb8044)
    for(const side of [-1,1]) {
      const step = side*swing
      solid(x+.34*Math.sin(step),y-.32,z+side*.12,.17,.72,.18,0x21304b,step)
      solid(x+.67*Math.sin(step),y-.67*Math.cos(step),z+side*.12,.27,.12,.2,0xe7edf4)
      solid(x-.29*Math.sin(step),y+.29,z+side*.28,.15,.62,.15,coat,-step)
    }
  }
  return t => {
    for(const mesh of batches) mesh.count=0
    // Perpendicular streams pass intersections half a block apart.
    let id=0
    for(const axis of [0,1]) for(let road=-1;road<=2;road++)
      for(const dir of [-1,1]) for(let k=0;k<4;k++) {
        const lane=road*40+20+(axis?-1:1)*dir*1.85
        const offset=(t*6+80*k+40*((road+1+(dir>0?1:0))%2)+axis*20+9)%320
        const along=dir>0?offset-60:260-offset
        car(axis?lane:along,axis?along:lane,axis,dir,paints[id++%7])
      }
    id=0
    for(const x of [-40,0,40,80,120]) for(const z of [-40,0,40])
      for(const lane of [15.64,14.62,-15.59]) walk(t,id++,x,z+lane)
    for (const mesh of batches) mesh.instanceMatrix.needsUpdate=true
    first=false
  }
}
