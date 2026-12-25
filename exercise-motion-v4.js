/* Side and frontal projections in centimetres. The floor is y=0.
   The same joint coordinates drive the limbs, clothes, grips and supports. */
const ExerciseMotion = (() => {
  'use strict';
  const rad = Math.PI / 180;
  const offset = ([x,y], dx, dy) => [x+dx,y+dy];
  const polar = (p, angle, length) => offset(p, Math.cos(angle*rad)*length, Math.sin(angle*rad)*length);
  const mid = ([x,y],[a,b],t=.5) => [x+(a-x)*t,y+(b-y)*t];
  const distance = (a,b) => Math.hypot(b[0]-a[0],b[1]-a[1]);
  const bearing = (a,b) => Math.atan2(b[1]-a[1],b[0]-a[0])/rad;
  const clamp = t => Math.max(0, Math.min(1,t));
  const ease = t => .5 - .5*Math.cos(Math.PI*clamp(t));

  // Intersection of two circles: anchor the hand or foot, solve for elbow/knee.
  function joint(a,b,first,second,side) {
    const d = distance(a,b);
    const along = (first*first-second*second+d*d)/(2*d);
    const bend = Math.sqrt(Math.max(0,first*first-along*along));
    return polar(mid(a,b,along/d),bearing(a,b)+side*90,bend);
  }
  function joint3(a,b,first,second,pole) {
    const vx=b[0]-a[0], vy=b[1]-a[1], vz=b[2]-a[2];
    const raw=Math.hypot(vx,vy,vz) || 1;
    const d=Math.max(Math.abs(first-second)+1, Math.min(first+second-.05, raw));
    const ux=vx/raw, uy=vy/raw, uz=vz/raw;
    const along=(first*first-second*second+d*d)/(2*d);
    const bend=Math.sqrt(Math.max(0,first*first-along*along));
    const dot=pole[0]*ux+pole[1]*uy+pole[2]*uz;
    let px=pole[0]-dot*ux, py=pole[1]-dot*uy, pz=pole[2]-dot*uz;
    const pn=Math.hypot(px,py,pz) || 1;
    px/=pn; py/=pn; pz/=pn;
    return [a[0]+ux*along+px*bend, a[1]+uy*along+py*bend, a[2]+uz*along+pz*bend];
  }
  const knee = (h,a) => joint(h,a,45,44,-1);
  const elbow = (s,w) => joint(s,w,35,33,1);
  const leg = (h,k,a,angle=0) => ({h,k,a,angle});
  const arm = (s,e,w,grip='free') => ({s,e,w,grip});
  function hanging(s,angle=88,forearm=82,grip='round') {
    const e=polar(s,angle,35);
    return arm(s,e,polar(e,forearm,33),grip);
  }
  function toe(x,rotation,lift=0,reach=19) {
    return polar(polar([x,-lift],rotation-90,9),rotation+180,reach);
  }
  const notes = {
    'floor-pushup':['Поставь ладони чуть шире плеч. Упрись носками в пол и напряги живот.','Веди локти назад и слегка в стороны. Опусти грудь к полу, не провисая в пояснице.','Оттолкнись ладонями. Грудь и таз поднимаются вместе.'],
    squat:['Прижми гантель к груди. Поставь стопы примерно на ширине плеч.','Согни колени и тазобедренные суставы. Пятки остаются на полу.','Надави всей стопой на пол и встань. Колени движутся по линии носков.'],
    'bent-over-row':['Наклонись от таза и слегка согни колени. Гантели под плечами.','Тяни локти назад вдоль боков. Сохраняй наклон корпуса.','Плавно выпрями руки, сохраняя спину ровной.'],
    'lateral-raise':['Опусти плечи и немного согни локти. Держи кисти прямо.','Веди локти в стороны и чуть вперёд до уровня плеч или ниже.','Опускай руки без рывка. Сохраняй угол в локтях.'],
    rdl:['Встань ровно, стопы на ширине таза. Держи гантели перед бёдрами, колени чуть согнуты.','Отводи таз назад с ровной спиной. Веди гантели близко к ногам до натяжения сзади бедра.','Надави стопами в пол и выпрямись, сжав ягодицы без прогиба в пояснице.'],
    'bicep-curl':['Встань ровно. Разверни ладони вперёд, оставь локти у боков.','Согни руки, не раскачивая корпус. Кисти на одной линии с предплечьями.','Медленно разогни руки, не отводя локти назад.'],
    'sumo-squat':['Поставь стопы широко и разверни носки наружу. Опусти гантели на прямых руках между ног.','Опустись в присед, разводя колени по линии носков. Спина остаётся ровной.','Надави всей стопой на пол и выпрямись, сжав ягодицы наверху.'],
    'one-arm-row':['Выставь одну ногу вперёд. Наклонись и обопрись ладонью на бедро чуть выше колена. Гантель в другой руке.','Веди локоть к тазу, не разворачивая грудь в сторону.','Плавно выпрями руку. Сделай столько же с другой стороны.'],
    'reverse-lunge':['Встань прямо, стопы на ширине таза. Поставь руки на пояс.','Шагни назад на носок, затем согни обе ноги. Передняя пятка на полу.','Встань за счёт передней ноги и верни заднюю стопу на место.'],
    'overhead-press':['Держи гантели у плеч, кисти над локтями. Слегка напряги живот.','Выжми гантели вверх без толчка ногами. Не прогибай поясницу.','Подконтрольно опусти гантели к плечам.'],
    woodchopper:['Встань чуть шире плеч и слегка согни колени. Подними гантель двумя руками к плечу.','Напряги пресс и проведи гантель по диагонали вниз к противоположному бедру, поворачивая корпус.','Плавно верни гантель вверх по той же линии. После подхода смени сторону.']
  };

  function pose(id,t,alternate=false) {
    let a=[0,-9], h=[-2,-97.5], tilt=0;
    let legs, arms, front=false, center=8, height=202, width=145;
    let s, headTilt;
    if (id==='floor-pushup') {
      center=87; height=105; width=226;
      // Keep toes and palms planted as the heels travel forward slightly.
      const footAngle=60+26*t;
      a=toe(0,footAngle);
      const axis=-17.2+15.3*t;
      h=polar(a,axis,89);
      tilt=90+axis;
      s=polar(h,axis,56);
      const w=[133,-4];
      // The arms shorten in side projection as the elbows move outwards.
      const e=joint(s,w,32-6*t,28-5*t,1);
      legs=[leg(h,polar(a,axis,44),a,footAngle)];
      arms=[arm(s,e,w,'palm')];
    } else if (id==='lateral-raise'||id==='overhead-press'||id==='sumo-squat'||id==='woodchopper') {
      front=true; center=0; width=214;
      legs=[]; arms=[];
      if (id==='sumo-squat') {
        height=202;
        const hy=-93+55*t;
        h=[0,hy]; s=[0,hy-(56-2*t)];
        for (const side of [-1,1]) {
          legs.push(leg([side*(12+2*t),hy],[side*(27+25*t),-50.5+3.5*t],[side*42,-9],0));
          const shoulder=[side*20,s[1]+4];
          const w=[side*16,shoulder[1]+68];
          arms.push(arm(shoulder,mid(shoulder,w,35/68),w,'bar'));
        }
      } else if (id==='woodchopper') {
        height=226;
        const dir=alternate?-1:1;
        const frontArc=Math.sin(Math.PI*t);
        const hy=-95+13*t;
        h=[dir*(4-11*t),hy];
        tilt=dir*(10-26*t);
        s=polar(h,-90+tilt,56);
        const sc=polar(s,90+tilt,5);
        const yaw=dir*(-34+68*t)*rad;
        const w3=[dir*(43-83*t),-193+111*t+6*frontArc,26+37*frontArc];
        const w=[w3[0],w3[1]];
        for (const side of [-1,1]) {
          const hip=polar(h,tilt+(side===1?0:180),11);
          const kneeX=side*26+(side===-dir?-5*t:2*t);
          legs.push(leg(hip,[kneeX,-52+7*t],[side*28,-9],0));
        }
        const pair=[-1,1].map(side=>{
          const rx=side*20*Math.cos(yaw);
          const s3=[sc[0]+rx*Math.cos(tilt*rad),sc[1]+rx*Math.sin(tilt*rad),-side*20*Math.sin(yaw)];
          const e3=joint3(s3,w3,35,33,[side*.45,.85,-.15]);
          return {z:s3[2],s:[s3[0],s3[1]],e:[e3[0],e3[1]]};
        }).sort((a,b)=>a.z-b.z);
        pair.forEach((p,idx)=>arms.push(arm(p.s,p.e,w,idx===1?'goblet':'hold')));
      } else {
        h=[0,-97]; s=[0,-153];
        height=id==='overhead-press'?250:202;
        for (const side of [-1,1]) {
          legs.push(leg([side*10,-97],[side*14,-52],[side*18,-9],0));
          const shoulder=[side*21,-149-2*t];
          const mirror = angle => side===1?angle:180-angle;
          if (id==='lateral-raise') {
            arms.push(hanging(shoulder,mirror(82-81*t),mirror(93-81*t),'round'));
          } else {
            const e=polar(shoulder,mirror(28-111*t),35);
            const w=polar(e,mirror(-90-12*Math.sin(Math.PI*t)-7*t),32);
            arms.push(arm(shoulder,e,w,'bar'));
          }
        }
      }
    } else {
      if (id==='squat') {
        const k=polar(a,-90+31*t,44);
        h=polar(k,-93-81*t,45);
        tilt=5+29*t;
      } else if (id==='rdl') {
        tilt=4+68*t;
        const k=polar(a,-88+5*t,44);
        h=polar(k,-94-40*t,45);
        legs=[leg(h,k,a)];
      } else if (id==='one-arm-row') {
        // The working arm and the rear leg are on the near side.
        center=8; height=160; width=165;
        tilt=53;
        h=[0,-83];
        const lead=[42,-9], rear=[-53,-9];
        const farHip=offset(h,8,0), nearHip=offset(h,-6,0);
        legs=[leg(farHip,knee(farHip,lead),lead),leg(nearHip,knee(nearHip,rear),rear)];
      } else if (id==='bent-over-row') {
        tilt=59; height=176;
        h=polar(polar(a,-75,44),-128,45);
      } else if (id==='reverse-lunge') {
        center=-19; width=175;
        // Transfer weight to the planted foot, then sink as the rear toes land.
        const step=ease(t/.66);
        const lower=t*t*(1.55-.55*t);
        const k=polar(a,-88+16*lower+5*(step-lower),44);
        h=polar(k,-98-70*lower-16*(step-lower),45);
        tilt=3+9*step+4*lower;
        const rotation=50*step**1.4+20*lower;
        const lift=2.5*Math.sin(step*Math.PI)**2;
        // Pivot on the tip of the shoe once the foot touches down.
        const rear=toe(14-89*step,rotation,lift,21);
        legs=[leg(h,knee(h,rear),rear,rotation),leg(h,k,a)];
      }
      s=polar(h,-90+tilt,56);
      const sa=polar(h,-90+tilt,51);
      if (!legs) legs=[leg(h,knee(h,a),a)];
      if (id==='squat') {
        const w=offset(s,20,7);
        arms=[arm(sa,elbow(sa,w),w,'goblet')];
      } else if (id==='rdl') {
        arms=[hanging(sa,85+11*t,86+10*t,'bar')];
      } else if (id==='reverse-lunge') {
        const w=polar(h,tilt-90,14);
        // Elbows point partly out of the side view.
        arms=[arm(sa,joint(sa,w,31,27,1),w,'hip')];
      } else if (id==='one-arm-row') {
        const far=offset(sa,10,-1);
        const w=offset(legs[0].k,-2,-10);
        // Let the shoulder blade travel back with the elbow.
        const near=offset(sa,-10-3*t,2-3*t);
        const pull=hanging(near,95+92*t,91-17*Math.sin(t*Math.PI/2),'bar');
        arms=[arm(far,joint(far,w,34,31,1),w,'thigh'),pull];
      } else if (id==='bicep-curl') {
        arms=[hanging(sa,92-3*t,82-135*t)];
      } else {
        arms=[hanging(sa,92+99*t,85-17*t,'bar')];
      }
    }
    // Offset the far side slightly to show the second hand/leg in profile.
    if (legs.length===1) {
      const l=legs[0];
      legs.unshift(leg(offset(l.h,7,-1),offset(l.k,7,-1),offset(l.a,7,-1),l.angle));
    }
    if (arms.length===1) {
      const l=arms[0];
      const reach=l.grip==='goblet'||l.grip==='hip'?0:7;
      arms.unshift(arm(offset(l.s,reach,-1),offset(l.e,reach,-1),offset(l.w,reach,-1),l.grip));
    }
    return {h,s,tilt,legs,arms,front,center,height,width,headTilt:headTilt??tilt};
  }

  // Local coordinates for each piece: y runs from the proximal to the distal joint.
  const shapes = new Map();
  // Trace projected joints along the exact same path as the demonstration.
  const routes=new Map();
  function track(id,p) {
    switch (id) {
      case 'floor-pushup': return [p.s];
      case 'sumo-squat':
      case 'squat': return [p.h];
      case 'woodchopper': return [p.arms[1].w];
      case 'reverse-lunge': return [p.h,p.legs[0].a];
      default: return p.front?p.arms.map(a=>a.w):[p.arms[1].w];
    }
  }
  function paths(id,alternate) {
    const key=id+':'+(alternate?1:0);
    if(!routes.has(key)) {
      const result=track(id,pose(id,0,alternate)).map(()=>new Path2D());
      for(let i=0;i<=40;i++) {
        const points=track(id,pose(id,i/40,alternate));
        points.forEach((v,j)=>result[j].lineTo(...v));
      }
      routes.set(key,result);
    }
    return routes.get(key);
  }

  function draw(canvas,id,t,alternate,trace=false) {
    const ctx=canvas.getContext('2d');
    const W=canvas.width,H=canvas.height;
    const model=pose(id,t,alternate);
    const {h,s,tilt,legs,arms,front,center,height,width,headTilt}=model;
    const scale=Math.min(H/height,W/width);
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,W,H);
    ctx.setTransform(scale,0,0,scale,W/2-center*scale,(H+scale*(height-14))/2);
    ctx.lineJoin='round'; ctx.lineCap='round';
    const ink='#182027', lime='#b9ee48', shade='#77a733';
    const skin='#ecac80', light='#ffd0a1', tan='#bd7653';
    const cloth='#414f64', dark='#242f40', shoe='#e4edf1';
    function local(p,angle,work,sx=1,sy=1) {
      ctx.save();ctx.translate(...p);ctx.rotate(angle*rad);ctx.scale(sx,sy);
      work();ctx.restore();
    }
    function path(d,color,edge,weight=.65) {
      if(!shapes.has(d)) shapes.set(d,new Path2D(d));
      const shape=shapes.get(d);
      if(color){ctx.fillStyle=color;ctx.fill(shape);}
      if(edge){ctx.strokeStyle=edge;ctx.lineWidth=weight;ctx.stroke(shape);}
    }
    function ellipse(x,y,rx,ry,c) {
      ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();
    }
    function box(x,y,w,b,c) {ctx.fillStyle=c;ctx.fillRect(x,y,w,b);}
    function line(a,b,c,weight=1) {
      ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);
      ctx.strokeStyle=c;ctx.lineWidth=weight;ctx.stroke();
    }
    function segment(a,b,len,fn) {
      local(a,bearing(a,b)-90,fn,1,distance(a,b)/len);
    }
    function drawShoe({a,angle},side) {
      local(a,angle,()=>{
        path('M-7 -4 Q-3 0 3 -5 L11 0 Q13 2 19 3 Q23 5 20 8 L-7 8Z',shoe,ink);
        path('M-7 -3L1 3L-5 5L-7 4Z M2 4L6 -2L9 0L6 4Z','#758497');
        path('M-8 5 Q6 7 21 5 L20 8 Q15 10 -7 9Z','#fff',ink,.55);
        path('M-7 6H2L0 8H-7Z',lime);
        path('M6 -1L4 1 M9 0L7 2 M12 1L10 3',null,'#627182',.8);
      },front?side*.65:1,1);
    }
    function drawLeg(l,side) {
      segment(l.k,l.a,44,()=>{
        path('M-7 -1Q-9 11 -7 17L-4 34L-4 44H4L5 27Q7 17 6 0Z',skin,ink);
        path('M-6 2Q-8 14 -5 19L-2 34L-1 16L3 7Z',tan);
        path('M-5 31L5 31L4 44H-4Z',shoe);
        box(-5,32,10,1.2,dark);
        box(-5,34,10,1,lime);
      });
      segment(l.h,l.k,45,()=>{
        path('M-11 0L-10 26Q-9 37 -7 46Q-4 52 4 51Q9 50 7 39Q13 23 11 2Z',skin,ink);
        path('M-11 24L-7 45L-4 48L-1 38L6 27Z',tan);
        path('M-14 -1Q-14 -14 0 -12Q13 -12 14 5L12 31Q0 34 -12 31Z',cloth,ink);
        path('M-13 3Q-7 11 8 15L-6 16L-1 30H-12Z',dark);
        path('M-8 2L-8 26L-6 30',null,'#72829a',1.2);
        path('M4 27L9 26L7 28H4Z',lime);
      });
      drawShoe(l,side);
    }
    function torso() {
      local(h,tilt,()=>{
        if (front) {
          path('M-21 -10H21L23 10L0 14L-23 10Z',dark);
          path('M-7 -60L-22 -56L-24 -44Q-16 -23 -18 -3L-20 1Q0 5 20 1L18 -6Q16 -24 24 -44L22 -56L7 -60Z',lime,ink);
          path('M-21 -49L-12 -32L-16 -33L-10 -15L-16 -10L4 -9L-17 -4Q-16 -25 -21 -49 M22 -46L15 -30L18 -31L16 -11Z',shade);
          path('M-14 -46Q0 -41 14 -46L9 -42L-10 -42Z','#aada42');
          path('M8 -50H15L11 -48H8Z',dark);
        } else {
          path('M-13 -4Q-16 10 -4 13L11 9L11 -7Z',dark);
          path('M-14 -1L-12 -12Q-10 -24 -15 -41Q-18 -55 -8 -59L5 -60Q16 -55 16 -41Q15 -32 12 -28L12 -8L14 -2Q1 2 -14 -1Z',lime,ink);
          path('M-14 -45Q-9 -32 11 -34L0 -29L6 -27L-9 -20L-2 -18L-12 -9L5 -10L-12 -3Q-9 -21 -14 -45',shade);
          path('M10 -49L14 -47L14 -45L10 -46Z',dark);
          path('M13 -40L10 -26L10 -17',null,'#d9ff83',1.5);
        }
      });
      local(s,headTilt,()=>{
        path('M-6 -15L6 -15L6 -3Q1 3 -6 -3Z',tan,ink);
        if(front) {
          path('M-10 -23Q0 -34 10 -23L9 -14L5 -8Q0 -4 -5 -8L-9 -14Z',skin,ink);
          path('M-10 -17L-11 -26L-7 -29L-9 -31L5 -31L11 -27L10 -17L7 -24L-6 -24Z',ink,'#71808a',.6);
          path('M-6 -19L-2 -18M2 -18L6 -19M-2 -11H2',null,ink,1);
          path('M0 -18L-1 -14H1',null,tan,.8);
        } else {
          path('M-6 -25Q3 -34 11 -25L12 -20L15 -16L12 -15L11 -9Q8 -7 0 -11L-6 -16Z',skin,ink);
          path('M-5 -14L-9 -22Q-11 -29 -5 -30L-7 -32Q-1 -31 5 -33Q14 -34 14 -26L7 -25L5 -19L1 -20L-1 -14Z',ink,'#677580',.7);
          path('M-7 -25L-5 -29L6 -31L2 -29Z','#405161');
          ellipse(1,-18,2,2.7,tan);
          path('M8 -20L11 -20M9 -13L12 -13',null,ink,.85);
          ellipse(10,-18,1,.8,ink);
        }
      });
    }
    function weight([x,y],grip) {
      local([x,y],grip==='goblet'?90:0,()=>{
        if(grip==='round') {
          ellipse(0,0,10,10,ink);ellipse(0,0,9,9,'#94a6b8');
          ellipse(0,0,7.6,7.6,dark);ellipse(0,0,4.7,4.7,cloth);
          ellipse(0,0,2.4,2.4,lime);
        } else {
          box(-13,-2,26,4,'#aab9c5');
          for(const d of [-1,1]) {
            local([10*d,0],0,()=>{
              path('M-4 -9H3L5 -7V7L3 9H-4Z',cloth,'#aab9c5',.8);
              box(-2,-8,2,16,ink);box(2,-7,1.2,14,lime);
            },d);
          }
          path('M-5 -3Q-4 -7 4 -5L5 2Q2 6 -4 4Z',skin,ink);
          path('M-2 -1V3M1 -1V3',null,tan,.8);
        }
      });
    }
    function drawArm({s,e,w,grip}) {
      segment(s,e,32,()=>{
        path('M-7 1Q-7 -8 2 -7Q9 -5 8 7Q9 16 6 22L5 32L-5 32Q-9 20 -7 1Z',skin,ink);
        path('M-6 3Q-7 14 -4 32L0 28L-3 19L2 13Q-5 14 -6 3Z',tan);
        path('M1 -7Q9 -6 8 7L-8 9Q-10 -8 1 -7',lime,ink,.45);
        path('M-7 0L-4 7L-8 8Z',shade);
        path('M6 10Q8 16 5 21',null,light,1.2);
      });
      segment(e,w,28,()=>{
        path('M-5 -1Q-8 5 -5 13L-3 25L-3 29L3 29L4 19Q8 6 5 -1Q0 -6 -5 -1',skin,ink);
        path('M-5 0L-3 24L0 23L-1 10Z',tan);
        path('M-4 21H4V24H-4Z',dark);
      });
      if(grip==='palm') {
        local(w,0,()=>path('M-3 -2Q1 -5 5 -2L14 1L14 4H-3Z',skin,ink));
      } else if(grip==='thigh'||grip==='hip') {
        local(w,grip==='thigh'?48:tilt+37,()=>{
          path('M-3 -3L2 -4L7 -4L12 -2Q15 0 12 2L5 4L-2 3Z',skin,ink);
          path('M1 -3L6 -6Q9 -6 8 -4L5 -2 M7 0L12 -1 M7 2L11 1',null,tan,.8);
        });
      } else if(grip==='free'||grip==='reach') {
        local(w,bearing(e,w)-90,()=>path('M-3 -1L-4 5L-2 13Q0 16 3 12L4 1L3 -1Z',skin,ink));
      } else if(grip!=='hold') {
        weight(w,grip);
      }
    }

    const span=W/scale*.46;
    line([center-span,1],[center+span,1],'#515d60',.8);
    ellipse(center,1,Math.min(span,72),3,'#03070a80');
    drawLeg(legs[0],-1);
    if(!front) {
      drawArm(arms[0]);
      ctx.save();
      ctx.globalCompositeOperation='source-atop';
      box(center-span,-height,span*2,height,'#14233559');
      ctx.restore();
    }
    drawLeg(legs[1],1);
    torso();
    if(front) drawArm(arms[0]);
    drawArm(arms[1]);
    if(trace) {
      const points=track(id,model);
      ctx.save();
      const unit=canvas.width/canvas.clientWidth/scale;
      ctx.setLineDash([2*unit,5*unit]);
      paths(id,alternate).forEach((route,index)=>{
        ctx.lineWidth=3.3*unit;ctx.strokeStyle='#101416bb';ctx.stroke(route);
        ctx.lineWidth=1.6*unit;ctx.strokeStyle='#e2f9fa';ctx.stroke(route);
        const [x,y]=points[index];
        ellipse(x,y,5*unit,5*unit,'#101416');
        ellipse(x,y,3.3*unit,3.3*unit,'#c0fa51');
      });
      ctx.restore();
    }
  }

  function create() {
    const $=id=>document.getElementById(id);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let ex,main,modal=false,elapsed=0,previous=0,frame=0,lastPaint=0;
    let paused=false,slow=false,phase=-1,side=false,trace=true;
    let durations=[2,1,1], beatStart=null;
    const total = () => durations[0]+durations[1]+durations[2];
    const visibleCanvas = () => modal?$('studyCanvas'):main;
    function paint() {
      const canvas=visibleCanvas();
      if(!canvas?.isConnected || !ex || !canvas.clientWidth) return;
      const ratio=Math.min(3,window.devicePixelRatio || 1);
      const width=Math.round(canvas.clientWidth*ratio),height=Math.round(canvas.clientHeight*ratio);
      if(width!==canvas.width || height!==canvas.height){canvas.width=width;canvas.height=height;}
      const [a,b,c]=durations;
      const part=elapsed<a?0:elapsed<a+b?1:2;
      const amount=part===0?ease(elapsed/a):part===1?1:1-ease((elapsed-a-b)/c);
      draw(canvas,ex.diagram,amount,side,modal&&trace);
      if(modal){
        $('seek').value=Math.round(1000*elapsed/total());
        if(phase!==part) {
          $('seek').setAttribute('aria-valuetext',['Старт','Фиксация','Возврат'][part]);
          phase=part;
          $('phaseHint').textContent=notes[ex.diagram][part];
          $('poses').querySelectorAll('button').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(part===i)));
        }
      }
    }
    function tick(now) {
      frame=0;
      if(!main || paused || document.hidden || !visibleCanvas().clientWidth)return;
      if(beatStart!==null && !modal) {
        const seconds=Math.max(0,now-beatStart)/1000;
        elapsed=seconds%total();
      } else {
        if(previous) elapsed+=Math.max(0,now-previous)/(modal&&slow?2000:1000);
        if(elapsed>=total()) elapsed%=total();
      }
      previous=now;
      if(now-lastPaint>=30){paint();lastPaint=now;}
      frame=requestAnimationFrame(tick);
    }
    function update() {
      cancelAnimationFrame(frame);
      previous=0;
      if(!main) return;
      const button=modal?$('studyPlay'):$('motion');
      button.textContent=paused?(modal?'Смотреть':'▶'):(modal?'Пауза':'Ⅱ');
      button.setAttribute('aria-label',paused?'Воспроизвести анимацию':'Пауза анимации');
      paint();
      if(!paused)frame=requestAnimationFrame(tick);
    }
    const observer=new ResizeObserver(update);
    let saved;
    function attach(canvas,exercise) {
      observer.disconnect();
      main=canvas; ex=exercise;
      elapsed=0; side=false; paused=reduced.matches;
      beatStart=null; modal=false;
      durations=ex?.tempo.split('-').map(Number) ?? [2,1,1];
      if(ex?.liftFirst)durations.reverse();
      if(main) {
        main.setAttribute('aria-label',ex.name);
        $('motion').onclick=()=>{paused=!paused;update();};
        observer.observe(main);
        observer.observe($('studyCanvas'));
      }
      update();
    }
    function study() {
      saved={elapsed,side,paused,durations};
      modal=true; phase=-1;
      if(!paused)elapsed=0;
      paused=true;
      $('studyCanvas').setAttribute('aria-label',ex.name);
      $('studySide').hidden=ex.diagram!=='woodchopper';
      update();
    }
    function leave() {
      if(!modal)return;
      modal=false;
      ({elapsed,side,paused,durations}=saved);
      update();
    }
    function sync(start,beats) {
      if(!main)return;
      beatStart=start;
      if(start!==null){
        durations=beats;
        elapsed=0;
        side=false;
      }
      update();
    }
    $('studyPlay').onclick=()=>{paused=!paused;update();};
    $('speed').onclick=()=>{
      slow=!slow;
      $('speed').textContent=slow?'Скорость ½×':'Замедлить';
      $('speed').setAttribute('aria-pressed',String(slow));
      update();
    };
    $('trace').onclick=()=>{
      trace=!trace;
      $('trace').setAttribute('aria-pressed',String(trace));
      paint();
    };
    $('studySide').onclick=()=>{
      side=!side;
      if(paused && elapsed===0)elapsed=durations[0];
      paint();
    };
    $('seek').oninput=e=>{
      elapsed=total()*Number(e.target.value)/1000;
      paused=true;update();
    };
    $('poses').querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{
      paused=true;
      elapsed=[0,durations[0]+durations[1]/2,total()-durations[2]/2][i];
      update();
    });
    document.addEventListener('visibilitychange',update);
    return {attach,study,leave,sync};
  }
  return {create};
})();
