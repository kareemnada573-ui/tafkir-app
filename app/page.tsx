 "use client";
import { useState, useMemo } from "react";
const DOCTOR_EMAIL = "drmohamed84@gmail.com";
const AXES = [
  { name: "قياس العقل", points: ["التركيز","الذاكرة العاملة","المرونة المعرفية","التفكير النقدي","حل المشكلات","اتخاذ القرار","التشوهات المعرفية","التفكير الكارثي","التعميم","التخطيط","التنظيم","سرعة المعالجة","الإبداع","التفكير التحليلي","الوعي المعرفي"] },
  { name: "الشخصية", points: ["الانفتاح","الضمير والانضباط","الانبساط","المقبولية","الثبات الانفعالي","الثقة بالنفس","الحزم","التعاطف","المسؤولية","المثابرة","التكيف","القيادة","التواصل","القيم","الاستقلالية"] },
  { name: "المشكلات الجوهرية", points: ["القلق","الاكتئاب","الغضب","الخوف","الإجهاد","التسويف","ضعف تقدير الذات","العلاقات","النوم","الشعور بالذنب","الوسواس","الصدمة","الإدمان السلوكي","فقدان المعنى","جلد الذات"] },
];
const SENSORY = ["الحساسية للصوت والضوء","التمسك بالروتين","صعوبة فهم التلميحات الاجتماعية"];
const ALL_POINTS: {axis:string, point:string, qs:string[]}[] = [];
AXES.forEach(a => a.points.forEach(p => {
  ALL_POINTS.push({ axis: a.name, point: p, qs: [
    `هل تشعر أن ${p} يعطّل يومك ويؤثر على تركيزك؟`,
    `هل تجد صعوبة متكررة بسبب ${p} في عملك أو علاقاتك؟`,
    `هل تفكر كثيراً في ${p} ولا تستطيع إيقاف هذا التفكير؟`
  ]});
}));
const LABELS = ["أبدا","نادرا","أحيانا","غالبا","دائما"];
const NUTRITION: any = { "التركيز": "أوميجا 3، بيض، مكسرات، مياه", "الاكتئاب": "فيتامين D، ماغنسيوم، خضار ورقي", "القلق": "تقليل كافيين، بابونج، ماغنسيوم", "النوم": "موز، حليب، تقليل سكر بالليل", "الغضب": "ماغنسيوم، مياه، تقليل سكر", "الإجهاد": "ماغنسيوم، خضار، نوم كافي" };
function scoreOf(sum:number){ return Math.round(((sum-3)/12)*100); }
function statusOf(s:number){ return s<40 ? {t:"سليم", c:"#16a34a"} : s<70 ? {t:"يحتاج انتباه", c:"#eab308"} : {t:"مشكلة جوهرية", c:"#dc2626"}; }
export default function Home(){
  const [view,setView] = useState<"home"|"test"|"thanks"|"report"|"dash">("home");
  const [form,setForm] = useState({name:"",age:"",weight:"",height:"",sleep:"",sport:"نعم",smoking:"لا",caffeine:"متوسط",sugar:"متوسط"});
  const [step,setStep] = useState(0);
  const [answers,setAnswers] = useState<number[]>([]);
  const [sensoryAns,setSensoryAns] = useState<number[]>([]);
  const [note,setNote] = useState("");
  const [emailSent,setEmailSent] = useState(false);
  const [sending,setSending] = useState(false);
  const [selected,setSelected] = useState<any>(null);
  const bmi = form.weight && form.height ? (Number(form.weight)/Math.pow(Number(form.height)/100,2)).toFixed(1) : "";
  const bmiText = !bmi ? "" : Number(bmi)<18.5 ? "نحافة" : Number(bmi)<25 ? "طبيعي" : Number(bmi)<30 ? "زيادة وزن" : "سمنة";
  const results = useMemo(()=>{
    if(selected) return selected.results || [];
    if(answers.length<135) return [];
    const out:any[]=[];
    ALL_POINTS.forEach((p,i)=>{ const sum = answers.slice(i*3,i*3+3).reduce((a,b)=>a+b,0); out.push({...p, score: scoreOf(sum)}); });
    return out;
  },[answers,selected]);
  const sensoryScore = selected ? selected.sensoryScore || 0 : sensoryAns.length===3 ? Math.round(((sensoryAns.reduce((a,b)=>a+b,0)-3)/12*100)) : 0;
  const top3 = [...results].sort((a,b)=>b.score-a.score).slice(0,3);
  const strengths = results.filter(r=>r.score<40);
  const suffering = results.filter(r=>r.score>=70);
  const autismPoints = ["التواصل","التعاطف","المرونة المعرفية","العلاقات","التكيف","الانفتاح"];
  const autismVals = results.filter(r=>autismPoints.includes(r.point)).map(r=>r.score);
  const autismAvg = selected ? selected.autismAvg || 0 : autismVals.length ? Math.round(((autismVals.reduce((a,b)=>a+b,0)+sensoryScore)/(autismVals.length+1))) : 0;
  const instinctPoints = ["الغضب","الثبات الانفعالي","الإدمان السلوكي","الإجهاد","النوم"];
  const instinctVals = results.filter(r=>instinctPoints.includes(r.point)).map(r=>r.score);
  const instinctAvg = selected ? selected.instinctAvg || 0 : instinctVals.length ? Math.round(instinctVals.reduce((a,b)=>a+b,0)/instinctVals.length) : 0;
  const displayForm = selected ? {name:selected.name, age:selected.age, weight:selected.weight||"", height:selected.height||"", sleep:selected.sleep||"", sport:selected.sport||"نعم", smoking:selected.smoking||"لا", caffeine:selected.caffeine||"متوسط", sugar:selected.sugar||"متوسط"} : form;
  const displayBmi = selected ? selected.bmi : bmi;
  const displayBmiText = !displayBmi ? "" : Number(displayBmi)<18.5 ? "نحافة" : Number(displayBmi)<25 ? "طبيعي" : Number(displayBmi)<30 ? "زيادة وزن" : "سمنة";
  const physio:string[]=[];
  if(results.find(r=>r.point==="التركيز")?.score>=70 && Number(displayForm.sleep)<6) physio.push("التركيز منخفض بسبب فسيولوجي وليس عقلي فقط، تحسين النوم سيحسن التركيز 30%.");
  if(results.find(r=>r.point==="الاكتئاب")?.score>=70 && Number(displayBmi)>=30) physio.push("يوجد ارتباط بين الوزن والمزاج، تحسين الوزن والنوم سيساعد المزاج.");
  if(displayForm.caffeine==="عالي" && results.find(r=>r.point==="القلق")?.score>=70) physio.push("الكافيين العالي يزيد القلق، قلل الكافيين تدريجياً.");
  if(displayForm.sugar==="عالي" && results.find(r=>r.point==="النوم")?.score>=70) physio.push("الإقبال العالي على السكريات ليلاً يعطل النوم، قلل السكريات بعد المغرب.");
  if(displayForm.smoking==="نعم") physio.push("التدخين يزيد القلق والإجهاد ويؤثر على النوم والتركيز، يُنصح بتقليله تدريجياً.");
  if(physio.length===0) physio.push("المؤشرات الفسيولوجية متوازنة نسبياً، استمر على نوم جيد ورياضة.");
  function save(){
    const saved = JSON.parse(localStorage.getItem("tafkir")||"[]");
    const sensory = Math.round(((sensoryAns.reduce((a,b)=>a+b,0)-3)/12*100));
    const tempResults:any[]=[];
    ALL_POINTS.forEach((p,i)=>{ const sum = answers.slice(i*3,i*3+3).reduce((a,b)=>a+b,0); tempResults.push({...p, score: scoreOf(sum)}); });
    const aVals = tempResults.filter(r=>autismPoints.includes(r.point)).map(r=>r.score);
    const aAvg = Math.round(((aVals.reduce((a,b)=>a+b,0)+sensory)/(aVals.length+1)));
    const iVals = tempResults.filter(r=>instinctPoints.includes(r.point)).map(r=>r.score);
    const iAvg = Math.round(iVals.reduce((a,b)=>a+b,0)/iVals.length);
    saved.push({name:form.name, age:form.age, weight:form.weight, height:form.height, sleep:form.sleep, sport:form.sport, smoking:form.smoking, caffeine:form.caffeine, sugar:form.sugar, bmi, date:new Date().toLocaleDateString("ar-EG"), results:tempResults, top3:[...tempResults].sort((a,b)=>b.score-a.score).slice(0,3), sensoryScore:sensory, autismAvg:aAvg, instinctAvg:iAvg});
    localStorage.setItem("tafkir", JSON.stringify(saved));
  }
  function validateForm(){
    if(!form.name.trim()) return "من فضلك اكتب اسم العميل";
    if(!form.age.trim()) return "من فضلك اكتب السن";
    if(Number(form.age)<=0 || Number(form.age)>120) return "السن غير صحيح";
    if(!form.weight.trim()) return "من فضلك اكتب الوزن بالكيلو";
    if(!form.height.trim()) return "من فضلك اكتب الطول بالسم";
    if(!form.sleep.trim()) return "من فضلك اكتب عدد ساعات النوم";
    if(Number(form.sleep)<0 || Number(form.sleep)>24) return "عدد ساعات النوم غير صحيح";
    return "";
  }
  async function sendEmail(){
    setSending(true);
    const summary = `تقرير جديد - العلاج بالتفكير\nالاسم: ${form.name}\nالسن: ${form.age} - BMI: ${bmi} (${bmiText}) - نوم: ${form.sleep} ساعات - رياضة: ${form.sport} - تدخين: ${form.smoking} - كافيين: ${form.caffeine} - سكريات: ${form.sugar}\nأعلى 3 مشكلات: ${top3.map(r=>r.point+" "+r.score+"%").join(" - ")}\n\nكل النتائج:\n${results.map(r=>r.point+": "+r.score+"% - "+statusOf(r.score).t).join("\n")}`;
    try{
      const res = await fetch("/api/send",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:DOCTOR_EMAIL,name:form.name,summary,results,top3})});
      if(res.ok){ setEmailSent(true); }
      else { window.location.href = `mailto:${DOCTOR_EMAIL}?subject=${encodeURIComponent("تقرير جديد - "+form.name)}&body=${encodeURIComponent(summary)}`; setEmailSent(true); }
    }catch{ window.location.href = `mailto:${DOCTOR_EMAIL}?subject=${encodeURIComponent("تقرير جديد - "+form.name)}&body=${encodeURIComponent(summary)}`; setEmailSent(true); }
    setSending(false);
  }
  if(view==="dash"){
    const saved = typeof window!=="undefined" ? JSON.parse(localStorage.getItem("tafkir")||"[]") : [];
    return <div dir="rtl" style={{maxWidth:800,margin:"auto",padding:20,fontFamily:"sans-serif"}}>
      <img src="/cover.jpg" alt="العلاج بالتفكير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
      <h2 style={{marginTop:12}}>لوحة التحكم - Dr Mohamed Fathy</h2><button onClick={()=>{setSelected(null); setView("home");}}>رجوع</button>
      {saved.length===0 && <p>لا توجد تقييمات بعد.</p>}
      {saved.map((s:any,i:number)=><div key={i} style={{border:"1px solid #ddd",padding:12,margin:10,borderRadius:10}}><b>{s.name}</b> - {s.age} سنة - BMI {s.bmi} - {s.date}<br/>تدخين: {s.smoking||"لا"} - سكريات: {s.sugar}<br/>أعلى مشكلة: {s.top3?.[0]?.point} {s.top3?.[0]?.score}%<br/><div style={{display:"flex",gap:8,marginTop:8}}><button onClick={()=>{setSelected(s); setView("report");}} style={{padding:10,background:"#0f766e",color:"#fff",border:"none",borderRadius:8,flex:1}}>📄 عرض التقرير كامل</button><button onClick={()=>{ const txt = `تقرير ${s.name}\nالسن ${s.age} - BMI ${s.bmi} - تدخين ${s.smoking} - سكريات ${s.sugar}\n${s.results.map((r:any)=>r.point+": "+r.score+"%").join("\n")}`; window.location.href = `mailto:${DOCTOR_EMAIL}?subject=${encodeURIComponent("تقرير "+s.name)}&body=${encodeURIComponent(txt)}`; }} style={{padding:10,background:"#fff",border:"1px solid #0f766e",borderRadius:8,flex:1}}>📧 إرسال للدكتور</button></div></div>)}
      <p>عدد التقييمات: {saved.length}</p>
    </div>
  }
  if(view==="report"){
    return <div dir="rtl" style={{maxWidth:850,margin:"auto",padding:20,fontFamily:"sans-serif",background:"#fff"}}>
      <img src="/cover.jpg" alt="العلاج بالتفكير - منهج تغيير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
      <div style={{background:"#0f766e",color:"#fff",padding:16,borderRadius:12,textAlign:"center",marginTop:10}}><h2 style={{margin:0}}>العلاج بالتفكير - منهج تغيير</h2><p style={{margin:0}}>Dr Mohamed Fathy | الباحث والخبير الإداري في مهارات التطوير بالعلاج بالتفكير</p></div>
      <h3>تقرير {displayForm.name} - السن {displayForm.age} - BMI {displayBmi} ({displayBmiText}) - نوم {displayForm.sleep} ساعات - رياضة {displayForm.sport} - تدخين {displayForm.smoking} - كافيين {displayForm.caffeine} - الإقبال على السكريات {displayForm.sugar}</h3>
      <button onClick={()=>window.print()} style={{background:"#0f766e",color:"#fff",padding:12,border:"none",borderRadius:8}}>طباعة / حفظ PDF</button>
      <button onClick={()=>{setSelected(null); setView("dash");}} style={{marginRight:10,padding:12}}>لوحة التحكم</button>
      <h3>1. ملخص المعاناة الفعلية</h3>
      {suffering.length===0 ? <p>لا توجد مشكلات جوهرية فوق 70%.</p> : suffering.map((r:any)=><p key={r.point}>• <b>{r.point} {r.score}%:</b> تعاني من {r.point} بشكل يعطل يومك، أفكار متكررة لا تستطيع إيقافها وتعيد الفعل أو التفكير أكثر من مرة مما يرهقك.</p>)}
      <h3>2. تقرير المزايا</h3>
      {strengths.map((r:any)=><p key={r.point}>• <b>{r.point} {r.score}%:</b> هذه نقطة قوة لديك، تساعدك على التوازن وتخفف من حدة المشكلات الأخرى.</p>)}
      <h3>3. التأثير المتبادل</h3>
      <p>• إذا كان التعاطف عالي والمثابرة عالية مع ضعف تقدير الذات، فأنت تجتهد كثيراً لكن تشعر أنك غير كافٍ فيزيد القلق.</p>
      <p>• إذا كان التعاطف عالي والحزم منخفض، فأنت تتحمل مشاكل الآخرين وتنسى نفسك فيزيد الإجهاد.</p>
      <p>• إذا كان التخطيط منخفض والقلق مرتفع، فغياب الخطة يزيد الشعور بالفوضى.</p>
      <p>• إذا كان النوم مضطرب والتركيز منخفض، فقلة النوم تضعف الذاكرة واتخاذ القرار.</p>
      <p>• إذا كانت الثقة منخفضة وجلد الذات مرتفع، فالنقد الداخلي المستمر يمنعك من رؤية إنجازاتك.</p>
      <h3>4. الجذر</h3>
      <p>أقل 3 نقاط في العقل والشخصية هي سبب تضخم المشكلات. عندما تضعف {[...results].filter(r=>r.axis!=="المشكلات الجوهرية").sort((a,b)=>a.score-b.score).slice(0,3).map(r=>r.point).join(" و ")}، تزداد المشكلات الجوهرية لأن الأساس المعرفي والشخصي لا يدعمك في مواجهة الضغوط.</p>
      <h3>5. خطة علاج 4 أسابيع</h3>
      <p><b>الأسبوع 1 - إيقاف النزيف:</b> راقب أفكارك 10 دقائق يومياً + تمرين النوم. المشكلة: {top3[0]?.point}</p>
      <p><b>الأسبوع 2 - بناء القوة:</b> قل لا مرة يومياً + 3 إنجازات يومية. المشكلة: {top3[1]?.point}</p>
      <p><b>الأسبوع 3 - مواجهة الجذر:</b> التعرض التدريجي للمشكلة الأعلى. المشكلة: {top3[2]?.point}</p>
      <p><b>الأسبوع 4 - التثبيت:</b> مراجعة وقياس جديد، ثبت العادات التي نجحت.</p>
      <h3>6. الرسوم البيانية - 3 محاور</h3>
      {AXES.map(ax=><div key={ax.name}><h4>{ax.name}</h4>{results.filter(r=>r.axis===ax.name).map((r:any)=><div key={r.point} style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}><span style={{width:130}}>{r.point}</span><div style={{flex:1,background:"#eee",borderRadius:6,overflow:"hidden"}}><div style={{width:`${r.score}%`,background:statusOf(r.score).c,height:18}}></div></div><span>{r.score}% {statusOf(r.score).t}</span></div>)}</div>)}
      <h3>7. التحليل الفسيولوجي</h3>{physio.map((p,i)=><p key={i}>• {p}</p>)}
      <h3>8. التغذية المساعدة</h3>
      {top3.map((r:any)=><p key={r.point}>• <b>{r.point}:</b> {NUTRITION[r.point] || "خضار ورقي، مياه، ماغنسيوم، نوم كافي"}</p>)}
      <p style={{fontSize:13}}>إرشاد عام وليس وصفة طبية، استشر طبيبك.</p>
      <h3>9. مؤشر استدلالي لسمات طيف التوحد: {autismAvg}%</h3>
      <p>{autismAvg>=70 ? "يوجد مؤشر استدلالي لسمات طيف التوحد وفق مقاييس AQ / SRS العالمية، يُنصح بتقييم متخصص، هذا ليس تشخيصاً نهائياً." : "لا يوجد مؤشر استدلالي لسمات طيف التوحد."}</p>
      <h3>10. مؤشر الميول الغرائزية: {instinctAvg}%</h3>
      <p>{instinctAvg>=70 ? "يوجد اندفاع غريزي مرتفع يحتاج إدارة وتنظيم - نوم، رياضة، ضبط اندفاع." : "مؤشر متوازن."}</p>
      <h3>11. أعلى 3 مشكلات</h3>{top3.map((r:any)=><p key={r.point}>• {r.point} - {r.score}% - {statusOf(r.score).t}</p>)}
      <h3>12. توصية المعالج</h3>
      <textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="اكتب توصية المعالج هنا..." style={{width:"100%",height:100,padding:10,borderRadius:8}} />
      <p style={{fontSize:13,marginTop:30}}>هذا التقرير استدلالي تعليمي وليس تشخيصاً طبياً نهائياً، وللتشخيص يجب مراجعة متخصص.</p>
      <p style={{textAlign:"center",color:"#0f766e"}}>العلاج بالتفكير - منهج تغيير | Dr Mohamed Fathy</p>
    </div>
  }
  if(view==="thanks"){
    return <div dir="rtl" style={{maxWidth:700,margin:"auto",padding:20,fontFamily:"sans-serif",textAlign:"center"}}>
      <img src="/cover.jpg" alt="العلاج بالتفكير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
      <div style={{background:"#0f766e",color:"#fff",padding:20,borderRadius:12,marginTop:10}}><h2 style={{margin:0}}>🎉 شكراً لك يا {form.name}!</h2><p style={{margin:0}}>أنجزت 45 نقطة - 135 سؤال بصدق وشجاعة</p></div>
      <div style={{background:"#f0fdfa",border:"1px solid #0f766e",padding:20,borderRadius:12,marginTop:20}}>
        <h3>أنت عملت أهم خطوة في رحلة التغيير</h3>
        <p>مجرد إنك واجهت أفكارك وجاوبت بصدق، ده معناه إن عقلك بدأ يتغير فعلاً.</p>
        <p>نتمنى لك نتيجة طيبة، وتغيير حقيقي، وهدوء في عقلك وحياتك.</p>
        {!emailSent ? <><p><b>سيتم إرسال تقريرك إلى الدكتور محمد فتحي، وسيتواصل معك قريباً.</b></p><button onClick={sendEmail} disabled={sending} style={{padding:14,background:"#0f766e",color:"#fff",border:"none",borderRadius:10,width:"100%",fontSize:16}}>{sending ? "جاري الإرسال..." : "📧 إرسال تقريري للدكتور"}</button></> : <><p style={{color:"#16a34a",fontWeight:"bold",fontSize:18}}>✅ تم إرسال تقريرك بنجاح إلى الدكتور محمد فتحي</p><p>سيتم التواصل معك قريباً.</p></>}
        <button onClick={()=>{setSelected(null); setView("home"); setStep(0); setAnswers([]); setSensoryAns([]);}} style={{padding:12,background:"#fff",border:"1px solid #0f766e",borderRadius:10,width:"100%",marginTop:10}}>العودة للرئيسية</button>
      </div>
    </div>
  }
  if(view==="test"){
    const isSensory = step>=45;
    const point = !isSensory ? ALL_POINTS[step] : null;
    const qIndex = answers.length % 3;
    const currentQ = isSensory ? SENSORY[sensoryAns.length] : point!.qs[qIndex];
    const totalLabel = isSensory ? `الأسئلة الحسية ${sensoryAns.length+1} من 3` : `النقطة ${step+1} من 45 - ${point!.axis} - ${point!.point}`;
    return <div dir="rtl" style={{maxWidth:700,margin:"auto",padding:20,fontFamily:"sans-serif"}}>
      <img src="/cover.jpg" alt="العلاج بالتفكير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
      <p style={{marginTop:16}}>{totalLabel}</p>
      <div style={{background:"#eee",height:10,borderRadius:5}}><div style={{width:`${((step)/45)*100}%`,background:"#0f766e",height:10,borderRadius:5}}></div></div>
      <div style={{background:"#fff",border:"1px solid #eee",padding:20,borderRadius:12,marginTop:20,boxShadow:"0 2px 10px #eee"}}>
        <h3>{currentQ}</h3>
        {LABELS.map((l,i)=><button key={l} onClick={()=>{
          if(isSensory){ const na=[...sensoryAns,i+1]; setSensoryAns(na); if(na.length===3){ save(); setView("thanks"); } }
          else { const na=[...answers,i+1]; setAnswers(na); if(na.length%3===0) setStep(step+1); }
        }} style={{display:"block",width:"100%",padding:12,marginBottom:8,borderRadius:8,border:"1px solid #ddd",background:"#fff",cursor:"pointer"}}>{i+1} - {l}</button>)}
      </div>
    </div>
  }
  return <div dir="rtl" style={{maxWidth:700,margin:"auto",padding:20,fontFamily:"sans-serif"}}>
    <img src="/cover.jpg" alt="العلاج بالتفكير - منهج تغيير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
    <div style={{background:"#0f766e",color:"#fff",padding:12,borderRadius:12,textAlign:"center",marginTop:10}}><h2 style={{margin:0}}>Dr Mohamed Fathy</h2><p style={{margin:0,fontSize:14}}>الباحث والخبير الإداري في مهارات التطوير بالعلاج بالتفكير</p></div>
    <h1 style={{textAlign:"center",margin:"12px 0 4px"}}>العلاج بالتفكير - منهج تغيير</h1>
    <p style={{textAlign:"center",marginTop:0}}>من فوضى الأفكار.. لهدوء العقل - 135 سؤال / 45 نقطة / 3 محاور</p>
    <div style={{display:"flex",flexDirection:"column",gap:10}}>
      <input placeholder="اسم العميل *" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} style={{padding:12,borderRadius:8,border:"1px solid #ccc"}} />
      <input placeholder="السن *" value={form.age} onChange={e=>setForm({...form,age:e.target.value})} style={{padding:12,borderRadius:8,border:"1px solid #ccc"}} />
      <input placeholder="الوزن بالكيلو *" value={form.weight} onChange={e=>setForm({...form,weight:e.target.value})} style={{padding:12,borderRadius:8,border:"1px solid #ccc"}} />
      <input placeholder="الطول بالسم *" value={form.height} onChange={e=>setForm({...form,height:e.target.value})} style={{padding:12,borderRadius:8,border:"1px solid #ccc"}} />
      {bmi && <p>BMI: {bmi} - {bmiText}</p>}
      <input placeholder="عدد ساعات النوم *" value={form.sleep} onChange={e=>setForm({...form,sleep:e.target.value})} style={{padding:12,borderRadius:8,border:"1px solid #ccc"}} />
      <label>تمارس رياضة؟</label>
      <select value={form.sport} onChange={e=>setForm({...form,sport:e.target.value})} style={{padding:12}}><option>نعم</option><option>لا</option></select>
      <label>هل تدخن؟</label>
      <select value={form.smoking} onChange={e=>setForm({...form,smoking:e.target.value})} style={{padding:12}}><option>لا</option><option>نعم</option></select>
      <label>الكافيين</label>
      <select value={form.caffeine} onChange={e=>setForm({...form,caffeine:e.target.value})} style={{padding:12}}><option>عالي</option><option>متوسط</option><option>منخفض</option></select>
      <label>الإقبال على السكريات</label>
      <select value={form.sugar} onChange={e=>setForm({...form,sugar:e.target.value})} style={{padding:12}}><option>عالي</option><option>متوسط</option><option>منخفض</option></select>
      <button onClick={()=>{const err=validateForm(); if(err) alert(err); else { setSelected(null); setStep(0); setAnswers([]); setSensoryAns([]); setEmailSent(false); setView("test"); }}} style={{padding:14,background:"#0f766e",color:"#fff",border:"none",borderRadius:10}}>ابدأ تقييماً جديداً</button>
      <button onClick={()=>setView("dash")} style={{padding:12,background:"#fff",border:"1px solid #0f766e",borderRadius:10}}>لوحة التحكم (للدكتور فقط)</button>
    </div>
    <p style={{textAlign:"center",marginTop:20,color:"#666"}}>العلاج بالتفكير - منهج تغيير | Dr Mohamed Fathy</p>
  </div>
}
