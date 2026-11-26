"use client";
import { useState, useMemo } from "react";
const DOCTOR_EMAIL = "drmohamed84@gmail.com";
const DOCTOR_PIN = "1234"; // غير الرقم ده للرقم اللي انت عايزه للوحة التحكم

// ===== مقياس الكبار - 45 نقطة =====
const ADULT_AXES = [
  { name: "قياس العقل", points: ["التركيز","الذاكرة العاملة","المرونة المعرفية","التفكير النقدي","حل المشكلات","اتخاذ القرار","التشوهات المعرفية","التفكير الكارثي","التعميم","التخطيط","التنظيم","سرعة المعالجة","الإبداع","التفكير التحليلي","الوعي المعرفي"] },
  { name: "الشخصية", points: ["الانفتاح","الضمير والانضباط","الانبساط","المقبولية","الثبات الانفعالي","الثقة بالنفس","الحزم","التعاطف","المسؤولية","المثابرة","التكيف","القيادة","التواصل","القيم","الاستقلالية"] },
  { name: "المشكلات الجوهرية", points: ["القلق","الاكتئاب","الغضب","الخوف","الإجهاد","التسويف","ضعف تقدير الذات","العلاقات","النوم","الشعور بالذنب","الوسواس","الصدمة","الإدمان السلوكي","فقدان المعنى","جلد الذات"] },
];
const ADULT_POINTS: {axis:string, point:string, qs:string[]}[] = [];
ADULT_AXES.forEach(a => a.points.forEach(p => {
  ADULT_POINTS.push({ axis: a.name, point: p, qs: [
    `هل تشعر أن ${p} يعطّل يومك ويؤثر على تركيزك؟`,
    `هل تجد صعوبة متكررة بسبب ${p} في عملك أو علاقاتك؟`,
    `هل تفكر كثيراً في ${p} ولا تستطيع إيقاف هذا التفكير؟`
  ]});
}));

// ===== مقياس الأطفال - 10 صفات × 3 أسئلة = 30 سؤال - بدون نسب، درجة خام فقط =====
const CHILD_TRAITS = [
  { name:"طيف التوحد", qs:["هل يتجنب الطفل التواصل البصري ولا ينظر في عين من يكلمه؟","هل يصعب على الطفل فهم مشاعر الآخرين أو التعبير عن مشاعره؟","هل يتمسك الطفل بروتين معين وينزعج جداً إذا تغير؟"] },
  { name:"الصدق / الكذب", qs:["هل يكذب الطفل ليخرج من مشكلة أو عقاب؟","هل يختلق قصصاً لم تحدث ليجذب الانتباه؟","هل ينكر ما فعله حتى لو كان واضحاً؟"] },
  { name:"الميول العدوانية", qs:["هل يضرب الطفل زملاءه أو إخوته عند الغضب؟","هل يكسر أشياءه أو أشياء الآخرين عند الانفعال؟","هل يستمتع بإيذاء الآخرين أو إخافتهم؟"] },
  { name:"العاطفية", qs:["هل يتأثر الطفل بسرعة ويبكي لأسباب بسيطة؟","هل يحتاج الطفل لحضن واهتمام مستمر ليشعر بالأمان؟","هل يحزن طويلاً إذا شعر أن أحداً لا يحبه؟"] },
  { name:"الشراسة / الاندفاع", qs:["هل يرد الطفل بعنف قبل أن يفكر في العواقب؟","هل يصرخ أو يهاجم بمجرد أن يُستفز؟","هل يصعب عليه انتظار دوره أو التحكم في نفسه؟"] },
  { name:"الانطوائية", qs:["هل يفضل الطفل اللعب وحده عن اللعب مع الأطفال؟","هل يخجل من الكلام مع الغرباء أو في المدرسة؟","هل يبتعد عن المناسبات والتجمعات؟"] },
  { name:"العناد", qs:["هل يرفض الطفل تنفيذ ما يُطلب منه حتى لو كان بسيطاً؟","هل يصر على رأيه حتى لو كان خاطئاً؟","هل يتحدى الأوامر ويقول لا دائماً؟"] },
  { name:"الكسل / الدافعية", qs:["هل يتهرب الطفل من الواجب والمذاكرة؟","هل يحتاج لضغط مستمر ليبدأ أي عمل؟","هل يمل بسرعة ويترك ما بدأه؟"] },
  { name:"فرط الحركة", qs:["هل لا يستطيع الطفل الجلوس ساكناً لفترة قصيرة؟","هل يتحرك كثيراً ويتسلق ويجري حتى في الأماكن الهادئة؟","هل يتشتت بسرعة ولا يكمل نشاطاً واحداً؟"] },
  { name:"التحصيل الدراسي والفهم والمذاكرة", qs:["هل يصعب على الطفل فهم الشرح من أول مرة؟","هل ينسى ما ذاكره بسرعة؟","هل درجاته أقل من قدراته الحقيقية؟"] },
];
const LABELS = ["أبدا","نادرا","أحيانا","غالبا","دائما"];
// الكبار فقط: تحويل الدرجة الخام لنسبة إرشادية، الأطفال: لا نسب
function adultScore(sum:number){ return Math.round((sum/12)*100); }
function adultStatus(s:number){ return s<40 ? {t:"سليم", c:"#16a34a"} : s<70 ? {t:"يحتاج انتباه", c:"#eab308"} : {t:"مشكلة جوهرية", c:"#dc2626"}; }
// الطفل: درجة خام 0-12 فقط، بدون نسبة
function childLevel(raw:number){ return raw<=3 ? {t:"منخفض", c:"#16a34a", desc:"مؤشر منخفض - لا يوجد قلق خاص في هذه الصفة حسب ملاحظة المجيب."} : raw<=7 ? {t:"متوسط", c:"#eab308", desc:"مؤشر متوسط - يحتاج ملاحظة ومتابعة، وليس حكماً نهائياً."} : {t:"مرتفع", c:"#dc2626", desc:"مؤشر مرتفع - يحتاج تقييم متخصص ومتابعة، وليس تشخيصاً."}; }
function ageMonths(dob:string){ if(!dob) return ""; const d=new Date(dob); const n=new Date(); let m=(n.getFullYear()-d.getFullYear())*12+(n.getMonth()-d.getMonth()); if(n.getDate()<d.getDate()) m--; return m; }
const inputStyle = {padding:12,borderRadius:8,border:"1px solid #ccc",fontSize:16,width:"100%",boxSizing:"border-box" as const};
const labelStyle = {fontWeight:"bold" as const, fontSize:14, marginBottom:2, display:"block" as const};

export default function Home(){
  const [view,setView] = useState<"home"|"test"|"thanks"|"report"|"dash"|"pin">("home");
  const [mode,setMode] = useState<"adult"|"child">("adult");
  const [form,setForm] = useState({name:"",gender:"ذكر",dob:"",age:"",weight:"",height:"",sleep:"",sport:"نعم",smoking:"لا",caffeine:"متوسط",sugar:"متوسط",respondent:"الأم",respondentOther:"",school:"",examples:""});
  const [step,setStep] = useState(0);
  const [answers,setAnswers] = useState<number[]>([]);
  const [note,setNote] = useState("");
  const [emailSent,setEmailSent] = useState(false);
  const [sending,setSending] = useState(false);
  const [selected,setSelected] = useState<any>(null);
  const [pinInput,setPinInput] = useState("");
  const [pinOk,setPinOk] = useState(false);
  const months = ageMonths(form.dob);
  const bmi = form.weight && form.height ? (Number(form.weight)/Math.pow(Number(form.height)/100,2)).toFixed(1) : "";
  const bmiText = !bmi ? "" : Number(bmi)<18.5 ? "نحافة" : Number(bmi)<25 ? "طبيعي" : Number(bmi)<30 ? "زيادة وزن" : "سمنة";
  const isChild = selected ? selected.mode==="child" : mode==="child";
  const totalPoints = isChild ? 10 : 45;
  const totalQs = isChild ? 30 : 135;
  const results = useMemo(()=>{
    if(selected) return selected.results || [];
    if(isChild){
      if(answers.length<30) return [];
      return CHILD_TRAITS.map((t,i)=>{ const sum = answers.slice(i*3,i*3+3).reduce((a,b)=>a+b,0); return {axis:"مقياس الطفل", point:t.name, raw:sum, score:sum}; });
    } else {
      if(answers.length<135) return [];
      const out:any[]=[];
      ADULT_POINTS.forEach((p,i)=>{ const sum = answers.slice(i*3,i*3+3).reduce((a,b)=>a+b,0); out.push({...p, raw:sum, score: adultScore(sum)}); });
      return out;
    }
  },[answers,selected,isChild]);
  const top3 = [...results].sort((a,b)=>b.score-a.score).slice(0,3);
  const displayForm:any = selected ? selected.form : form;
  const displayBmi = selected ? selected.bmi : bmi;
  const displayMonths = selected ? selected.months : months;
  const displayMode = selected ? selected.mode : mode;
  function save(){
    const saved = JSON.parse(localStorage.getItem("tafkir")||"[]");
    let tempResults:any[]=[];
    if(mode==="child"){
      tempResults = CHILD_TRAITS.map((t,i)=>{ const sum = answers.slice(i*3,i*3+3).reduce((a,b)=>a+b,0); return {axis:"مقياس الطفل", point:t.name, raw:sum, score:sum}; });
    } else {
      ADULT_POINTS.forEach((p,i)=>{ const sum = answers.slice(i*3,i*3+3).reduce((a,b)=>a+b,0); tempResults.push({...p, raw:sum, score: adultScore(sum)}); });
    }
    saved.push({mode, form:{...form, respondent: form.respondent==="أخرى" ? form.respondentOther : form.respondent}, months, bmi, date:new Date().toLocaleDateString("ar-EG"), results:tempResults, top3:[...tempResults].sort((a,b)=>b.score-a.score).slice(0,3)});
    localStorage.setItem("tafkir", JSON.stringify(saved));
  }
  function validateForm(){
    if(!form.name.trim()) return "من فضلك اكتب الاسم";
    if(mode==="child"){
      if(!form.dob) return "من فضلك اختر تاريخ ميلاد الطفل";
      if(!form.weight.trim()) return "من فضلك اكتب وزن الطفل بالكيلو";
      if(!form.height.trim()) return "من فضلك اكتب طول الطفل بالسم";
      if(!form.sleep.trim()) return "من فضلك اكتب عدد ساعات نوم الطفل";
    } else {
      if(!form.age.trim()) return "من فضلك اكتب السن";
      if(!form.weight.trim()) return "من فضلك اكتب الوزن بالكيلو";
      if(!form.height.trim()) return "من فضلك اكتب الطول بالسم";
      if(!form.sleep.trim()) return "من فضلك اكتب عدد ساعات النوم";
    }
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
    const summary = `تقرير ${mode==="child"?"طفل":"بالغ"} - ${form.name}\n${results.map(r=> isChild ? `${r.point}: درجة خام ${r.raw} / 12 - ${childLevel(r.raw).t}` : `${r.point}: ${r.score}%`).join("\n")}`;
    try{
      const res = await fetch("/api/send",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:DOCTOR_EMAIL,name:form.name,summary,results,top3})});
      if(res.ok) setEmailSent(true);
      else { window.location.href = `mailto:${DOCTOR_EMAIL}?subject=${encodeURIComponent("تقرير - "+form.name)}&body=${encodeURIComponent(summary)}`; setEmailSent(true); }
    }catch{ window.location.href = `mailto:${DOCTOR_EMAIL}?subject=${encodeURIComponent("تقرير - "+form.name)}&body=${encodeURIComponent(summary)}`; setEmailSent(true); }
    setSending(false);
  }
  if(view==="pin"){
    return <div dir="rtl" style={{maxWidth:400,margin:"auto",padding:20,fontFamily:"sans-serif",textAlign:"center"}}>
      <img src="/cover.jpg" alt="العلاج بالتفكير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
      <h2>لوحة التحكم - للدكتور فقط</h2><p>أدخل الرقم السري لعرض التقارير</p>
      <input type="password" inputMode="numeric" value={pinInput} onChange={e=>setPinInput(e.target.value)} placeholder="الرقم السري" style={inputStyle} />
      <button onClick={()=>{ if(pinInput===DOCTOR_PIN){ setPinOk(true); setView("dash"); } else alert("الرقم السري غير صحيح"); }} style={{padding:12,background:"#0f766e",color:"#fff",border:"none",borderRadius:8,width:"100%",marginTop:10}}>دخول</button>
      <button onClick={()=>setView("home")} style={{padding:12,background:"#fff",border:"1px solid #ccc",borderRadius:8,width:"100%",marginTop:8}}>رجوع</button>
    </div>
  }
  if(view==="dash"){
    if(!pinOk) { setView("pin"); return null; }
    const saved = typeof window!=="undefined" ? JSON.parse(localStorage.getItem("tafkir")||"[]") : [];
    return <div dir="rtl" style={{maxWidth:820,margin:"auto",padding:20,fontFamily:"sans-serif"}}>
      <img src="/cover.jpg" alt="العلاج بالتفكير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
      <h2>لوحة التحكم - Dr Mohamed Fathy</h2><button onClick={()=>{setSelected(null); setView("home");}}>رجوع</button>
      {saved.length===0 && <p>لا توجد تقارير بعد.</p>}
      {saved.map((s:any,i:number)=><div key={i} style={{border:"1px solid #ddd",padding:12,margin:10,borderRadius:10}}>
        <b>{s.form.name}</b> - {s.mode==="child" ? "طفل" : "بالغ"} - {s.mode==="child" ? `${s.months} شهر` : `${s.form.age} سنة`} - BMI {s.bmi} - {s.date}
        {s.mode==="child" && <><br/>من قام بالإجابة: <b>{s.form.respondent}</b></>}
        <br/>{s.mode==="child" ? `أعلى درجة خام: ${s.top3?.[0]?.point} ${s.top3?.[0]?.raw} / 12` : `أعلى مؤشر: ${s.top3?.[0]?.point} ${s.top3?.[0]?.score}%`}
        <div style={{display:"flex",gap:8,marginTop:8}}>
          <button onClick={()=>{setSelected(s); setView("report");}} style={{padding:10,background:"#0f766e",color:"#fff",border:"none",borderRadius:8,flex:1}}>عرض التقرير</button>
          <button onClick={()=>{ const txt = `تقرير ${s.form.name}\n${s.results.map((r:any)=> s.mode==="child" ? `${r.point}: ${r.raw} / 12` : `${r.point}: ${r.score}%`).join("\n")}`; window.location.href = `mailto:${DOCTOR_EMAIL}?subject=${encodeURIComponent("تقرير "+s.form.name)}&body=${encodeURIComponent(txt)}`; }} style={{padding:10,background:"#fff",border:"1px solid #0f766e",borderRadius:8,flex:1}}>إرسال</button>
          <button onClick={()=>deleteReport(i)} style={{padding:10,background:"#dc2626",color:"#fff",border:"none",borderRadius:8}}>حذف</button>
        </div>
      </div>)}
    </div>
  }
  if(view==="report"){
    const isChildReport = displayMode==="child";
    return <div dir="rtl" style={{maxWidth:850,margin:"auto",padding:20,fontFamily:"sans-serif",background:"#fff"}}>
      <img src="/cover.jpg" alt="العلاج بالتفكير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
      <div style={{background:"#0f766e",color:"#fff",padding:16,borderRadius:12,textAlign:"center",marginTop:10}}><h2 style={{margin:0}}>{isChildReport ? "تقرير طفل - العلاج بالتفكير" : "تقرير بالغ - العلاج بالتفكير"}</h2><p style={{margin:0}}>Dr Mohamed Fathy</p></div>
      <div style={{background:"#f8fafc",border:"1px solid #e2e8f0",padding:14,borderRadius:10,marginTop:12}}>
        <p><b>الاسم:</b> {displayForm.name} | <b>النوع:</b> {isChildReport ? "طفل" : "بالغ"} | {isChildReport ? <><b>الجنس:</b> {displayForm.gender} | <b>تاريخ الميلاد:</b> {displayForm.dob} | <b>العمر:</b> {displayMonths} شهر | <b>من قام بالإجابة:</b> {displayForm.respondent}</> : <><b>السن:</b> {displayForm.age}</>} | <b>الطول:</b> {displayForm.height} سم | <b>الوزن:</b> {displayForm.weight} كجم | <b>BMI:</b> {displayBmi} | <b>النوم:</b> {displayForm.sleep} ساعات</p>
        <p><b>تمارس رياضة؟</b> {displayForm.sport} | <b>هل تدخن؟ / هل يوجد تدخين في محيط الطفل؟</b> {displayForm.smoking} | <b>الكافيين:</b> {displayForm.caffeine} | <b>الإقبال على السكريات:</b> {displayForm.sugar} | <b>المدرسة:</b> {displayForm.school || "غير مسجل"}</p>
        <p><b>الأداة:</b> {isChildReport ? "مقياس الأطفال - 30 سؤال / 10 صفات / 3 أسئلة لكل صفة - الدرجة الخام 0-12 لكل صفة، لا توجد نسب مئوية، التفسير وصفي فقط" : "مقياس الكبار - 135 سؤال / 45 نقطة / 3 أسئلة لكل نقطة - الدرجة الخام 0-12، ثم نسبة إرشادية (الدرجة / 12 × 100)"}</p>
      </div>
      <button onClick={()=>window.print()} style={{background:"#0f766e",color:"#fff",padding:12,border:"none",borderRadius:8,marginTop:12}}>طباعة / حفظ PDF</button>
      <button onClick={()=>{setSelected(null); setView("dash");}} style={{marginRight:10,padding:12}}>لوحة التحكم</button>
      {isChildReport ? <>
        <h3>تحليل شخصية الطفل - 10 صفات - درجة خام بدون نسب</h3>
        {results.map((r:any)=>{ const lvl = childLevel(r.raw); return <div key={r.point} style={{border:"1px solid #eee",padding:12,borderRadius:10,marginBottom:10}}><b>{r.point} - درجة خام {r.raw} / 12 - {lvl.t}</b><br/><span>{lvl.desc}</span><br/><div style={{background:"#eee",height:10,borderRadius:5,marginTop:6}}><div style={{width:`${(r.raw/12)*100}%`,background:lvl.c,height:10,borderRadius:5}}></div></div></div> })}
        <h3>كيف تتصرف مع الطفل؟</h3>
        <p>• <b>عنيد:</b> خيّره بين خيارين بدل الأمر المباشر.</p>
        <p>• <b>حركي:</b> قسّم المذاكرة 15 دقيقة + 5 دقائق حركة.</p>
        <p>• <b>انطوائي:</b> ابدأ بصديق واحد ولعب جماعي صغير.</p>
        <p>• <b>كسول:</b> ابدأ بأسهل واجب، كافئ الإنجاز الصغير فوراً.</p>
        <p>• <b>عاطفي:</b> اعترف بمشاعره قبل النصيحة.</p>
        <p>• <b>عدواني / شرس:</b> أوقف السلوك بهدوء، علّمه يقول "أنا غضبان" بدل الضرب.</p>
        <h3>أمثلة السلوك المسجلة</h3><p>{displayForm.examples || "لم يتم تسجيل أمثلة محددة."}</p>
        <h3>خطة 4 أسابيع</h3>
        <p>الأسبوع 1: إيقاف النزيف - تنظيم النوم والمذاكرة - الأعلى: {top3[0]?.point} ({top3[0]?.raw} / 12)</p>
        <p>الأسبوع 2: بناء القوة - 3 إنجازات يومية صغيرة - الثاني: {top3[1]?.point}</p>
        <p>الأسبوع 3: مواجهة الجذر - تدريب تدريجي - الثالث: {top3[2]?.point}</p>
        <p>الأسبوع 4: تثبيت ومراجعة بالمؤشرات الثلاثة: (1) إكمال نشاط قصير (2) اتباع تعليمات من خطوتين (3) الانتقال بين نشاطين مع دعم</p>
      </> : <>
        <h3>ملخص المعاناة</h3>{results.filter(r=>r.score>=70).map((r:any)=><p key={r.point}>• <b>{r.point} {r.score}% (خام {r.raw} / 12):</b> تعاني من {r.point} بشكل يعطل يومك.</p>)}
        <h3>نقاط القوة</h3>{results.filter(r=>r.score<40).map((r:any)=><p key={r.point}>• <b>{r.point} {r.score}%:</b> نقطة قوة لديك.</p>)}
        <h3>الرسوم البيانية - الكبار</h3>
        {ADULT_AXES.map(ax=><div key={ax.name}><h4>{ax.name}</h4>{results.filter(r=>r.axis===ax.name).map((r:any)=><div key={r.point} style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}><span style={{width:130}}>{r.point}</span><div style={{flex:1,background:"#eee",borderRadius:6,overflow:"hidden"}}><div style={{width:`${r.score}%`,background:adultStatus(r.score).c,height:18}}></div></div><span>{r.score}%</span></div>)}</div>)}
        <h3>خطة 4 أسابيع</h3><p>أسبوع 1 إيقاف النزيف - أسبوع 2 بناء القوة - أسبوع 3 مواجهة الجذر - أسبوع 4 تثبيت</p>
      </>}
      <h3>خلاصة وتوصية المعالج</h3>
      <p>الأولوية ليست وضع تشخيص من هذه النسب، بل التحقق من مصدر القياس وفهم السلوك في سياقه الطبيعي. يوصى بتنفيذ خطة الدعم الأربعة أسابيع بالتوازي مع التقييم المتخصص، وتوثيق ثلاثة مؤشرات فقط بصورة أسبوعية: (1) إكمال نشاط قصير، (2) اتباع تعليمات من خطوتين، (3) الانتقال بين نشاطين مع دعم مناسب. تُراجع الخطة بعد أربعة أسابيع بناءً على الملاحظة الفعلية لا على الانطباعات العامة.</p>
      <p><b>تنبيه مهني:</b> هذا التقرير إرشادي أولي مبني حصراً على البيانات المقدمة، ولا يمثل تشخيصاً طبياً أو نفسياً، ولا يثبت وجود اضطراب طيف التوحد أو الوسواس أو الاكتئاب أو الصدمة أو أي اضطراب آخر. لا تُعد النسب المذكورة درجات معيارية ما لم تُحدد الأداة وإجراءات التصحيح والتحقق منها.</p>
      <textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="توصية المعالج..." style={{width:"100%",height:100,padding:10,borderRadius:8,fontSize:16}} />
      <p style={{textAlign:"center",color:"#0f766e",marginTop:20}}>العلاج بالتفكير - منهج تغيير | Dr Mohamed Fathy</p>
    </div>
  }
  if(view==="thanks"){
    return <div dir="rtl" style={{maxWidth:700,margin:"auto",padding:20,fontFamily:"sans-serif",textAlign:"center"}}>
      <img src="/cover.jpg" alt="العلاج بالتفكير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
      <div style={{background:"#0f766e",color:"#fff",padding:20,borderRadius:12,marginTop:10}}><h2 style={{margin:0}}>شكراً لك يا {form.name}!</h2><p style={{margin:0}}>تم إكمال {totalQs} سؤال - {mode==="child" ? "مقياس الأطفال" : "مقياس الكبار"}</p></div>
      <div style={{background:"#f0fdfa",border:"1px solid #0f766e",padding:20,borderRadius:12,marginTop:20}}>
        <p>تم استلام الإجابات بنجاح. هذا التقييم إرشادي أولي وليس تشخيصاً، وسيتواصل الدكتور محمد فتحي معكم.</p>
        {!emailSent ? <button onClick={sendEmail} disabled={sending} style={{padding:14,background:"#0f766e",color:"#fff",border:"none",borderRadius:10,width:"100%",fontSize:16}}>{sending ? "جاري الإرسال..." : "إرسال التقرير للدكتور"}</button> : <p style={{color:"#16a34a",fontWeight:"bold"}}>تم إرسال التقرير إلى الدكتور</p>}
        <button onClick={()=>{setSelected(null); setView("home"); setStep(0); setAnswers([]);}} style={{padding:12,background:"#fff",border:"1px solid #0f766e",borderRadius:10,width:"100%",marginTop:10}}>العودة للرئيسية</button>
      </div>
    </div>
  }
  if(view==="test"){
    let currentQ = "";
    let label = "";
    if(isChild){
      const trait = CHILD_TRAITS[step];
      const qIdx = answers.length % 3;
      currentQ = trait.qs[qIdx];
      label = `الصفة ${step+1} من 10 - ${trait.name} - السؤال ${qIdx+1} من 3 - المجيب: ${form.respondent}`;
    } else {
      const point = ADULT_POINTS[step];
      const qIdx = answers.length % 3;
      currentQ = point.qs[qIdx];
      label = `النقطة ${step+1} من 45 - ${point.axis} - ${point.point} - السؤال ${qIdx+1} من 3`;
    }
    return <div dir="rtl" style={{maxWidth:700,margin:"auto",padding:20,fontFamily:"sans-serif"}}>
      <img src="/cover.jpg" alt="العلاج بالتفكير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
      <p style={{marginTop:16}}>{label}</p>
      <p style={{fontSize:14,color:"#666"}}>{isChild ? `الطفل: ${form.name} - ${months} شهر` : `الاسم: ${form.name}`}</p>
      <div style={{background:"#eee",height:10,borderRadius:5}}><div style={{width:`${((step)/totalPoints)*100}%`,background:"#0f766e",height:10,borderRadius:5}}></div></div>
      <div style={{background:"#fff",border:"1px solid #eee",padding:20,borderRadius:12,marginTop:20}}>
        <h3 style={{fontSize:18, lineHeight:1.6}}>{currentQ}</h3>
        <p style={{fontSize:14,color:"#666"}}>اختر إجابة واحدة حسب ملاحظتك في آخر شهر:</p>
        {LABELS.map((l,i)=><button key={l} onClick={()=>{
          const na=[...answers,i+1]; setAnswers(na);
          if(na.length%3===0){
            if(step+1>=totalPoints){ save(); setView("thanks"); } else setStep(step+1);
          }
        }} style={{display:"block",width:"100%",padding:14,marginBottom:8,borderRadius:8,border:"1px solid #ddd",background:"#fff",cursor:"pointer",fontSize:16,textAlign:"right"}}>{i+1} - {l}</button>)}
      </div>
    </div>
  }
  return <div dir="rtl" style={{maxWidth:700,margin:"auto",padding:20,fontFamily:"sans-serif"}}>
    <img src="/cover.jpg" alt="العلاج بالتفكير" style={{width:"100%",height:"auto",display:"block",borderRadius:12}} />
    <div style={{background:"#0f766e",color:"#fff",padding:12,borderRadius:12,textAlign:"center",marginTop:10}}><h2 style={{margin:0}}>Dr Mohamed Fathy</h2><p style={{margin:0,fontSize:14}}>العلاج بالتفكير - منهج تغيير</p></div>
    <div style={{display:"flex",gap:8,marginTop:12}}>
      <button onClick={()=>{setMode("adult"); setSelected(null);}} style={{flex:1,padding:12,background:mode==="adult"?"#0f766e":"#fff",color:mode==="adult"?"#fff":"#000",border:"1px solid #0f766e",borderRadius:10,fontSize:16}}>مقياس الكبار - 135 سؤال</button>
      <button onClick={()=>{setMode("child"); setSelected(null);}} style={{flex:1,padding:12,background:mode==="child"?"#0f766e":"#fff",color:mode==="child"?"#fff":"#000",border:"1px solid #0f766e",borderRadius:10,fontSize:16}}>مقياس الأطفال - 30 سؤال</button>
    </div>
    <h1 style={{textAlign:"center",margin:"12px 0 4px"}}>{mode==="child" ? "تقييم الطفل" : "تقييم البالغ"}</h1>
    <div style={{display:"flex",flexDirection:"column",gap:12}}>
      <div><label style={labelStyle}>{mode==="child" ? "اسم الطفل *" : "اسم العميل *"}</label><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} style={inputStyle} /></div>
      {mode==="child" ? <>
        <div><label style={labelStyle}>جنس الطفل *</label><select value={form.gender} onChange={e=>setForm({...form,gender:e.target.value})} style={inputStyle}><option>ذكر</option><option>أنثى</option></select></div>
        <div><label style={labelStyle}>تاريخ ميلاد الطفل *</label><input type="date" value={form.dob} onChange={e=>setForm({...form,dob:e.target.value})} style={inputStyle} />{months!=="" && <p>العمر: {months} شهر ({(Number(months)/12).toFixed(1)} سنة)</p>}</div>
        <div><label style={labelStyle}>من قام بالإجابة؟ *</label><select value={form.respondent} onChange={e=>setForm({...form,respondent:e.target.value})} style={inputStyle}><option>الأم</option><option>الأب</option><option>المعلم / المعلمة</option><option>الأخصائي</option><option>أخرى</option></select></div>
        {form.respondent==="أخرى" && <div><label style={labelStyle}>اكتب من قام بالإجابة *</label><input value={form.respondentOther} onChange={e=>setForm({...form,respondentOther:e.target.value})} style={inputStyle} /></div>}
        <div><label style={labelStyle}>المدرسة / الحضانة</label><input value={form.school} onChange={e=>setForm({...form,school:e.target.value})} style={inputStyle} /></div>
      </> : <>
        <div><label style={labelStyle}>السن *</label><input value={form.age} onChange={e=>setForm({...form,age:e.target.value})} style={inputStyle} /></div>
      </>}
      <div><label style={labelStyle}>الوزن بالكيلو *</label><input value={form.weight} onChange={e=>setForm({...form,weight:e.target.value})} style={inputStyle} /></div>
      <div><label style={labelStyle}>الطول بالسم *</label><input value={form.height} onChange={e=>setForm({...form,height:e.target.value})} style={inputStyle} />{bmi && <p>BMI: {bmi} - {bmiText}</p>}</div>
      <div><label style={labelStyle}>عدد ساعات النوم *</label><input value={form.sleep} onChange={e=>setForm({...form,sleep:e.target.value})} style={inputStyle} /></div>
      <div><label style={labelStyle}>تمارس رياضة؟</label><select value={form.sport} onChange={e=>setForm({...form,sport:e.target.value})} style={inputStyle}><option>نعم</option><option>لا</option></select></div>
      <div><label style={labelStyle}>{mode==="child" ? "هل يوجد تدخين في محيط الطفل؟" : "هل تدخن؟"}</label><select value={form.smoking} onChange={e=>setForm({...form,smoking:e.target.value})} style={inputStyle}><option>لا</option><option>نعم</option></select></div>
      <div><label style={labelStyle}>الكافيين</label><select value={form.caffeine} onChange={e=>setForm({...form,caffeine:e.target.value})} style={inputStyle}><option>عالي</option><option>متوسط</option><option>منخفض</option><option>لا يوجد</option></select></div>
      <div><label style={labelStyle}>الإقبال على السكريات</label><select value={form.sugar} onChange={e=>setForm({...form,sugar:e.target.value})} style={inputStyle}><option>عالي</option><option>متوسط</option><option>منخفض</option></select></div>
      {mode==="child" && <div><label style={labelStyle}>أمثلة محددة للسلوك في المنزل والمدرسة</label><textarea value={form.examples} onChange={e=>setForm({...form,examples:e.target.value})} placeholder="اكتب مثالين محددين" style={{...inputStyle, height:80}} /></div>}
      <button onClick={()=>{const err=validateForm(); if(err) alert(err); else { setSelected(null); setStep(0); setAnswers([]); setEmailSent(false); setView("test"); }}} style={{padding:14,background:"#0f766e",color:"#fff",border:"none",borderRadius:10,fontSize:16}}>{mode==="child" ? "ابدأ تقييم الطفل - 30 سؤال" : "ابدأ تقييماً جديداً - 135 سؤال"}</button>
      <button onClick={()=>setView("pin")} style={{padding:12,background:"#fff",border:"1px solid #0f766e",borderRadius:10,fontSize:16}}>لوحة التحكم (للدكتور فقط - برقم سري)</button>
    </div>
  </div>
}
