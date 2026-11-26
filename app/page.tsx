"use client";
import { useState, useMemo } from "react";
const DOCTOR_EMAIL = "drmohamed84@gmail.com";
const DOCTOR_PIN = "23092701";
const PRIMARY = "#1B2A4A";
const GOLD = "#C9A227";
const BG = "#F7F3EB";
const AXES = [
  { name: "قياس العقل", points: ["التركيز","الذاكرة العاملة","المرونة المعرفية","التفكير النقدي","حل المشكلات","اتخاذ القرار","التشوهات المعرفية","التفكير الكارثي","التعميم","التخطيط","التنظيم","سرعة المعالجة","الإبداع","التفكير التحليلي","الوعي المعرفي"] },
  { name: "الشخصية", points: ["الانفتاح","الضمير والانضباط","الانبساط","المقبولية","الثبات الانفعالي","الثقة بالنفس","الحزم","التعاطف","المسؤولية","المثابرة","التكيف","القيادة","التواصل","القيم","الاستقلالية"] },
  { name: "المشكلات الجوهرية", points: ["القلق","الاكتئاب","الغضب","الخوف","الإجهاد","التسويف","ضعف تقدير الذات","العلاقات","النوم","الشعور بالذنب","الوسواس","الصدمة","الإدمان السلوكي","فقدان المعنى","جلد الذات"] },
];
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
const inputStyle = {padding:12,borderRadius:8,border:"1px solid #D1CFC7",background:"#fff",fontSize:16,width:"100%",boxSizing:"border-box" as const};
const labelStyle = {fontWeight:"bold" as const, fontSize:14, marginBottom:2, display:"block" as const, color:PRIMARY};
export default function Home(){
  const [view,setView] = useState<"home"|"test"|"thanks"|"report"|"dash"|"pin">("home");
  const [form,setForm] = useState({name:"",age:"",weight:"",height:"",sleep:"",sport:"نعم",smoking:"لا",caffeine:"متوسط",sugar:"متوسط"});
  const [step,setStep] = useState(0);
  const [answers,setAnswers] = useState<number[]>([]);
  const [note,setNote] = useState("");
  const [emailSent,setEmailSent] = useState(false);
  const [sending,setSending] = useState(false);
  const [selected,setSelected] = useState<any>(null);
  const [pinInput,setPinInput] = useState("");
  const [pinOk,setPinOk] = useState(false);
  const bmi = form.weight && form.height ? (Number(form.weight)/Math.pow(Number(form.height)/100,2)).toFixed(1) : "";
  const bmiText = !bmi ? "" : Number(bmi)<18.5 ? "نحافة" : Number(bmi)<25 ? "طبيعي" : Number(bmi)<30 ? "زيادة وزن" : "سمنة";
  const results = useMemo(()=>{
    if(selected) return selected.results || [];
    if(answers.length<135) return [];
    const out:any[]=[];
    ALL_POINTS.forEach((p,i)=>{ const sum = answers.slice(i*3,i*3+3).reduce((a,b)=>a+b,0); out.push({...p, raw:sum, score: scoreOf(sum)}); });
    return out;
  },[answers,selected]);
  const top3 = [...results].sort((a,b)=>b.score-a.score).slice(0,3);
  const strengths = results.filter(r=>r.score<40);
  const suffering = results.filter(r=>r.score>=70);
  const displayForm:any = selected ? selected.form : form;
  const displayBmi = selected ? selected.bmi : bmi;
  const displayBmiText = !displayBmi ? "" : Number(displayBmi)<18.5 ? "نحافة" : Number(displayBmi)<25 ? "طبيعي" : Number(displayBmi)<30 ? "زيادة وزن" : "سمنة";
  const physio:string[]=[];
  if(results.find(r=>r.point==="التركيز")?.score>=70 && Number(displayForm.sleep)<6) physio.push("التركيز منخفض قد يرتبط بقلة النوم وليس عقلي فقط، تحسين النوم قد يحسن التركيز.");
  if(results.find(r=>r.point==="الاكتئاب")?.score>=70 && Number(displayBmi)>=30) physio.push("يوجد ارتباط محتمل بين الوزن والمزاج، تحسين الوزن والنوم قد يساعد المزاج.");
  if(displayForm.caffeine==="عالي" && results.find(r=>r.point==="القلق")?.score>=70) physio.push("الكافيين العالي قد يزيد القلق، يُنصح بتقليله تدريجياً.");
  if(displayForm.sugar==="عالي" && results.find(r=>r.point==="النوم")?.score>=70) physio.push("الإقبال العالي على السكريات ليلاً قد يعطل النوم.");
  if(displayForm.smoking==="نعم") physio.push("التدخين قد يزيد القلق والإجهاد ويؤثر على النوم والتركيز.");
  if(physio.length===0) physio.push("المؤشرات الفسيولوجية المسجلة متوازنة نسبياً حسب البيانات المقدمة.");
  function save(){
    const saved = JSON.parse(localStorage.getItem("tafkir")||"[]");
    const tempResults:any[]=[];
    ALL_POINTS.forEach((p,i)=>{ const sum = answers.slice(i*3,i*3+3).reduce((a,b)=>a+b,0); tempResults.push({...p, raw:sum, score: scoreOf(sum)}); });
    saved.push({form:{...form}, bmi, date:new Date().toLocaleDateString("ar-EG"), results:tempResults, top3:[...tempResults].sort((a,b)=>b.score-a.score).slice(0,3)});
    localStorage.setItem("tafkir", JSON.stringify(saved));
  }
  function validateForm(){
    if(!form.name.trim()) return "من فضلك اكتب الاسم";
    if(!form.age.trim()) return "من فضلك اكتب السن";
    if(Number(form.age)<=0 || Number(form.age)>120) return "السن غير صحيح";
    if(!form.weight.trim()) return "من فضلك اكتب الوزن بالكيلو";
    if(!form.height.trim()) return "من فضلك اكتب الطول بالسم";
    if(!form.sleep.trim()) return "من فضلك اكتب عدد ساعات النوم";
    if(Number(form.sleep)<0 || Number(form.sleep)>24) return "عدد ساعات النوم غير صحيح";
    return "";
  }
  function deleteReport(idx:number){
    if(!confirm("هل أنت متأكد من حذف هذا التقرير نهائياً؟")) return;
    const saved = JSON.parse(localStorage.getItem("tafkir")||"[]");
    saved.splice(idx,1);
    localStorage.setItem("tafkir", JSON.stringify(saved));
    setView("home"); setTimeout(()=>setView("dash"),50);
  }
  async function sendEmail(){
    setSending(true);
    const summary = `تقرير - ${form.name}\nالسن ${form.age} - BMI ${bmi} - نوم ${form.sleep} - رياضة ${form.sport} - تدخين ${form.smoking} - كافيين ${form.caffeine} - سكريات ${form.sugar}\n${results.map(r=>r.point+": "+r.score+"%").join("\n")}`;
    try{
      const res = await fetch("/api/send",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:DOCTOR_EMAIL,name:form.name,summary,results,top3})});
      if(res.ok) setEmailSent(true);
      else { window.location.href = `mailto:${DOCTOR_EMAIL}?subject=${encodeURIComponent("تقرير - "+form.name)}&body=${encodeURIComponent(summary)}`; setEmailSent(true); }
    }catch{ window.location.href = `mailto:${DOCTOR_EMAIL}?subject=${encodeURIComponent("تقرير - "+form.name)}&body=${encodeURIComponent(summary)}`; setEmailSent(true); }
    setSending(false);
  }
  if(view==="pin"){
    return <div dir="rtl" style={{maxWidth:400,margin:"auto",padding:20,fontFamily:"sans-serif",textAlign:"center",background:BG,minHeight:"100vh"}}>
      <img src="/cover.jpg" alt="العلاج بالتفكير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
      <h2 style={{color:PRIMARY}}>لوحة التحكم</h2>
      <input type="password" inputMode="numeric" value={pinInput} onChange={e=>setPinInput(e.target.value)} placeholder="ادخل الكود" style={inputStyle} />
      <button onClick={()=>{ if(pinInput===DOCTOR_PIN){ setPinOk(true); setView("dash"); } else alert("الكود غير صحيح"); }} style={{padding:12,background:PRIMARY,color:"#fff",border:"none",borderRadius:8,width:"100%",marginTop:10,fontSize:16}}>دخول</button>
      <button onClick={()=>setView("home")} style={{padding:12,background:"#fff",border:"1px solid #ccc",borderRadius:8,width:"100%",marginTop:8,fontSize:16}}>رجوع</button>
    </div>
  }
  if(view==="dash"){
    if(!pinOk) { setView("pin"); return null; }
    const saved = typeof window!=="undefined" ? JSON.parse(localStorage.getItem("tafkir")||"[]") : [];
    return <div dir="rtl" style={{maxWidth:820,margin:"auto",padding:20,fontFamily:"sans-serif",background:BG,minHeight:"100vh"}}>
      <img src="/cover.jpg" alt="العلاج بالتفكير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
      <h2 style={{color:PRIMARY}}>لوحة التحكم</h2><button onClick={()=>{setSelected(null); setView("home");}}>رجوع</button>
      {saved.length===0 && <p>لا توجد تقارير بعد.</p>}
      {saved.map((s:any,i:number)=><div key={i} style={{border:"1px solid #E5DCC8",background:"#fff",padding:12,margin:10,borderRadius:10}}>
        <b>{s.form.name}</b> - {s.form.age} سنة - BMI {s.bmi} - {s.date}<br/>أعلى مؤشر: {s.top3?.[0]?.point} {s.top3?.[0]?.score}%
        <div style={{display:"flex",gap:8,marginTop:8}}>
          <button onClick={()=>{setSelected(s); setView("report");}} style={{padding:10,background:PRIMARY,color:"#fff",border:"none",borderRadius:8,flex:1}}>عرض التقرير</button>
          <button onClick={()=>{ const txt = `تقرير ${s.form.name}\n${s.results.map((r:any)=>r.point+": "+r.score+"%").join("\n")}`; window.location.href = `mailto:${DOCTOR_EMAIL}?subject=${encodeURIComponent("تقرير "+s.form.name)}&body=${encodeURIComponent(txt)}`; }} style={{padding:10,background:"#fff",border:`1px solid ${PRIMARY}`,borderRadius:8,flex:1}}>إرسال</button>
          <button onClick={()=>deleteReport(i)} style={{padding:10,background:"#B42318",color:"#fff",border:"none",borderRadius:8}}>حذف</button>
        </div>
      </div>)}
    </div>
  }
  if(view==="report"){
    return <div dir="rtl" style={{maxWidth:850,margin:"auto",padding:20,fontFamily:"sans-serif",background:"#fff"}}>
      <img src="/cover.jpg" alt="العلاج بالتفكير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
      <div style={{background:PRIMARY,color:"#fff",padding:16,borderRadius:12,textAlign:"center",marginTop:10,borderBottom:`4px solid ${GOLD}`}}><h2 style={{margin:0}}>العلاج بالتفكير - منهج تغيير</h2><p style={{margin:0}}>Dr Mohamed Fathy</p></div>
      <div style={{background:"#F7F3EB",border:"1px solid #E5DCC8",padding:14,borderRadius:10,marginTop:12}}>
        <p><b>الاسم:</b> {displayForm.name} | <b>السن:</b> {displayForm.age} | <b>الطول:</b> {displayForm.height} سم | <b>الوزن:</b> {displayForm.weight} كجم | <b>BMI:</b> {displayBmi} ({displayBmiText}) | <b>النوم:</b> {displayForm.sleep} ساعات</p>
        <p><b>تمارس رياضة؟</b> {displayForm.sport} | <b>هل تدخن؟</b> {displayForm.smoking} | <b>الكافيين:</b> {displayForm.caffeine} | <b>الإقبال على السكريات:</b> {displayForm.sugar}</p>
        <p><b>الأداة:</b> مقياس الكبار - 135 سؤال / 45 نقطة / 3 أسئلة لكل نقطة - الدرجة الخام 0-12، ثم نسبة إرشادية</p>
      </div>
      <button onClick={()=>window.print()} style={{background:PRIMARY,color:"#fff",padding:12,border:"none",borderRadius:8,marginTop:12}}>طباعة / حفظ PDF</button>
      <button onClick={()=>{setSelected(null); setView("dash");}} style={{marginRight:10,padding:12}}>لوحة التحكم</button>
      <h3 style={{color:PRIMARY}}>1. ملخص المعاناة الفعلية</h3>
      {suffering.length===0 ? <p>لا توجد مشكلات جوهرية فوق 70%.</p> : suffering.map((r:any)=><p key={r.point}>• <b>{r.point} {r.score}% (خام {r.raw} / 12):</b> تعاني من {r.point} بشكل يعطل يومك.</p>)}
      <h3 style={{color:PRIMARY}}>2. تقرير المزايا</h3>
      {strengths.map((r:any)=><p key={r.point}>• <b>{r.point} {r.score}%:</b> نقطة قوة لديك.</p>)}
      <h3 style={{color:PRIMARY}}>3. التأثير المتبادل</h3>
      <p>• إذا كان التعاطف عالي والمثابرة عالية مع ضعف تقدير الذات، فأنت تجتهد كثيراً لكن تشعر أنك غير كافٍ فيزيد القلق.</p>
      <p>• إذا كان التعاطف عالي والحزم منخفض، فأنت تتحمل مشاكل الآخرين وتنسى نفسك فيزيد الإجهاد.</p>
      <p>• إذا كان التخطيط منخفض والقلق مرتفع، فغياب الخطة يزيد الشعور بالفوضى.</p>
      <p>• إذا كان النوم مضطرب والتركيز منخفض، فقلة النوم تضعف الذاكرة واتخاذ القرار.</p>
      <h3 style={{color:PRIMARY}}>4. الجذر</h3>
      <p>أقل 3 نقاط في العقل والشخصية هي سبب تضخم المشكلات. عندما تضعف {[...results].filter(r=>r.axis!=="المشكلات الجوهرية").sort((a,b)=>a.score-b.score).slice(0,3).map(r=>r.point).join(" و ")}، تزداد المشكلات الجوهرية.</p>
      <h3 style={{color:PRIMARY}}>5. خطة علاج 4 أسابيع</h3>
      <p><b>الأسبوع 1 - إيقاف النزيف:</b> راقب أفكارك 10 دقائق يومياً + تنظيم النوم. المشكلة: {top3[0]?.point}</p>
      <p><b>الأسبوع 2 - بناء القوة:</b> قل لا مرة يومياً + 3 إنجازات يومية. المشكلة: {top3[1]?.point}</p>
      <p><b>الأسبوع 3 - مواجهة الجذر:</b> التعرض التدريجي للمشكلة الأعلى. المشكلة: {top3[2]?.point}</p>
      <p><b>الأسبوع 4 - التثبيت:</b> مراجعة وقياس جديد.</p>
      <h3 style={{color:PRIMARY}}>6. الرسوم البيانية - 3 محاور</h3>
      {AXES.map(ax=><div key={ax.name}><h4>{ax.name}</h4>{results.filter(r=>r.axis===ax.name).map((r:any)=><div key={r.point} style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}><span style={{width:130}}>{r.point}</span><div style={{flex:1,background:"#EEE",borderRadius:6,overflow:"hidden"}}><div style={{width:`${r.score}%`,background:statusOf(r.score).c,height:18}}></div></div><span>{r.score}% {statusOf(r.score).t}</span></div>)}</div>)}
      <h3 style={{color:PRIMARY}}>7. التحليل الفسيولوجي</h3>{physio.map((p,i)=><p key={i}>• {p}</p>)}
      <h3 style={{color:PRIMARY}}>8. التغذية المساعدة</h3>
      {top3.map((r:any)=><p key={r.point}>• <b>{r.point}:</b> {NUTRITION[r.point] || "خضار ورقي، مياه، ماغنسيوم، نوم كافي"}</p>)}
      <p style={{fontSize:13}}>إرشاد عام وليس وصفة طبية، استشر طبيبك.</p>
      <h3 style={{color:PRIMARY}}>9. أعلى 3 مشكلات</h3>{top3.map((r:any)=><p key={r.point}>• {r.point} - {r.score}% - {statusOf(r.score).t}</p>)}
      <h3 style={{color:PRIMARY}}>10. خلاصة وتوصية المعالج</h3>
      <p>الأولوية ليست وضع تشخيص من هذه النسب، بل التحقق من مصدر القياس وفهم السلوك في سياقه الطبيعي. يوصى بتنفيذ خطة الدعم الأربعة أسابيع بالتوازي مع التقييم المتخصص، وتوثيق ثلاثة مؤشرات فقط بصورة أسبوعية: (1) إكمال نشاط قصير، (2) اتباع تعليمات من خطوتين، (3) الانتقال بين نشاطين مع دعم مناسب. تُراجع الخطة بعد أربعة أسابيع بناءً على الملاحظة الفعلية لا على الانطباعات العامة.</p>
      <p><b>تنبيه مهني:</b> هذا التقرير إرشادي أولي مبني حصراً على البيانات المقدمة، ولا يمثل تشخيصاً طبياً أو نفسياً، ولا يثبت وجود اضطراب طيف التوحد أو الوسواس أو الاكتئاب أو الصدمة أو أي اضطراب آخر.</p>
      <textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="توصية المعالج..." style={{width:"100%",height:100,padding:10,borderRadius:8,fontSize:16}} />
      <p style={{textAlign:"center",color:PRIMARY,marginTop:20}}>العلاج بالتفكير - منهج تغيير | Dr Mohamed Fathy</p>
    </div>
  }
  if(view==="thanks"){
    return <div dir="rtl" style={{maxWidth:700,margin:"auto",padding:20,fontFamily:"sans-serif",textAlign:"center",background:BG,minHeight:"100vh"}}>
      <img src="/cover.jpg" alt="العلاج بالتفكير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
      <div style={{background:PRIMARY,color:"#fff",padding:20,borderRadius:12,marginTop:10,borderBottom:`4px solid ${GOLD}`}}><h2 style={{margin:0}}>شكراً لك يا {form.name}!</h2><p style={{margin:0}}>أنجزت 45 نقطة - 135 سؤال بصدق وشجاعة</p></div>
      <div style={{background:"#fff",border:`1px solid ${GOLD}`,padding:20,borderRadius:12,marginTop:20}}>
        <h3 style={{color:PRIMARY}}>أنت عملت أهم خطوة في رحلة التغيير</h3>
        <p>مجرد إنك واجهت أفكارك وجاوبت بصدق، ده معناه إن عقلك بدأ يتغير فعلاً.</p>
        {!emailSent ? <button onClick={sendEmail} disabled={sending} style={{padding:14,background:PRIMARY,color:"#fff",border:"none",borderRadius:10,width:"100%",fontSize:16}}>{sending ? "جاري الإرسال..." : "إرسال تقريري للدكتور"}</button> : <p style={{color:"#16a34a",fontWeight:"bold"}}>تم إرسال تقريرك بنجاح إلى الدكتور محمد فتحي</p>}
        <button onClick={()=>{setSelected(null); setView("home"); setStep(0); setAnswers([]);}} style={{padding:12,background:"#fff",border:`1px solid ${PRIMARY}`,borderRadius:10,width:"100%",marginTop:10,fontSize:16}}>العودة للرئيسية</button>
      </div>
    </div>
  }
  if(view==="test"){
    const point = ALL_POINTS[step];
    const qIndex = answers.length % 3;
    const currentQ = point.qs[qIndex];
    return <div dir="rtl" style={{maxWidth:700,margin:"auto",padding:20,fontFamily:"sans-serif",background:BG,minHeight:"100vh"}}>
      <img src="/cover.jpg" alt="العلاج بالتفكير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
      <p style={{marginTop:16}}>النقطة {step+1} من 45 - {point.axis} - {point.point} - السؤال {qIndex+1} من 3</p>
      <div style={{background:"#E5DCC8",height:10,borderRadius:5}}><div style={{width:`${((step)/45)*100}%`,background:PRIMARY,height:10,borderRadius:5}}></div></div>
      <div style={{background:"#fff",border:"1px solid #E5DCC8",padding:20,borderRadius:12,marginTop:20}}>
        <h3 style={{fontSize:18,lineHeight:1.6}}>{currentQ}</h3>
        {LABELS.map((l,i)=><button key={l} onClick={()=>{
          const na=[...answers,i+1]; setAnswers(na); if(na.length%3===0){ if(step+1>=45){ save(); setView("thanks"); } else setStep(step+1); }
        }} style={{display:"block",width:"100%",padding:14,marginBottom:8,borderRadius:8,border:"1px solid #D1CFC7",background:"#fff",cursor:"pointer",fontSize:16,textAlign:"right"}}>{i+1} - {l}</button>)}
      </div>
    </div>
  }
  return <div dir="rtl" style={{maxWidth:700,margin:"auto",padding:20,fontFamily:"sans-serif",background:BG,minHeight:"100vh"}}>
    <img src="/cover.jpg" alt="العلاج بالتفكير - منهج تغيير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
    <div style={{background:PRIMARY,color:"#fff",padding:12,borderRadius:12,textAlign:"center",marginTop:10,borderBottom:`4px solid ${GOLD}`}}><h2 style={{margin:0}}>Dr Mohamed Fathy</h2><p style={{margin:0,fontSize:14}}>الباحث والخبير الإداري في مهارات التطوير بالعلاج بالتفكير</p></div>
    <h1 style={{textAlign:"center",margin:"12px 0 4px",color:PRIMARY}}>العلاج بالتفكير - منهج تغيير</h1>
    <p style={{textAlign:"center",marginTop:0,color:"#5A5A5A"}}>من فوضى الأفكار.. لهدوء العقل - 135 سؤال / 45 نقطة / 3 محاور</p>
    <div style={{display:"flex",flexDirection:"column",gap:12,background:"#fff",padding:16,borderRadius:12,border:"1px solid #E5DCC8"}}>
      <div><label style={labelStyle}>اسم العميل *</label><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} style={inputStyle} /></div>
      <div><label style={labelStyle}>السن *</label><input value={form.age} onChange={e=>setForm({...form,age:e.target.value})} style={inputStyle} /></div>
      <div><label style={labelStyle}>الوزن بالكيلو *</label><input value={form.weight} onChange={e=>setForm({...form,weight:e.target.value})} style={inputStyle} /></div>
      <div><label style={labelStyle}>الطول بالسم *</label><input value={form.height} onChange={e=>setForm({...form,height:e.target.value})} style={inputStyle} />{bmi && <p>BMI: {bmi} - {bmiText}</p>}</div>
      <div><label style={labelStyle}>عدد ساعات النوم *</label><input value={form.sleep} onChange={e=>setForm({...form,sleep:e.target.value})} style={inputStyle} /></div>
      <div><label style={labelStyle}>تمارس رياضة؟</label><select value={form.sport} onChange={e=>setForm({...form,sport:e.target.value})} style={inputStyle}><option>نعم</option><option>لا</option></select></div>
      <div><label style={labelStyle}>هل تدخن؟</label><select value={form.smoking} onChange={e=>setForm({...form,smoking:e.target.value})} style={inputStyle}><option>لا</option><option>نعم</option></select></div>
      <div><label style={labelStyle}>الكافيين</label><select value={form.caffeine} onChange={e=>setForm({...form,caffeine:e.target.value})} style={inputStyle}><option>عالي</option><option>متوسط</option><option>منخفض</option><option>لا يوجد</option></select></div>
      <div><label style={labelStyle}>الإقبال على السكريات</label><select value={form.sugar} onChange={e=>setForm({...form,sugar:e.target.value})} style={inputStyle}><option>عالي</option><option>متوسط</option><option>منخفض</option></select></div>
      <button onClick={()=>{const err=validateForm(); if(err) alert(err); else { setSelected(null); setStep(0); setAnswers([]); setEmailSent(false); setView("test"); }}} style={{padding:14,background:PRIMARY,color:"#fff",border:"none",borderRadius:10,fontSize:16}}>ابدأ تقييماً جديداً</button>
      <button onClick={()=>setView("pin")} style={{padding:12,background:"#fff",border:`1px solid ${PRIMARY}`,borderRadius:10,fontSize:16,color:PRIMARY}}>لوحة التحكم</button>
    </div>
    <p style={{textAlign:"center",marginTop:20,color:"#666"}}>العلاج بالتفكير - منهج تغيير | Dr Mohamed Fathy</p>
  </div>
}
