 "use client";
import { useState, useMemo } from "react";
const DOCTOR_EMAIL = "kareemnada573@gmail.com";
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
  const [view,setView] = useState<"home"|"test"|"thanks"|"dash">("home");
  const [form,setForm] = useState({name:"",age:"",weight:"",height:"",sleep:"",sport:"نعم",caffeine:"متوسط",sugar:"متوسط"});
  const [step,setStep] = useState(0);
  const [answers,setAnswers] = useState<number[]>([]);
  const [sensoryAns,setSensoryAns] = useState<number[]>([]);
  const [note,setNote] = useState("");
  const [emailSent,setEmailSent] = useState(false);
  const [sending,setSending] = useState(false);
  const bmi = form.weight && form.height ? (Number(form.weight)/Math.pow(Number(form.height)/100,2)).toFixed(1) : "";
  const bmiText = !bmi ? "" : Number(bmi)<18.5 ? "نحافة" : Number(bmi)<25 ? "طبيعي" : Number(bmi)<30 ? "زيادة وزن" : "سمنة";
  const results = useMemo(()=>{
    if(answers.length<135) return [];
    const out:any[]=[];
    ALL_POINTS.forEach((p,i)=>{ const sum = answers.slice(i*3,i*3+3).reduce((a,b)=>a+b,0); out.push({...p, score: scoreOf(sum)}); });
    return out;
  },[answers]);
  const sensoryScore = sensoryAns.length===3 ? Math.round(((sensoryAns.reduce((a,b)=>a+b,0)-3)/12*100)) : 0;
  const top3 = [...results].sort((a,b)=>b.score-a.score).slice(0,3);
  const strengths = results.filter(r=>r.score<40);
  const suffering = results.filter(r=>r.score>=70);
  const autismPoints = ["التواصل","التعاطف","المرونة المعرفية","العلاقات","التكيف","الانفتاح"];
  const autismVals = results.filter(r=>autismPoints.includes(r.point)).map(r=>r.score);
  const autismAvg = autismVals.length ? Math.round(((autismVals.reduce((a,b)=>a+b,0)+sensoryScore)/(autismVals.length+1))) : 0;
  const instinctPoints = ["الغضب","الثبات الانفعالي","الإدمان السلوكي","الإجهاد","النوم"];
  const instinctVals = results.filter(r=>instinctPoints.includes(r.point)).map(r=>r.score);
  const instinctAvg = instinctVals.length ? Math.round(instinctVals.reduce((a,b)=>a+b,0)/instinctVals.length) : 0;
  const physio:string[]=[];
  if(results.find(r=>r.point==="التركيز")?.score>=70 && Number(form.sleep)<6) physio.push("التركيز منخفض بسبب فسيولوجي وليس عقلي فقط، تحسين النوم سيحسن التركيز 30%.");
  if(results.find(r=>r.point==="الاكتئاب")?.score>=70 && Number(bmi)>=30) physio.push("يوجد ارتباط بين الوزن والمزاج، تحسين الوزن والنوم سيساعد المزاج.");
  if(form.caffeine==="عالي" && results.find(r=>r.point==="القلق")?.score>=70) physio.push("الكافيين العالي يزيد القلق، قلل الكافيين تدريجياً.");
  if(form.sugar==="عالي" && results.find(r=>r.point==="النوم")?.score>=70) physio.push("السكر العالي ليلاً يعطل النوم، قلل السكر بعد المغرب.");
  if(physio.length===0) physio.push("المؤشرات الفسيولوجية متوازنة نسبياً، استمر على نوم جيد ورياضة.");
  function save(){
    const saved = JSON.parse(localStorage.getItem("tafkir")||"[]");
    saved.push({name:form.name, age:form.age, bmi, date:new Date().toLocaleDateString("ar-EG"), results, top3, sensoryScore, autismAvg, instinctAvg});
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
    const summary = `تقرير جديد - العلاج بالتفكير\nالاسم: ${form.name}\nالسن: ${form.age} - BMI: ${bmi} (${bmiText}) - نوم: ${form.sleep} ساعات - رياضة: ${form.sport} - كافيين: ${form.caffeine} - سكر: ${form.sugar}\nأعلى 3 مشكلات: ${top3.map(r=>r.point+" "+r.score+"%").join(" - ")}\nمؤشر التوحد: ${autismAvg}% - الميول الغرائزية: ${instinctAvg}%\n\nكل النتائج:\n${results.map(r=>r.point+": "+r.score+"% - "+statusOf(r.score).t).join("\n")}`;
    try{
      const res = await fetch("/api/send",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:DOCTOR_EMAIL,name:form.name,summary,results,top3})});
      if(res.ok){ setEmailSent(true); }
      else { window.location.href = `mailto:${DOCTOR_EMAIL}?subject=${encodeURIComponent("تقرير جديد - "+form.name)}&body=${encodeURIComponent(summary)}`; setEmailSent(true); }
    }catch{ window.location.href = `mailto:${DOCTOR_EMAIL}?subject=${encodeURIComponent("تقرير جديد - "+form.name)}&body=${encodeURIComponent(summary)}`; setEmailSent(true); }
    setSending(false);
  }
  if(view==="dash"){
    const saved = typeof window!=="undefined" ? JSON.parse(localStorage.getItem("tafkir")||"[]") : [];
    return <div dir="rtl" style={{maxWidth:800,margin:"auto",padding:20,fontFamily:"sans-serif"}}><h2>لوحة التحكم - Dr Mohamed Fathy</h2><button onClick={()=>setView("home")}>رجوع</button>{saved.map((s:any,i:number)=><div key={i} style={{border:"1px solid #ddd",padding:12,margin:10,borderRadius:10}}><b>{s.name}</b> - {s.age} سنة - BMI {s.bmi} - {s.date}<br/>أعلى مشكلة: {s.top3?.[0]?.point} {s.top3?.[0]?.score}%<br/><button onClick={()=>{ const txt = `تقرير ${s.name}\n${s.results.map((r:any)=>r.point+": "+r.score+"%").join("\n")}`; window.location.href = `mailto:${DOCTOR_EMAIL}?subject=${encodeURIComponent("تقرير "+s.name)}&body=${encodeURIComponent(txt)}`; }}>إرسال للدكتور</button></div>)}<p>عدد التقييمات: {saved.length}</p></div>
  }
  if(view==="thanks"){
    return <div dir="rtl" style={{maxWidth:700,margin:"auto",padding:20,fontFamily:"sans-serif",textAlign:"center"}}>
      <div style={{display:"flex",alignItems:"center",gap:12,background:"#0f766e",color:"#fff",padding:12,borderRadius:12}}><img src="/cover.jpg" alt="العلاج بالتفكير" style={{width:70,height:70,objectFit:"cover",borderRadius:"50%",border:"2px solid #fff",flexShrink:0}} /><div style={{textAlign:"right"}}><h2 style={{margin:0}}>🎉 شكراً لك يا {form.name}!</h2><p style={{margin:0}}>أنجزت 45 نقطة - 135 سؤال بصدق وشجاعة</p></div></div>
      <div style={{background:"#f0fdfa",border:"1px solid #0f766e",padding:20,borderRadius:12,marginTop:20}}>
        <h3>أنت عملت أهم خطوة في رحلة التغيير</h3>
        <p>مجرد إنك واجهت أفكارك وجاوبت بصدق، ده معناه إن عقلك بدأ يتغير فعلاً. النتيجة مش حكم عليك، دي خريطة طريق عشان تعرف تبدأ منين.</p>
        <p>نتمنى لك نتيجة طيبة، وتغيير حقيقي، وهدوء في عقلك وحياتك. أنت تستحق الأفضل، والعلاج بالتفكير معاك خطوة بخطوة.</p>
        {!emailSent ? <><p><b>سيتم إرسال تقريرك إلى الدكتور محمد فتحي، وسيتواصل معك قريباً.</b></p><button onClick={sendEmail} disabled={sending} style={{padding:14,background:"#0f766e",color:"#fff",border:"none",borderRadius:10,width:"100%",fontSize:16}}>{sending ? "جاري الإرسال..." : "📧 إرسال تقريري للدكتور"}</button></> : <><p style={{color:"#16a34a",fontWeight:"bold",fontSize:18}}>✅ تم إرسال تقريرك بنجاح إلى الدكتور محمد فتحي</p><p>سيتم التواصل معك قريباً لمناقشة النتيجة وخطة العلاج. شكراً لثقتك.</p></>}
        <button onClick={()=>{setView("home"); setStep(0); setAnswers([]); setSensoryAns([]);}} style={{padding:12,background:"#fff",border:"1px solid #0f766e",borderRadius:10,width:"100%",marginTop:10}}>العودة للرئيسية</button>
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
      <div style={{display:"flex",alignItems:"center",gap:10,background:"#0f766e",color:"#fff",padding:10,borderRadius:10}}><img src="/cover.jpg" alt="DF" style={{width:45,height:45,objectFit:"cover",borderRadius:"50%",border:"2px solid #fff"}} /><b>Dr Mohamed Fathy | العلاج بالتفكير - منهج تغيير</b></div>
      <p style={{marginTop:20}}>{totalLabel}</p>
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
    <div style={{display:"flex",alignItems:"center",gap:12,background:"#0f766e",color:"#fff",padding:12,borderRadius:12}}><img src="/cover.jpg" alt="العلاج بالتفكير - منهج تغيير" style={{width:80,height:80,objectFit:"cover",borderRadius:"50%",border:"2px solid #fff",flexShrink:0}} /><div><h2 style={{margin:0}}>Dr Mohamed Fathy</h2><p style={{margin:0,fontSize:14}}>الباحث والخبير الإداري في مهارات التطوير بالعلاج بالتفكير</p></div></div>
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
      <label>الكافيين</label>
      <select value={form.caffeine} onChange={e=>setForm({...form,caffeine:e.target.value})} style={{padding:12}}><option>عالي</option><option>متوسط</option><option>منخفض</option></select>
      <label>السكر</label>
      <select value={form.sugar} onChange={e=>setForm({...form,sugar:e.target.value})} style={{padding:12}}><option>عالي</option><option>متوسط</option><option>منخفض</option></select>
      <button onClick={()=>{const err=validateForm(); if(err) alert(err); else { setStep(0); setAnswers([]); setSensoryAns([]); setEmailSent(false); setView("test"); }}} style={{padding:14,background:"#0f766e",color:"#fff",border:"none",borderRadius:10}}>ابدأ تقييماً جديداً</button>
      <button onClick={()=>setView("dash")} style={{padding:12,background:"#fff",border:"1px solid #0f766e",borderRadius:10}}>لوحة التحكم (للدكتور فقط)</button>
    </div>
    <p style={{textAlign:"center",marginTop:20,color:"#666"}}>العلاج بالتفكير - منهج تغيير | Dr Mohamed Fathy</p>
  </div>
}
