import { useState, useEffect, useRef, useCallback } from "react";

/* ═══════════════════════════════════════════════════════════
   PALETTE & TOKENS
═══════════════════════════════════════════════════════════ */
const C = {
  milk:"#FBF7F4", oat:"#E5DED2", taupe:"#A39382",
  mocha:"#685D54", charcoal:"#232323", white:"#FFFFFF",
  danger:"#B85C4A", warn:"#C4954A", safe:"#5A8A6A",
  dangerBg:"#F9EFED", warnBg:"#FAF3EA", safeBg:"#EDF4EF",
  dangerLight:"#E8C4BC", warnLight:"#E8D4B0", safeLight:"#B8D4C0",
  sidebar:"#2A2420",
};
const F = {
  serif:"'Cormorant Garamond','Garamond',Georgia,serif",
  sans:"'Poppins','Open Sans',sans-serif",
};

/* ═══════════════════════════════════════════════════════════
   GLOBAL CSS
═══════════════════════════════════════════════════════════ */
const G = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500&family=Poppins:wght@300;400;500;600;700&display=swap');
    *{box-sizing:border-box;margin:0;padding:0;}
    body{font-family:${F.sans};background:${C.oat};}
    ::-webkit-scrollbar{width:4px;height:4px;}
    ::-webkit-scrollbar-track{background:${C.oat};}
    ::-webkit-scrollbar-thumb{background:${C.taupe};border-radius:2px;}
    input,textarea,select{font-family:${F.sans};}
    input::placeholder{color:${C.taupe};}
    @keyframes fadeUp{from{opacity:0;transform:translateY(16px);}to{opacity:1;transform:translateY(0);}}
    @keyframes fadeIn{from{opacity:0;}to{opacity:1;}}
    @keyframes pulse{0%,100%{opacity:1;transform:scale(1);}50%{opacity:.4;transform:scale(1.5);}}
    @keyframes spin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}
    @keyframes barIn{from{width:0;}}
    @keyframes meterIn{from{width:0;}}
    @keyframes countUp{from{opacity:0;}to{opacity:1;}}
    @keyframes scanLine{0%{top:0;}100%{top:100%;}}
    @keyframes ripple{0%{transform:scale(1);opacity:.6;}100%{transform:scale(2.2);opacity:0;}}
    @keyframes slideIn{from{opacity:0;transform:translateX(-10px);}to{opacity:1;transform:translateX(0);}}
    @keyframes nodeFloat{0%,100%{transform:translateY(0);}50%{transform:translateY(-4px);}}
    .fadeUp{animation:fadeUp .45s ease both;}
    .fadeIn{animation:fadeIn .35s ease both;}
    .card-hover{transition:all .2s ease;cursor:pointer;}
    .card-hover:hover{transform:translateY(-2px);box-shadow:0 8px 32px rgba(104,93,84,.13)!important;}
    .nav-item{transition:all .18s ease;}
    .nav-item:hover{background:rgba(255,255,255,.08)!important;}
    .btn-primary{transition:all .18s ease;}
    .btn-primary:hover{background:${C.mocha}!important;transform:translateY(-1px);}
    .tag-chip{transition:all .15s ease;}
    .tag-chip:hover{transform:scale(1.04);}
  `}</style>
);

/* ═══════════════════════════════════════════════════════════
   SMALL COMPONENTS
═══════════════════════════════════════════════════════════ */
const SL = ({children,style={}}) => (
  <p style={{fontFamily:F.sans,fontSize:9,fontWeight:700,letterSpacing:".18em",
    textTransform:"uppercase",color:C.taupe,marginBottom:12,...style}}>{children}</p>
);

const Card = ({children,style={},className=""}) => (
  <div className={className} style={{background:C.white,borderRadius:16,
    border:`1px solid ${C.oat}`,padding:20,
    boxShadow:"0 2px 12px rgba(35,35,35,.05)",...style}}>{children}</div>
);

const Chip = ({label,color,bg,style={}}) => (
  <span className="tag-chip" style={{background:bg,color,borderRadius:5,fontSize:10,
    padding:"4px 10px",fontWeight:600,letterSpacing:".08em",
    textTransform:"uppercase",fontFamily:F.sans,display:"inline-block",...style}}>{label}</span>
);

const RiskChip = ({score}) => {
  const r = score>=70?{l:"Safe",c:C.safe,b:C.safeBg}
           :score>=40?{l:"Moderate Risk",c:C.warn,b:C.warnBg}
                     :{l:"High Risk",c:C.danger,b:C.dangerBg};
  return <Chip label={r.l} color={r.c} bg={r.b}/>;
};

/* ═══════════════════════════════════════════════════════════
   TRUST METER  (replaces ring)
═══════════════════════════════════════════════════════════ */
function TrustMeter({score,size=220}){
  const [anim,setAnim]=useState(0);
  useEffect(()=>{
    let f=0;
    const id=setInterval(()=>{f+=1.5;if(f>=score){setAnim(score);clearInterval(id);}else setAnim(f);},12);
    return()=>clearInterval(id);
  },[score]);
  const color=anim>=70?C.safe:anim>=40?C.warn:C.danger;
  const lightColor=anim>=70?C.safeLight:anim>=40?C.warnLight:C.dangerLight;
  const label=anim>=70?"Safe":anim>=40?"Moderate Risk":"High Risk";
  const r=size/2-18, cx=size/2, cy=size/2;
  const startAngle=Math.PI*.75, endAngle=Math.PI*2.25;
  const totalAngle=endAngle-startAngle;
  const sweepAngle=(anim/100)*totalAngle;
  const polar=(angle,radius)=>[
    cx+radius*Math.cos(angle),
    cy+radius*Math.sin(angle)
  ];
  const arcPath=(r2,from,to)=>{
    const [sx,sy]=polar(from,r2);
    const [ex,ey]=polar(to,r2);
    const large=to-from>Math.PI?1:0;
    return`M ${sx} ${sy} A ${r2} ${r2} 0 ${large} 1 ${ex} ${ey}`;
  };
  const [nx,ny]=polar(startAngle+sweepAngle,r);
  return(
    <div style={{display:"flex",flexDirection:"column",alignItems:"center"}}>
      <svg width={size} height={size*.72} style={{overflow:"visible"}}>
        <defs>
          <linearGradient id="meterGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={C.danger}/>
            <stop offset="50%" stopColor={C.warn}/>
            <stop offset="100%" stopColor={C.safe}/>
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        {/* Track */}
        <path d={arcPath(r,startAngle,endAngle)} fill="none" stroke={C.oat} strokeWidth={14} strokeLinecap="round"/>
        {/* Active arc */}
        {anim>0&&<path d={arcPath(r,startAngle,startAngle+sweepAngle)} fill="none"
          stroke={color} strokeWidth={14} strokeLinecap="round" filter="url(#glow)"
          style={{transition:"all .05s"}}/>}
        {/* Needle dot */}
        {anim>0&&<>
          <circle cx={nx} cy={ny} r={10} fill={C.white} stroke={color} strokeWidth={3}/>
          <circle cx={nx} cy={ny} r={4} fill={color}/>
        </>}
        {/* Center label */}
        <text x={cx} y={cy*1.05} textAnchor="middle" fontFamily={F.sans}
          fontSize={size*.2} fontWeight={700} fill={color}>{Math.round(anim)}</text>
        <text x={cx} y={cy*1.05+size*.12} textAnchor="middle" fontFamily={F.sans}
          fontSize={size*.057} fontWeight={600} fill={C.taupe} letterSpacing=".1em"
          textTransform="uppercase">TRUST SCORE</text>
      </svg>
      <div style={{marginTop:4,display:"flex",alignItems:"center",gap:8}}>
        <div style={{width:8,height:8,borderRadius:"50%",background:color,animation:"pulse 2s infinite"}}/>
        <span style={{fontFamily:F.sans,fontSize:12,fontWeight:700,color,letterSpacing:".08em"}}>{label}</span>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   FRAUD PROBABILITY BAR
═══════════════════════════════════════════════════════════ */
function FraudProbability({prob,label}){
  const [w,setW]=useState(0);
  useEffect(()=>{setTimeout(()=>setW(prob),300);},[prob]);
  const color=prob>=70?C.danger:prob>=40?C.warn:C.safe;
  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
        <span style={{fontFamily:F.sans,fontSize:11,fontWeight:600,color:C.charcoal}}>Fraud Probability</span>
        <span style={{fontFamily:F.sans,fontSize:11,fontWeight:700,color}}>{prob}%</span>
      </div>
      <div style={{background:C.oat,borderRadius:8,height:12,overflow:"hidden",position:"relative"}}>
        <div style={{
          height:"100%",borderRadius:8,width:`${w}%`,
          background:`linear-gradient(90deg,${color}99,${color})`,
          transition:"width 1s cubic-bezier(.4,0,.2,1)",
          boxShadow:`0 0 12px ${color}66`,
        }}/>
      </div>
      <div style={{display:"flex",justifyContent:"space-between",marginTop:6}}>
        {["Likely Genuine","Suspicious Pattern","AI Generated"].map((l,i)=>(
          <span key={l} style={{fontFamily:F.sans,fontSize:9,color:C.taupe,
            fontWeight:label===l?700:400,color:label===l?color:C.taupe}}>{l}</span>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   FRAUD PATTERN TAGS
═══════════════════════════════════════════════════════════ */
function FraudTags({tags}){
  const tagColors=[
    {c:C.danger,b:C.dangerBg},{c:C.warn,b:C.warnBg},
    {c:C.mocha,b:"#F0EBE7"},{c:"#6B5B8A",b:"#F0EDF5"},
    {c:"#3D7A8A",b:"#EBF4F7"},
  ];
  return(
    <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
      {tags.map((t,i)=>(
        <Chip key={t} label={t} color={tagColors[i%tagColors.length].c}
          bg={tagColors[i%tagColors.length].b} style={{fontSize:10}}/>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   AI SCANNING SEQUENCE
═══════════════════════════════════════════════════════════ */
function AIScanSequence({steps,currentStep}){
  return(
    <div style={{padding:"32px 0"}}>
      <div style={{textAlign:"center",marginBottom:28}}>
        <div style={{fontSize:42,marginBottom:12,animation:"spin 1.4s linear infinite",display:"inline-block"}}>◎</div>
        <h3 style={{fontFamily:F.serif,fontSize:24,fontStyle:"italic",color:C.charcoal,fontWeight:400}}>
          AI Engine Running…
        </h3>
        <p style={{fontFamily:F.sans,fontSize:11,color:C.taupe,marginTop:4}}>Deep pattern analysis in progress</p>
      </div>
      <div style={{maxWidth:380,margin:"0 auto"}}>
        {steps.map((s,i)=>{
          const done=i<currentStep, active=i===currentStep;
          return(
            <div key={i} style={{
              display:"flex",alignItems:"center",gap:14,marginBottom:14,
              opacity:done||active?1:.35,
              animation:active?"slideIn .3s ease both":"none",
            }}>
              <div style={{
                width:28,height:28,borderRadius:"50%",flexShrink:0,
                background:done?C.safe:active?C.warn:C.oat,
                border:`2px solid ${done?C.safe:active?C.warn:C.oat}`,
                display:"flex",alignItems:"center",justifyContent:"center",
                fontSize:12,
              }}>{done?"✓":active?<span style={{animation:"spin 1s linear infinite",display:"inline-block"}}>◌</span>:""}</div>
              <div style={{flex:1}}>
                <p style={{fontFamily:F.sans,fontSize:12,fontWeight:done||active?600:400,
                  color:done?C.safe:active?C.charcoal:C.taupe}}>{s.label}</p>
                {active&&<p style={{fontFamily:F.sans,fontSize:10,color:C.taupe,marginTop:2}}>{s.sub}</p>}
              </div>
              {done&&<span style={{color:C.safe,fontSize:11,fontWeight:600}}>Done</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TIMELINE CHART
═══════════════════════════════════════════════════════════ */
function ReviewTimeline({data}){
  const max=Math.max(...data.map(d=>d.fake));
  const [show,setShow]=useState(false);
  useEffect(()=>{setTimeout(()=>setShow(true),200);},[]);
  return(
    <div>
      <div style={{display:"flex",alignItems:"flex-end",gap:6,height:80}}>
        {data.map((d,i)=>{
          const h=show?(d.fake/max)*72:0;
          const spike=d.fake>30;
          return(
            <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
              <div style={{position:"relative",width:"100%",display:"flex",justifyContent:"center"}}>
                {spike&&show&&<div style={{
                  position:"absolute",bottom:"100%",
                  width:4,height:4,borderRadius:"50%",
                  background:C.danger,animation:"pulse 1.5s infinite",
                  marginBottom:2,
                }}/>}
                <div style={{
                  width:"100%",maxWidth:28,
                  height:h,minHeight:show?3:0,
                  background:spike?`linear-gradient(180deg,${C.danger},${C.danger}88)`
                                  :`linear-gradient(180deg,${C.mocha}88,${C.mocha}44)`,
                  borderRadius:"4px 4px 2px 2px",
                  transition:`height .8s cubic-bezier(.4,0,.2,1) ${i*.04}s`,
                  boxShadow:spike?`0 0 8px ${C.danger}66`:"none",
                }}/>
              </div>
              <span style={{fontFamily:F.sans,fontSize:8,color:C.taupe}}>{d.label}</span>
            </div>
          );
        })}
      </div>
      <div style={{display:"flex",gap:16,marginTop:10}}>
        <div style={{display:"flex",alignItems:"center",gap:5}}>
          <div style={{width:8,height:8,borderRadius:2,background:C.danger}}/>
          <span style={{fontFamily:F.sans,fontSize:9,color:C.taupe}}>Fake Review Spike</span>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:5}}>
          <div style={{width:8,height:8,borderRadius:2,background:C.mocha+"88"}}/>
          <span style={{fontFamily:F.sans,fontSize:9,color:C.taupe}}>Normal Activity</span>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   REPUTATION SCORE CARD
═══════════════════════════════════════════════════════════ */
function ReputationCards({data}){
  return(
    <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12}}>
      {data.map((d,i)=>{
        const [v,setV]=useState(0);
        useEffect(()=>{
          let f=0;
          const id=setInterval(()=>{f+=2;if(f>=d.value){setV(d.value);clearInterval(id);}else setV(f);},20);
          return()=>clearInterval(id);
        },[d.value]);
        return(
          <Card key={d.label} style={{textAlign:"center",padding:16,
            borderTop:`3px solid ${d.color}`,
            animation:`fadeUp .4s ease ${i*.08}s both`}}>
            <div style={{fontSize:22,marginBottom:6}}>{d.icon}</div>
            <p style={{fontFamily:F.sans,fontSize:22,fontWeight:700,color:d.color,marginBottom:3}}>
              {v}{d.unit}
            </p>
            <p style={{fontFamily:F.sans,fontSize:10,fontWeight:600,color:C.charcoal,marginBottom:2}}>{d.label}</p>
            <p style={{fontFamily:F.sans,fontSize:9,color:C.taupe}}>{d.sub}</p>
          </Card>
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   NETWORK FRAUD MAP  (interactive canvas)
═══════════════════════════════════════════════════════════ */
function NetworkMap(){
  const canvasRef=useRef(null);
  const [tooltip,setTooltip]=useState(null);
  const nodesRef=useRef([
    {id:"hub1",x:300,y:240,r:26,color:C.danger,label:"Farm Hub A",type:"hub",
     info:"14 fake accounts · Created same day · Shared IP block"},
    {id:"hub2",x:520,y:180,r:22,color:C.warn,label:"Farm Hub B",type:"hub",
     info:"9 fake accounts · VPN detected · Burst posting"},
    {id:"prod",x:410,y:380,r:20,color:C.mocha,label:"Target Product",type:"product",
     info:"23 fake reviews · Trust score: 44 · Under investigation"},
    {id:"n1",x:160,y:140,r:11,color:C.danger,label:"Bot #1",type:"fake",info:"Posted 8 reviews in 2h"},
    {id:"n2",x:130,y:270,r:11,color:C.danger,label:"Bot #2",type:"fake",info:"Duplicate language detected"},
    {id:"n3",x:210,y:370,r:11,color:C.danger,label:"Bot #3",type:"fake",info:"New account · 3 days old"},
    {id:"n4",x:380,y:120,r:11,color:C.danger,label:"Bot #4",type:"fake",info:"AI-generated text 94%"},
    {id:"n5",x:600,y:100,r:11,color:C.warn,label:"Bot #5",type:"fake",info:"5 star only history"},
    {id:"n6",x:650,y:250,r:11,color:C.warn,label:"Bot #6",type:"fake",info:"Geographic anomaly"},
    {id:"n7",x:570,y:350,r:11,color:C.warn,label:"Bot #7",type:"fake",info:"Shared device fingerprint"},
  ]);
  const edges=[
    ["hub1","n1"],["hub1","n2"],["hub1","n3"],["hub1","n4"],
    ["hub2","n5"],["hub2","n6"],["hub2","n7"],
    ["n1","prod"],["n2","prod"],["n3","prod"],["n4","prod"],
    ["n5","prod"],["n6","prod"],["n7","prod"],
    ["hub1","hub2"],
  ];

  useEffect(()=>{
    const canvas=canvasRef.current; if(!canvas)return;
    const ctx=canvas.getContext("2d");
    let t=0,raf;
    const draw=()=>{
      ctx.clearRect(0,0,canvas.width,canvas.height);
      // Draw edges
      edges.forEach(([a,b])=>{
        const na=nodesRef.current.find(n=>n.id===a);
        const nb=nodesRef.current.find(n=>n.id===b);
        const alpha=.12+.05*Math.sin(t*.04);
        ctx.beginPath(); ctx.moveTo(na.x,na.y); ctx.lineTo(nb.x,nb.y);
        ctx.strokeStyle=`rgba(163,147,130,${alpha})`;
        ctx.lineWidth=1.5; ctx.stroke();
        // Animated particle on edge
        const prog=((t*2+edges.indexOf([a,b])*30)%120)/120;
        const px=na.x+(nb.x-na.x)*prog;
        const py=na.y+(nb.y-na.y)*prog;
        ctx.beginPath(); ctx.arc(px,py,2.5,0,Math.PI*2);
        ctx.fillStyle=`rgba(163,147,130,${.5-Math.abs(prog-.5)})`;
        ctx.fill();
      });
      // Draw nodes
      nodesRef.current.forEach(n=>{
        const pulse=Math.sin(t*.05+n.x*.02)*.1;
        // Outer glow
        const grad=ctx.createRadialGradient(n.x,n.y,n.r*.5,n.x,n.y,n.r*2.5);
        grad.addColorStop(0,n.color+"30");
        grad.addColorStop(1,n.color+"00");
        ctx.beginPath(); ctx.arc(n.x,n.y,n.r*(2+pulse),0,Math.PI*2);
        ctx.fillStyle=grad; ctx.fill();
        // Main node
        ctx.beginPath(); ctx.arc(n.x,n.y,n.r*(1+pulse*.3),0,Math.PI*2);
        ctx.fillStyle=n.color+(n.type==="hub"?"FF":"CC"); ctx.fill();
        ctx.strokeStyle="rgba(255,255,255,.3)"; ctx.lineWidth=2; ctx.stroke();
        // Label
        ctx.fillStyle=C.charcoal;
        ctx.font=`${n.type==="hub"?600:500} ${n.type==="hub"?11:9}px Poppins,sans-serif`;
        ctx.textAlign="center";
        ctx.fillText(n.label,n.x,n.y+n.r+13);
      });
      t++; raf=requestAnimationFrame(draw);
    };
    raf=requestAnimationFrame(draw);
    return()=>cancelAnimationFrame(raf);
  },[]);

  const handleMouseMove=useCallback((e)=>{
    const rect=canvasRef.current.getBoundingClientRect();
    const mx=e.clientX-rect.left, my=e.clientY-rect.top;
    const scale=canvasRef.current.width/rect.width;
    const hit=nodesRef.current.find(n=>{
      const dx=(mx*scale)-n.x, dy=(my*scale)-n.y;
      return Math.sqrt(dx*dx+dy*dy)<n.r*1.5;
    });
    setTooltip(hit?{...hit,px:e.clientX-rect.left,py:e.clientY-rect.top}:null);
  },[]);

  return(
    <div style={{position:"relative"}}>
      <canvas ref={canvasRef} width={800} height={480}
        style={{width:"100%",borderRadius:12,background:C.milk,cursor:"crosshair"}}
        onMouseMove={handleMouseMove} onMouseLeave={()=>setTooltip(null)}/>
      {tooltip&&(
        <div style={{
          position:"absolute",left:tooltip.px+12,top:tooltip.py-10,
          background:C.charcoal,color:C.milk,borderRadius:8,padding:"8px 12px",
          fontSize:11,fontFamily:F.sans,pointerEvents:"none",
          boxShadow:"0 4px 20px rgba(0,0,0,.3)",zIndex:10,maxWidth:200,
        }}>
          <p style={{fontWeight:700,marginBottom:4}}>{tooltip.label}</p>
          <p style={{color:C.oat,lineHeight:1.5}}>{tooltip.info}</p>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   AI REASONING PANEL
═══════════════════════════════════════════════════════════ */
function AIReasoningPanel({review}){
  const reasoningMap={
    1:{
      summary:"This review exhibits a high-confidence fake signal pattern consistent with coordinated review farm activity. The language model detects multiple synthetic writing signatures including repetitive superlatives, urgency manipulation language, and complete absence of product-specific detail. Cross-referencing with reviewer history confirms a 3-day-old account with no prior purchase history on the platform.",
      signals:[
        "All-caps emotional trigger language detected in 4 separate instances",
        "Urgency phrases ('Buy now', 'before stock runs out') match known manipulation templates",
        "NLP entropy score: 0.21 — extremely low, indicating template-generated content",
        "Reviewer account age: 3 days · 0 verified purchases · 5 reviews all rated 5★",
        "IP address flags: matches known review farm cluster in database",
      ],
    },
    2:{
      summary:"This review demonstrates the hallmarks of authentic consumer feedback. The language contains balanced sentiment, specific product observations (cable quality, battery duration), and acknowledges minor negative experiences. The reviewer's account history shows diverse purchase patterns and mixed ratings over 4 years, consistent with genuine consumer behavior.",
      signals:[
        "Balanced sentiment: contains both positive and negative observations",
        "Product-specific detail: mentions cable quality and 2-day battery duration",
        "Reviewer account age: 4 years · 23 verified purchases · Mixed rating history",
        "NLP entropy score: 0.78 — high diversity, consistent with natural writing",
        "No matching patterns in known fraud signature database",
      ],
    },
    3:{
      summary:"Strong indicators of coordinated fake review activity detected. The review uses repetitive superlative language ('perfect' appears 5 times) with zero product-specific claims. Semantic similarity analysis shows 91% match with 47 other reviews posted across the same 4-day window, suggesting a centrally coordinated review campaign using a shared template.",
      signals:[
        "Keyword repetition: 'perfect' used 5× in 28-word review — statistical anomaly",
        "Semantic clone: 91% similarity score against 47 other reviews in burst cluster",
        "Zero product specificity: no model numbers, features, or use-case mentioned",
        "Timeline anomaly: posted during identified 4-day coordinated burst event",
        "Reviewer network: connected to hub cluster sharing device fingerprints",
      ],
    },
  };
  const r=reasoningMap[review.id]||reasoningMap[1];
  return(
    <Card style={{borderLeft:`4px solid ${C.mocha}`,borderRadius:"0 12px 12px 0"}}>
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
        <div style={{width:32,height:32,borderRadius:8,background:C.oat,
          display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>🧠</div>
        <div>
          <p style={{fontFamily:F.sans,fontSize:12,fontWeight:700,color:C.charcoal}}>AI Reasoning Report</p>
          <p style={{fontFamily:F.sans,fontSize:10,color:C.taupe}}>Explainable AI — confidence analysis</p>
        </div>
        <Chip label="XAI" color={C.mocha} bg={C.oat} style={{marginLeft:"auto"}}/>
      </div>
      <p style={{fontFamily:F.serif,fontSize:14,fontStyle:"italic",color:C.mocha,
        lineHeight:1.75,marginBottom:16,borderLeft:`2px solid ${C.oat}`,paddingLeft:14}}>
        {r.summary}
      </p>
      <SL>Detected Signal Breakdown</SL>
      {r.signals.map((s,i)=>(
        <div key={i} style={{display:"flex",gap:10,marginBottom:9,alignItems:"flex-start"}}>
          <div style={{width:5,height:5,borderRadius:"50%",background:C.danger,
            flexShrink:0,marginTop:5}}/>
          <p style={{fontFamily:F.sans,fontSize:11,color:C.mocha,lineHeight:1.6}}>{s}</p>
        </div>
      ))}
    </Card>
  );
}

/* ═══════════════════════════════════════════════════════════
   DATA
═══════════════════════════════════════════════════════════ */
const REVIEWS=[
  {id:1,author:"john_buyer99",date:"2 hours ago",rating:"★★★★★",
   text:"AMAZING product!! Best I've ever used. Buy now before stock runs out!! Will change your life forever!!",
   score:12,verdict:"FAKE",prob:94,
   signals:{sentiment:94,timing:88,language:91,account:85},
   flags:["All-caps language","Urgency manipulation","No specific details","New account (3 days)"],
   tags:["AI-Generated Language","Bot Network Signal","Sentiment Manipulation","Review Burst Activity","Repeated Phrases"],
   timeline:[{l:"W1",fake:4},{l:"W2",fake:8},{l:"W3",fake:6},{l:"W4",fake:52},{l:"W5",fake:48},{l:"W6",fake:12},{l:"W7",fake:5}],
  },
  {id:2,author:"sarah_m_2019",date:"3 days ago",rating:"★★★★☆",
   text:"Decent product but the charging cable feels a bit flimsy. Battery life is solid though — lasted 2 days on light use. Arrived with minor packaging damage.",
   score:82,verdict:"LIKELY GENUINE",prob:14,
   signals:{sentiment:28,timing:18,language:15,account:22},
   flags:["Minor: somewhat generic username"],
   tags:["Verified Purchase","Natural Language","Mixed Sentiment","Specific Detail"],
   timeline:[{l:"W1",fake:3},{l:"W2",fake:5},{l:"W3",fake:4},{l:"W4",fake:6},{l:"W5",fake:3},{l:"W6",fake:5},{l:"W7",fake:4}],
  },
  {id:3,author:"reviewer_x44",date:"1 day ago",rating:"★★★★★",
   text:"Perfect in every way! 5 stars! This company is the best! Perfect quality! Perfect delivery! Simply perfect!",
   score:16,verdict:"FAKE",prob:91,
   signals:{sentiment:97,timing:92,language:89,account:78},
   flags:["Repetitive superlatives","Zero critical feedback","Matches 47 other reviews","Coordinated burst"],
   tags:["AI-Generated Language","Review Burst Activity","Semantic Clone","Repeated Phrases","Coordinated Campaign"],
   timeline:[{l:"W1",fake:2},{l:"W2",fake:4},{l:"W3",fake:38},{l:"W4",fake:44},{l:"W5",fake:41},{l:"W6",fake:8},{l:"W7",fake:3}],
  },
];

const SCAN_STEPS=[
  {label:"Fetching review corpus",sub:"Collecting all reviews from source…"},
  {label:"Analyzing language patterns",sub:"Running NLP entropy and semantic models…"},
  {label:"Detecting bot clusters",sub:"Cross-referencing reviewer networks…"},
  {label:"Mapping reviewer networks",sub:"Building graph of coordinated accounts…"},
  {label:"Calculating fraud probability",sub:"Aggregating signal scores…"},
  {label:"Generating trust score",sub:"Finalizing analysis report…"},
];

/* ═══════════════════════════════════════════════════════════
   SCREENS
═══════════════════════════════════════════════════════════ */

/* ── HOME ─────────────────────────────────────────────── */
function HomeScreen({navigate}){
  const [url,setUrl]=useState("");
  return(
    <div style={{padding:"36px 40px",overflowY:"auto",flex:1}}>
      {/* Hero */}
      <div className="fadeUp" style={{marginBottom:40}}>
        <p style={{fontFamily:F.sans,fontSize:10,fontWeight:700,letterSpacing:".22em",
          color:C.taupe,marginBottom:10,textTransform:"uppercase"}}>AI Fraud Intelligence Platform</p>
        <h1 style={{fontFamily:F.serif,fontSize:52,fontWeight:400,fontStyle:"italic",
          color:C.charcoal,lineHeight:1.1,marginBottom:6}}>
          Deep Review Analyzer
        </h1>
        <p style={{fontFamily:F.sans,fontSize:14,color:C.taupe,maxWidth:560,lineHeight:1.7}}>
          Multi-signal AI engine detecting fake reviews, bot networks, and coordinated fraud 
          across any product or platform — with full explainable AI transparency.
        </p>
      </div>

      {/* Quick Scan */}
      <Card className="fadeUp" style={{background:C.charcoal,borderColor:C.charcoal,marginBottom:32,maxWidth:720}}>
        <p style={{fontFamily:F.sans,fontSize:9,fontWeight:700,letterSpacing:".2em",color:C.taupe,marginBottom:14}}>INSTANT TRUST SCAN</p>
        <div style={{display:"flex",gap:12}}>
          <input value={url} onChange={e=>setUrl(e.target.value)}
            placeholder="Paste any product URL or review page…"
            style={{flex:1,background:"rgba(255,255,255,.09)",border:"1px solid rgba(255,255,255,.14)",
              borderRadius:10,padding:"13px 16px",color:C.milk,fontSize:13,outline:"none"}}/>
          <button onClick={()=>navigate("website")} className="btn-primary" style={{
            background:C.taupe,color:C.milk,border:"none",borderRadius:10,
            padding:"13px 28px",fontFamily:F.sans,fontWeight:700,fontSize:12,
            letterSpacing:".1em",cursor:"pointer"}}>RUN ANALYSIS</button>
        </div>
      </Card>

      {/* Stats Row */}
      <div className="fadeUp" style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:40}}>
        {[
          {val:"2.4M",label:"Reviews Scanned",icon:"📊",color:C.mocha},
          {val:"89%", label:"Detection Accuracy",icon:"🎯",color:C.safe},
          {val:"12K", label:"Fraud Rings Mapped",icon:"🕸️",color:C.danger},
          {val:"4.2s",label:"Avg Analysis Time",icon:"⚡",color:C.warn},
        ].map(s=>(
          <Card key={s.label} className="card-hover" style={{padding:"20px"}}>
            <div style={{fontSize:22,marginBottom:10}}>{s.icon}</div>
            <p style={{fontFamily:F.serif,fontSize:32,fontWeight:500,color:s.color,marginBottom:4}}>{s.val}</p>
            <p style={{fontFamily:F.sans,fontSize:11,color:C.taupe}}>{s.label}</p>
          </Card>
        ))}
      </div>

      {/* Tool Cards */}
      <SL style={{marginBottom:16}}>Analysis Tools</SL>
      <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:16,maxWidth:860}}>
        {[
          {icon:"📝",title:"Review Analysis",sub:"Paste reviews to detect fake patterns, bot signals, and AI-generated text with full explainability.",
           screen:"reviews",color:C.mocha,bg:"#F0EBE7"},
          {icon:"🌐",title:"Website Trust Score",sub:"Analyze any product page — fake %, star breakdown, reviewer network map, fraud signals.",
           screen:"website",color:C.safe,bg:C.safeBg},
          {icon:"📊",title:"Business Dashboard",sub:"Monitor your brand's reputation, live fraud alerts, product-level analytics, and KPIs.",
           screen:"dashboard",color:C.warn,bg:C.warnBg},
          {icon:"🕸️",title:"Network Fraud Map",sub:"Visual investigation of coordinated review rings — interactive node graph with AI tooltips.",
           screen:"network",color:C.danger,bg:C.dangerBg},
        ].map(item=>(
          <Card key={item.screen} className="card-hover" style={{cursor:"pointer",padding:22}}
            onClick={()=>navigate(item.screen)}>
            <div style={{display:"flex",gap:16,alignItems:"flex-start"}}>
              <div style={{width:52,height:52,borderRadius:14,background:item.bg,
                display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,flexShrink:0}}>
                {item.icon}
              </div>
              <div style={{flex:1}}>
                <p style={{fontFamily:F.sans,fontSize:14,fontWeight:600,color:C.charcoal,marginBottom:6}}>{item.title}</p>
                <p style={{fontFamily:F.sans,fontSize:12,color:C.taupe,lineHeight:1.6}}>{item.sub}</p>
                <p style={{fontFamily:F.sans,fontSize:11,color:item.color,marginTop:10,fontWeight:600}}>Open tool →</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ── REVIEW ANALYSIS ──────────────────────────────────── */
function ReviewsScreen({navigate}){
  const [selected,setSelected]=useState(null);
  const [scanning,setScanning]=useState(false);
  const [scanStep,setScanStep]=useState(0);

  const scan=(r)=>{
    setScanning(true); setScanStep(0);
    let s=0;
    const id=setInterval(()=>{
      s++; setScanStep(s);
      if(s>=SCAN_STEPS.length-1){clearInterval(id);
        setTimeout(()=>{setScanning(false);setSelected(r);},600);}
    },700);
  };

  const vc=v=>v==="FAKE"?C.danger:C.safe;
  const vb=v=>v==="FAKE"?C.dangerBg:C.safeBg;

  if(selected){
    const repData=[
      {label:"Trust Score",value:selected.score,unit:"",icon:"🛡",color:selected.score>=70?C.safe:selected.score>=40?C.warn:C.danger,sub:"Overall authenticity"},
      {label:"Fake Review Rate",value:100-selected.score,unit:"%",icon:"🎭",color:C.danger,sub:"Estimated fraud level"},
      {label:"Verified Purchase",value:selected.score>=70?78:23,unit:"%",icon:"✅",color:C.safe,sub:"Purchase confirmed"},
      {label:"Reviewer Auth",value:selected.score>=70?85:18,unit:"%",icon:"👤",color:C.warn,sub:"Account legitimacy"},
    ];
    return(
      <div style={{padding:"36px 40px",overflowY:"auto",flex:1}}>
        <button onClick={()=>setSelected(null)} style={{background:"none",border:"none",
          cursor:"pointer",fontFamily:F.sans,fontSize:12,color:C.taupe,
          display:"flex",alignItems:"center",gap:5,padding:0,marginBottom:24}}>← Back to Reviews</button>

        {/* Title Row */}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:28}}>
          <div>
            <h2 style={{fontFamily:F.serif,fontSize:36,fontWeight:400,fontStyle:"italic",color:C.charcoal,marginBottom:4}}>
              Analysis Report
            </h2>
            <p style={{fontFamily:F.sans,fontSize:12,color:C.taupe}}>by {selected.author} · {selected.date} · Rated {selected.rating}</p>
          </div>
          <div style={{display:"flex",gap:10}}>
            <Chip label={selected.verdict} color={vc(selected.verdict)} bg={vb(selected.verdict)}
              style={{fontSize:12,padding:"6px 16px"}}/>
          </div>
        </div>

        {/* Reputation Scores */}
        <div style={{marginBottom:28}}>
          <SL>Reputation Intelligence</SL>
          <ReputationCards data={repData}/>
        </div>

        {/* Main Grid */}
        <div style={{display:"grid",gridTemplateColumns:"340px 1fr",gap:20,marginBottom:20}}>
          {/* Trust Meter */}
          <Card style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:28}}>
            <SL style={{alignSelf:"flex-start"}}>Trust Score</SL>
            <TrustMeter score={selected.score} size={240}/>
          </Card>

          {/* Right col */}
          <div style={{display:"flex",flexDirection:"column",gap:16}}>
            {/* Review */}
            <Card style={{borderLeft:`4px solid ${C.oat}`,borderRadius:"0 12px 12px 0"}}>
              <SL>Review Content</SL>
              <p style={{fontFamily:F.serif,fontSize:16,fontStyle:"italic",
                color:C.mocha,lineHeight:1.75}}>"{selected.text}"</p>
            </Card>
            {/* Fraud Probability */}
            <Card>
              <SL>Fraud Probability Assessment</SL>
              <FraudProbability prob={selected.prob}
                label={selected.prob>=70?"AI Generated":selected.prob>=40?"Suspicious Pattern":"Likely Genuine"}/>
            </Card>
          </div>
        </div>

        {/* Signal Bars + Tags */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:20}}>
          <Card>
            <SL>Signal Analysis</SL>
            {[
              {label:"Sentiment Extremity",val:selected.signals.sentiment,color:C.danger,icon:"🎭"},
              {label:"Timing Anomaly",val:selected.signals.timing,color:C.warn,icon:"⏱"},
              {label:"Language Patterns",val:selected.signals.language,color:C.warn,icon:"✍️"},
              {label:"Account Risk",val:selected.signals.account,color:C.danger,icon:"👤"},
            ].map(s=>(
              <div key={s.label} style={{marginBottom:14}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                  <span style={{fontFamily:F.sans,fontSize:11,color:C.mocha}}>{s.icon} {s.label}</span>
                  <span style={{fontFamily:F.sans,fontSize:11,fontWeight:700,color:s.color}}>{s.val}%</span>
                </div>
                <div style={{background:C.oat,borderRadius:4,height:6,overflow:"hidden"}}>
                  <div style={{height:"100%",borderRadius:4,width:`${s.val}%`,background:s.color,
                    animation:"barIn .9s ease both",transition:"width .9s ease"}}/>
                </div>
              </div>
            ))}
          </Card>
          <Card>
            <SL>Review Activity Timeline</SL>
            <ReviewTimeline data={selected.timeline}/>
            <div style={{marginTop:20}}>
              <SL>Fraud Pattern Tags</SL>
              <FraudTags tags={selected.tags}/>
            </div>
          </Card>
        </div>

        {/* AI Reasoning */}
        <AIReasoningPanel review={selected}/>
      </div>
    );
  }

  return(
    <div style={{padding:"36px 40px",overflowY:"auto",flex:1}}>
      {scanning?(
        <Card style={{maxWidth:480,margin:"60px auto"}}>
          <AIScanSequence steps={SCAN_STEPS} currentStep={scanStep}/>
        </Card>
      ):(
        <>
          <button onClick={()=>navigate("home")} style={{background:"none",border:"none",
            cursor:"pointer",fontFamily:F.sans,fontSize:12,color:C.taupe,
            display:"flex",alignItems:"center",gap:5,padding:0,marginBottom:24}}>← Back</button>
          <h2 style={{fontFamily:F.serif,fontSize:40,fontWeight:400,fontStyle:"italic",
            color:C.charcoal,marginBottom:6}}>Review Analysis</h2>
          <p style={{fontFamily:F.sans,fontSize:13,color:C.taupe,marginBottom:32}}>
            Select a review below to run a full AI fraud analysis
          </p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:20}}>
            {REVIEWS.map((r,i)=>(
              <Card key={r.id} className="card-hover" style={{cursor:"pointer",
                animation:`fadeUp .4s ease ${i*.1}s both`}} onClick={()=>scan(r)}>
                <div style={{display:"flex",justifyContent:"space-between",
                  alignItems:"flex-start",marginBottom:12}}>
                  <div>
                    <p style={{fontFamily:F.sans,fontSize:13,fontWeight:600,color:C.charcoal}}>{r.author}</p>
                    <p style={{fontFamily:F.sans,fontSize:10,color:C.taupe,marginTop:2}}>{r.date}</p>
                  </div>
                  <Chip label={r.verdict} color={vc(r.verdict)} bg={vb(r.verdict)}/>
                </div>
                <p style={{fontFamily:F.serif,fontSize:14,fontStyle:"italic",
                  color:C.mocha,lineHeight:1.6,marginBottom:14}}>
                  "{r.text.length>100?r.text.slice(0,100)+"…":r.text}"
                </p>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div style={{display:"flex",alignItems:"center",gap:6}}>
                    <div style={{fontFamily:F.sans,fontSize:22,fontWeight:700,
                      color:r.score>=70?C.safe:r.score>=40?C.warn:C.danger}}>{r.score}</div>
                    <span style={{fontFamily:F.sans,fontSize:9,color:C.taupe}}>score</span>
                  </div>
                  <span style={{fontFamily:F.sans,fontSize:11,color:C.taupe}}>Click to analyze →</span>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ── WEBSITE TRUST SCORE ──────────────────────────────── */
const SITE_RESULT={
  name:"Wireless Earbuds Pro X200",site:"amazon.com",
  score:44,total:2847,fakePercent:38,realPercent:62,
  stars:[{l:"5★",fake:52,count:1480},{l:"4★",fake:12,count:640},{l:"1★",fake:8,count:320}],
  signals:[
    {icon:"⚡",text:"1,200 reviews posted in a single 48-hour burst",risk:"high"},
    {icon:"🤖",text:"34% match known AI-generated text fingerprints",risk:"high"},
    {icon:"👥",text:"89 reviewer accounts share overlapping IP clusters",risk:"high"},
    {icon:"🌍",text:"Unusual geographic review concentration detected",risk:"med"},
    {icon:"✅",text:"Verified purchase rate: 61% — within normal range",risk:"low"},
  ],
  tags:["AI-Generated Content","Review Burst Activity","Bot Network Signal","Geographic Anomaly","IP Cluster Match"],
  timeline:[{l:"W1",fake:8},{l:"W2",fake:12},{l:"W3",fake:10},{l:"W4",fake:64},{l:"W5",fake:58},{l:"W6",fake:22},{l:"W7",fake:14}],
};

function WebsiteScreen({navigate}){
  const [url,setUrl]=useState("");
  const [result,setResult]=useState(null);
  const [scanning,setScanning]=useState(false);
  const [step,setStep]=useState(0);

  const scan=()=>{
    setScanning(true);setStep(0);
    let s=0;
    const id=setInterval(()=>{s++;setStep(s);
      if(s>=SCAN_STEPS.length-1){clearInterval(id);
        setTimeout(()=>{setScanning(false);setResult(SITE_RESULT);},500);}
    },700);
  };

  const rc=r=>r==="high"?C.danger:r==="med"?C.warn:C.safe;
  const rb=r=>r==="high"?C.dangerBg:r==="med"?C.warnBg:C.safeBg;
  const repData=[
    {label:"Trust Score",value:44,unit:"",icon:"🛡",color:C.warn,sub:"Overall authenticity"},
    {label:"Fake Review Rate",value:38,unit:"%",icon:"🎭",color:C.danger,sub:"Estimated fraud level"},
    {label:"Verified Purchase",value:61,unit:"%",icon:"✅",color:C.safe,sub:"Purchase confirmed"},
    {label:"Reviewer Auth",value:52,unit:"%",icon:"👤",color:C.warn,sub:"Account legitimacy"},
  ];

  return(
    <div style={{padding:"36px 40px",overflowY:"auto",flex:1}}>
      <button onClick={()=>navigate("home")} style={{background:"none",border:"none",
        cursor:"pointer",fontFamily:F.sans,fontSize:12,color:C.taupe,
        display:"flex",alignItems:"center",gap:5,padding:0,marginBottom:24}}>← Back</button>
      <h2 style={{fontFamily:F.serif,fontSize:40,fontWeight:400,fontStyle:"italic",
        color:C.charcoal,marginBottom:6}}>Website Trust Score</h2>
      <p style={{fontFamily:F.sans,fontSize:13,color:C.taupe,marginBottom:30}}>
        Analyze any product or review page for coordinated fraud
      </p>

      {!result&&!scanning&&(
        <Card style={{maxWidth:600,marginBottom:32}} className="fadeUp">
          <SL>Enter Product URL</SL>
          <div style={{display:"flex",gap:12}}>
            <input value={url} onChange={e=>setUrl(e.target.value)}
              placeholder="e.g. amazon.com/dp/B08XYZ or any review page…"
              style={{flex:1,background:C.milk,border:`1px solid ${C.oat}`,
                borderRadius:10,padding:"12px 16px",fontSize:13,outline:"none"}}/>
            <button onClick={scan} className="btn-primary" style={{
              background:C.charcoal,color:C.milk,border:"none",borderRadius:10,
              padding:"12px 24px",fontFamily:F.sans,fontWeight:700,fontSize:12,
              letterSpacing:".1em",cursor:"pointer"}}>ANALYZE</button>
          </div>
          <p style={{fontFamily:F.sans,fontSize:10,color:C.taupe,marginTop:10}}>
            Demo: click Analyze with any URL to see a live example result
          </p>
        </Card>
      )}

      {scanning&&(
        <Card style={{maxWidth:480}}>
          <AIScanSequence steps={SCAN_STEPS} currentStep={step}/>
        </Card>
      )}

      {result&&(
        <div className="fadeIn">
          <div style={{marginBottom:28}}>
            <SL>Reputation Intelligence — {result.name}</SL>
            <ReputationCards data={repData}/>
          </div>

          <div style={{display:"grid",gridTemplateColumns:"320px 1fr",gap:20,marginBottom:20}}>
            <Card style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
              <SL style={{alignSelf:"flex-start"}}>Overall Trust Score</SL>
              <TrustMeter score={result.score} size={220}/>
              <div style={{width:"100%",marginTop:16}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:5,fontSize:11,fontFamily:F.sans}}>
                  <span style={{color:C.taupe}}>{result.total.toLocaleString()} reviews</span>
                  <span style={{color:C.danger,fontWeight:600}}>{result.fakePercent}% suspicious</span>
                </div>
                <div style={{display:"flex",borderRadius:4,overflow:"hidden",height:8}}>
                  <div style={{width:`${result.fakePercent}%`,background:C.danger}}/>
                  <div style={{flex:1,background:C.safe}}/>
                </div>
              </div>
            </Card>

            <div style={{display:"flex",flexDirection:"column",gap:16}}>
              <Card>
                <SL>Fake Review Breakdown by Rating</SL>
                {result.stars.map((b,i)=>(
                  <div key={i} style={{marginBottom:14}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                      <span style={{fontFamily:F.sans,fontSize:12,color:C.mocha,fontWeight:500}}>{b.l} Reviews</span>
                      <span style={{fontFamily:F.sans,fontSize:11,fontWeight:700,
                        color:b.fake>30?C.danger:C.warn}}>{b.fake}% fake ({b.count.toLocaleString()})</span>
                    </div>
                    <div style={{background:C.oat,borderRadius:4,height:6}}>
                      <div style={{height:"100%",borderRadius:4,width:`${b.fake}%`,
                        background:b.fake>30?C.danger:C.warn,animation:"barIn .9s ease"}}/>
                    </div>
                  </div>
                ))}
              </Card>
              <Card>
                <SL>Review Activity Timeline</SL>
                <ReviewTimeline data={result.timeline}/>
              </Card>
            </div>
          </div>

          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:20}}>
            <Card>
              <SL>Fraud Signals Detected</SL>
              {result.signals.map((s,i)=>(
                <div key={i} style={{display:"flex",gap:12,marginBottom:12,alignItems:"flex-start"}}>
                  <div style={{width:32,height:32,borderRadius:8,background:rb(s.risk),
                    display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,flexShrink:0}}>
                    {s.icon}
                  </div>
                  <p style={{fontFamily:F.sans,fontSize:11,color:C.mocha,lineHeight:1.6}}>{s.text}</p>
                </div>
              ))}
            </Card>
            <Card>
              <SL>Fraud Pattern Tags</SL>
              <FraudTags tags={result.tags}/>
              <div style={{marginTop:20}}>
                <SL>Fraud Probability</SL>
                <FraudProbability prob={72} label="Suspicious Pattern"/>
              </div>
            </Card>
          </div>

          <button onClick={()=>setResult(null)} style={{
            padding:"11px 24px",borderRadius:10,border:`1px solid ${C.oat}`,
            background:"transparent",fontFamily:F.sans,fontSize:11,color:C.taupe,cursor:"pointer"}}>
            ← Analyze Another URL
          </button>
        </div>
      )}
    </div>
  );
}

/* ── DASHBOARD ────────────────────────────────────────── */
function DashboardScreen({navigate}){
  const alerts=[
    {type:"CRITICAL",text:"47 fake reviews detected on 'Budget Laptop X1' in last 2 hours",time:"2m ago",risk:"high"},
    {type:"WARNING",text:"Competitor campaign detected — 23 reviews flagged across 3 products",time:"1h ago",risk:"med"},
    {type:"INFO",text:"Overall trust score improved by +12 points this week",time:"3h ago",risk:"low"},
    {type:"WARNING",text:"Unusual review spike: +340% activity on SmartWatch V2",time:"5h ago",risk:"med"},
  ];
  const products=[
    {name:"Laptop Pro X1",score:72,reviews:1240,fakeRate:14,trend:"↑"},
    {name:"Budget Earbuds Z3",score:31,reviews:890,fakeRate:52,trend:"↓"},
    {name:"SmartWatch V2",score:85,reviews:530,fakeRate:8,trend:"↑"},
    {name:"USB-C Hub Plus",score:68,reviews:320,fakeRate:19,trend:"→"},
  ];
  const sc=s=>s>=70?C.safe:s>=40?C.warn:C.danger;
  const rc=r=>r==="high"?C.danger:r==="med"?C.warn:C.safe;
  const rb=r=>r==="high"?C.dangerBg:r==="med"?C.warnBg:C.safeBg;
  const kpis=[
    {val:"73",label:"Overall Trust Score",sub:"↑ +8 this month",color:C.safe,icon:"🛡"},
    {val:"234",label:"Fake Reviews Removed",sub:"via platform reports",color:C.danger,icon:"🗑"},
    {val:"19%",label:"Fake Review Rate",sub:"↓ down from 28%",color:C.warn,icon:"📉"},
    {val:"3.8K",label:"Genuine Reviews",sub:"verified authentic",color:C.mocha,icon:"✅"},
  ];

  return(
    <div style={{padding:"36px 40px",overflowY:"auto",flex:1}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:32}}>
        <div>
          <h2 style={{fontFamily:F.serif,fontSize:40,fontWeight:400,fontStyle:"italic",color:C.charcoal,marginBottom:4}}>
            Business Dashboard
          </h2>
          <p style={{fontFamily:F.sans,fontSize:12,color:C.taupe}}>Last 30 days · 4 products monitored</p>
        </div>
        <Chip label="Pro Plan" color={C.mocha} bg={C.oat} style={{fontSize:11,padding:"6px 16px"}}/>
      </div>

      {/* KPIs */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:32}}>
        {kpis.map((k,i)=>(
          <Card key={k.label} style={{padding:20,borderTop:`3px solid ${k.color}`,
            animation:`fadeUp .4s ease ${i*.08}s both`}}>
            <div style={{fontSize:22,marginBottom:8}}>{k.icon}</div>
            <p style={{fontFamily:F.serif,fontSize:32,fontWeight:500,color:k.color,marginBottom:4}}>{k.val}</p>
            <p style={{fontFamily:F.sans,fontSize:11,fontWeight:600,color:C.charcoal,marginBottom:2}}>{k.label}</p>
            <p style={{fontFamily:F.sans,fontSize:10,color:C.taupe}}>{k.sub}</p>
          </Card>
        ))}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:20}}>
        {/* Alerts */}
        <Card>
          <SL>Live Fraud Alerts</SL>
          {alerts.map((a,i)=>(
            <div key={i} style={{
              borderLeft:`3px solid ${rc(a.risk)}`,paddingLeft:14,marginBottom:14,
              paddingBottom:14,borderBottom:i<alerts.length-1?`1px solid ${C.oat}`:"none"}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                <Chip label={a.type} color={rc(a.risk)} bg={rb(a.risk)}/>
                <span style={{fontFamily:F.sans,fontSize:10,color:C.taupe}}>{a.time}</span>
              </div>
              <p style={{fontFamily:F.sans,fontSize:11,color:C.mocha,lineHeight:1.55}}>{a.text}</p>
            </div>
          ))}
        </Card>

        {/* Products */}
        <Card>
          <SL>Product Monitor</SL>
          {products.map((p,i)=>(
            <div key={i} style={{
              display:"flex",alignItems:"center",gap:14,marginBottom:16,
              paddingBottom:16,borderBottom:i<products.length-1?`1px solid ${C.oat}`:"none"}}>
              <div style={{textAlign:"center",minWidth:44}}>
                <p style={{fontFamily:F.serif,fontSize:24,fontWeight:500,color:sc(p.score)}}>{p.score}</p>
                <p style={{fontFamily:F.sans,fontSize:8,color:C.taupe}}>score</p>
              </div>
              <div style={{flex:1}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                  <p style={{fontFamily:F.sans,fontSize:12,fontWeight:600,color:C.charcoal}}>{p.name}</p>
                  <p style={{fontFamily:F.sans,fontSize:11,color:p.fakeRate>30?C.danger:C.warn,fontWeight:600}}>
                    {p.fakeRate}% fake {p.trend}
                  </p>
                </div>
                <div style={{background:C.oat,borderRadius:3,height:5}}>
                  <div style={{height:"100%",borderRadius:3,width:`${p.fakeRate}%`,
                    background:p.fakeRate>30?C.danger:C.warn}}/>
                </div>
                <p style={{fontFamily:F.sans,fontSize:9,color:C.taupe,marginTop:4}}>{p.reviews.toLocaleString()} reviews</p>
              </div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

/* ── NETWORK MAP ──────────────────────────────────────── */
function NetworkScreen({navigate}){
  return(
    <div style={{padding:"36px 40px",overflowY:"auto",flex:1}}>
      <button onClick={()=>navigate("home")} style={{background:"none",border:"none",
        cursor:"pointer",fontFamily:F.sans,fontSize:12,color:C.taupe,
        display:"flex",alignItems:"center",gap:5,padding:0,marginBottom:24}}>← Back</button>
      <h2 style={{fontFamily:F.serif,fontSize:40,fontWeight:400,fontStyle:"italic",
        color:C.charcoal,marginBottom:6}}>Network Fraud Map</h2>
      <p style={{fontFamily:F.sans,fontSize:13,color:C.taupe,marginBottom:24}}>
        Interactive investigation of coordinated fake review rings — hover nodes for details
      </p>

      <Card style={{marginBottom:20,padding:0,overflow:"hidden"}}>
        <div style={{padding:"16px 20px",borderBottom:`1px solid ${C.oat}`,
          display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div style={{display:"flex",gap:16}}>
            {[
              {color:C.danger,label:"Review Farm Hub"},
              {color:C.warn,label:"Secondary Farm"},
              {color:C.mocha,label:"Target Product"},
            ].map(l=>(
              <div key={l.label} style={{display:"flex",alignItems:"center",gap:6}}>
                <div style={{width:10,height:10,borderRadius:"50%",background:l.color}}/>
                <span style={{fontFamily:F.sans,fontSize:11,color:C.taupe}}>{l.label}</span>
              </div>
            ))}
          </div>
          <div style={{display:"flex",alignItems:"center",gap:6}}>
            <div style={{width:6,height:6,borderRadius:"50%",background:C.safe,animation:"pulse 2s infinite"}}/>
            <span style={{fontFamily:F.sans,fontSize:10,color:C.safe,fontWeight:600,letterSpacing:".1em"}}>LIVE TRACKING</span>
          </div>
        </div>
        <div style={{padding:16}}>
          <NetworkMap/>
        </div>
      </Card>

      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:20}}>
        {[
          {icon:"🔴",label:"Farm Hub A",sub:"14 fake accounts",color:C.danger},
          {icon:"🟠",label:"Farm Hub B",sub:"9 fake accounts",color:C.warn},
          {icon:"🟤",label:"Target Product",sub:"23 fake reviews",color:C.mocha},
          {icon:"⚡",label:"IP Cluster Match",sub:"89% overlap",color:C.warn},
        ].map(s=>(
          <Card key={s.label} style={{padding:16}}>
            <div style={{fontSize:22,marginBottom:8}}>{s.icon}</div>
            <p style={{fontFamily:F.sans,fontSize:12,fontWeight:600,color:C.charcoal,marginBottom:2}}>{s.label}</p>
            <p style={{fontFamily:F.sans,fontSize:11,color:s.color,fontWeight:600}}>{s.sub}</p>
          </Card>
        ))}
      </div>

      <Card>
        <SL>Network Intelligence Summary</SL>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px 32px"}}>
          {[
            "2 coordinated fraud clusters identified in this network",
            "All farm accounts created within a single 6-hour window",
            "23 reviews posted in a concentrated 4-day activity burst",
            "Geographic anomaly: 78% of reviewers from single region",
            "Cross-account language similarity score: 91%",
            "Device fingerprint overlap detected across 11 accounts",
          ].map((t,i)=>(
            <div key={i} style={{display:"flex",gap:10,marginBottom:8,alignItems:"flex-start"}}>
              <div style={{width:5,height:5,borderRadius:"50%",background:C.danger,flexShrink:0,marginTop:5}}/>
              <p style={{fontFamily:F.sans,fontSize:11,color:C.mocha,lineHeight:1.6}}>{t}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   SIDEBAR
═══════════════════════════════════════════════════════════ */
const NAV=[
  {id:"home",    icon:"◎",  label:"Overview",  color:C.taupe},
  {id:"reviews", icon:"✦",  label:"Review Analysis",  color:"#8A6A5A"},
  {id:"website", icon:"⊙",  label:"Website Trust Score", color:C.safe},
  {id:"dashboard",icon:"▦", label:"Business Dashboard",color:C.warn},
  {id:"network", icon:"⬡",  label:"Network Fraud Map", color:C.danger},
];

function Sidebar({screen,navigate}){
  return(
    <div style={{
      width:240,background:C.sidebar,display:"flex",
      flexDirection:"column",flexShrink:0,
      borderRight:`1px solid rgba(255,255,255,.07)`,
    }}>
      {/* Logo */}
      <div style={{padding:"28px 24px 24px",borderBottom:"1px solid rgba(255,255,255,.07)"}}>
        <p style={{fontFamily:F.sans,fontSize:8,fontWeight:700,letterSpacing:".22em",
          color:C.taupe,marginBottom:6,textTransform:"uppercase"}}>AI Fraud Intelligence</p>
        <h1 style={{fontFamily:F.serif,fontSize:20,fontWeight:400,fontStyle:"italic",
          color:C.milk,lineHeight:1.2}}>Deep Review<br/>Analyzer</h1>
        <div style={{width:28,height:2,background:C.taupe,borderRadius:1,marginTop:8}}/>
      </div>

      {/* Nav */}
      <nav style={{padding:"16px 12px",flex:1}}>
        <p style={{fontFamily:F.sans,fontSize:8,fontWeight:700,letterSpacing:".18em",
          color:"rgba(163,147,130,.5)",marginBottom:8,paddingLeft:12,textTransform:"uppercase"}}>Tools</p>
        {NAV.map(n=>{
          const active=screen===n.id;
          return(
            <button key={n.id}
              className="nav-item"
              onClick={()=>navigate(n.id)}
              style={{
                width:"100%",display:"flex",alignItems:"center",gap:12,
                padding:"11px 14px",borderRadius:10,border:"none",
                background:active?"rgba(255,255,255,.1)":"transparent",
                cursor:"pointer",marginBottom:2,
                borderLeft:active?`3px solid ${n.color}`:"3px solid transparent",
              }}>
              <span style={{fontSize:16,color:active?n.color:"rgba(163,147,130,.7)",lineHeight:1}}>{n.icon}</span>
              <span style={{fontFamily:F.sans,fontSize:12,fontWeight:active?600:400,
                color:active?C.milk:"rgba(163,147,130,.8)"}}>{n.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div style={{padding:"16px 24px",borderTop:"1px solid rgba(255,255,255,.07)"}}>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
          <div style={{width:7,height:7,borderRadius:"50%",background:C.safe,animation:"pulse 2s infinite"}}/>
          <span style={{fontFamily:F.sans,fontSize:9,fontWeight:600,color:C.safe,letterSpacing:".1em"}}>LIVE DETECTION</span>
        </div>
        <p style={{fontFamily:F.sans,fontSize:9,color:"rgba(163,147,130,.5)"}}>v2.1.0 · Pro Plan Active</p>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   ROOT
═══════════════════════════════════════════════════════════ */
export default function App(){
  const [screen,setScreen]=useState("home");
  const navigate=s=>setScreen(s);
  const render=()=>{
    switch(screen){
      case "home":      return <HomeScreen navigate={navigate}/>;
      case "reviews":   return <ReviewsScreen navigate={navigate}/>;
      case "website":   return <WebsiteScreen navigate={navigate}/>;
      case "dashboard": return <DashboardScreen navigate={navigate}/>;
      case "network":   return <NetworkScreen navigate={navigate}/>;
      default:          return <HomeScreen navigate={navigate}/>;
    }
  };
  return(
    <div style={{display:"flex",height:"100vh",overflow:"hidden",background:C.milk}}>
      <G/>
      <Sidebar screen={screen} navigate={navigate}/>
      <main style={{flex:1,overflow:"hidden",display:"flex",flexDirection:"column"}}>
        {/* Top bar */}
        <div style={{
          height:56,background:C.white,borderBottom:`1px solid ${C.oat}`,
          display:"flex",alignItems:"center",justifyContent:"space-between",
          padding:"0 32px",flexShrink:0,
        }}>
          <p style={{fontFamily:F.sans,fontSize:12,fontWeight:600,color:C.charcoal}}>
            {NAV.find(n=>n.id===screen)?.label||"Overview"}
          </p>
          <div style={{display:"flex",alignItems:"center",gap:20}}>
            <div style={{display:"flex",alignItems:"center",gap:6}}>
              <div style={{width:6,height:6,borderRadius:"50%",background:C.safe,animation:"pulse 2s infinite"}}/>
              <span style={{fontFamily:F.sans,fontSize:10,color:C.taupe}}>System nominal</span>
            </div>
            <div style={{fontFamily:F.sans,fontSize:11,color:C.taupe}}>
              {new Date().toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}
            </div>
          </div>
        </div>
        {/* Screen content */}
        <div style={{flex:1,overflowY:"auto",background:C.milk}}>
          {render()}
        </div>
      </main>
    </div>
  );
}
