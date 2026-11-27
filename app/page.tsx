 "use client";
import { useEffect, useMemo, useState } from "react";

// ===== الأنواع =====
type Axis = "cognitive" | "personality" | "core";
type Band = "strength" | "attention" | "concerning" | "critical";
interface Question { id: string; text: string; reverse: boolean; }
interface Point { id: string; axis: Axis; name: string; meaning: string; questions: Question[]; }
interface Client { name: string; age: number | ""; weight: number | ""; height: number | ""; sleepHours: number | ""; sport: "نعم" | "لا"; smoking: "نعم" | "لا"; caffeine: "عالي" | "متوسط" | "منخفض" | "لا يوجد"; sugar: "عالي" | "متوسط" | "منخفض"; }
interface Result { pointId: string; axis: Axis; name: string; raw: number; percent: number; band: Band; meaning: string; }
interface Saved { id: string; date: string; client: Client; bmi: number | null; results: Result[]; }
type View = "home" | "test" | "thanks" | "result" | "dash" | "pin";

// ===== 15 محور × 4 أسئلة = 60 سؤال =====
type Raw = { id: string; axis: Axis; name: string; meaning: string; qs: [string, string, string, string]; };
const RAW: Raw[] = [
  // التفكير - 5 محاور
  { id: "focus", axis: "cognitive", name: "التركيز والانتباه", meaning: "قدرتك على تثبيت انتباهك على مهمة واحدة من غير تشتت. لو النسبة عالية معناه إنك بتسرح كتير وبتسيب المهام قبل ما تخلصها.", qs: ["في آخر أسبوعين، كم مرة بدأت مهمة وسيبتها قبل ما تخلصها لأن عقلك سرح؟", "في آخر أسبوعين، هل قدرت تكمل قراءة أو شغل من غير ما تعيد من الأول؟", "في آخر أسبوعين، كم مرة نسيت كنت بتعمل إيه بعد ما حد قاطعك؟", "في آخر أسبوعين، كم مرة فتحت الموبايل وانت بتشتغل ونسيت كنت بتعمل إيه؟"] },
  { id: "thinking", axis: "cognitive", name: "طريقة التفكير", meaning: "طريقة تفسيرك للمواقف. لو عالية معناه إنك بتفسر المواقف بشكل سلبي، وبتضخم المشاكل، وبتعمم تجربة واحدة على كل حياتك.", qs: ["في آخر أسبوعين، كم مرة فسرت كلمة أو نظرة من حد على إنها إهانة؟", "في آخر أسبوعين، لما غلطت غلطة صغيرة، كم مرة حسيت إن كل حاجة هتبوظ؟", "في آخر أسبوعين، كم مرة قلت لنفسك أنا دايماً بفشل بسبب موقف واحد؟", "في آخر أسبوعين، هل قدرت تشوف الجانب الإيجابي في موقف صعب؟"] },
  { id: "decision", axis: "cognitive", name: "اتخاذ القرار والتخطيط", meaning: "قدرتك على التخطيط والحسم. لو عالية معناه تردد وتأجيل وعدم وجود خطة واضحة ليومك.", qs: ["في آخر أسبوعين، كم مرة أجلت قرار مهم أكتر من يومين؟", "في آخر أسبوعين، هل بدأت يومك بخطة واضحة ومشيت عليها؟", "في آخر أسبوعين، كم مرة حسيت إن يومك ضاع من غير إنجاز؟", "في آخر أسبوعين، كم مرة غيرت قرارك بعد ما خدته بسبب قلق؟"] },
  { id: "memory", axis: "cognitive", name: "الذاكرة والتنظيم", meaning: "قدرتك على تذكر المعلومات وترتيب مهامك. لو عالية معناه نسيان متكرر وفوضى في المهام والمواعيد.", qs: ["في آخر أسبوعين، كم مرة نسيت معاد أو طلب حد قالهولك؟", "في آخر أسبوعين، هل كان مكتبك ومهامك مرتبين؟", "في آخر أسبوعين، كم مرة ضيعت حاجة مهمة زي مفاتيح أو ورق؟", "في آخر أسبوعين، كم مرة دخلت أوضة ونسيت انت داخل ليه؟"] },
  { id: "flexibility", axis: "cognitive", name: "المرونة والإبداع", meaning: "قدرتك على تغيير طريقتك وتوليد حلول جديدة. لو عالية معناه تمسك بالطريقة القديمة وصعوبة في تقبل التغيير.", qs: ["في آخر أسبوعين، لما خطتك اتلغت، كم مرة حسيت إنك مش عارف تتصرف؟", "في آخر أسبوعين، هل جربت طريقة جديدة لحل مشكلة قديمة؟", "في آخر أسبوعين، كم مرة تمسكت برأيك رغم إن الأدلة بتقول إنه غلط؟", "في آخر أسبوعين، هل طلعت بفكرة مختلفة في شغلك أو حياتك؟"] },
  // الشخصية - 5 محاور
  { id: "confidence", axis: "personality", name: "الثقة بالنفس", meaning: "إيمانك بقدراتك. لو عالية معناه شك متكرر في نفسك ومقارنة نفسك بالآخرين وتجنب المواقف الجديدة خوفاً من الفشل.", qs: ["في آخر أسبوعين، كم مرة شكيت في نفسك قبل مهمة؟", "في آخر أسبوعين، هل قلت رأيك بثقة في اجتماع أو قعدة؟", "في آخر أسبوعين، كم مرة تجنبت حاجة خوفاً من الفشل؟", "في آخر أسبوعين، كم مرة قارنت نفسك بحد وحسيت إنك أقل؟"] },
  { id: "assertiveness", axis: "personality", name: "الحزم والتواصل", meaning: "قدرتك على قول لا والتعبير عن احتياجاتك. لو عالية معناه إنك بتوافق على حاجات فوق طاقتك وبتسكت عن حقك.", qs: ["في آخر أسبوعين، كم مرة وافقت على حاجة انت مش عايزها؟", "في آخر أسبوعين، هل قلت لا لحاجة فوق طاقتك؟", "في آخر أسبوعين، كم مرة حد مفهمكش انت قصدك إيه؟", "في آخر أسبوعين، هل طلبت حقك بوضوح؟"] },
  { id: "stability", axis: "personality", name: "الثبات الانفعالي", meaning: "قدرتك على الثبات قدام الضغط. لو عالية معناه تقلب مزاج سريع وانفعال على حاجات صغيرة.", qs: ["في آخر أسبوعين، كم مرة انفجرت غضب على حاجة صغيرة؟", "في آخر أسبوعين، هل قدرت تهدي نفسك لما اتعصبت؟", "في آخر أسبوعين، كم مرة حسيت إن مزاجك بيتقلب بسرعة؟", "في آخر أسبوعين، هل قدرت تعدي موقف صعب بهدوء؟"] },
  { id: "discipline", axis: "personality", name: "الانضباط والمثابرة", meaning: "التزامك واصرارك. لو عالية معناه تأجيل واستسلام في نص الطريق وعدم الالتزام بالمواعيد.", qs: ["في آخر أسبوعين، كم مرة أجلت مهمة لآخر لحظة؟", "في آخر أسبوعين، هل خلصت مهامك في معادها؟", "في آخر أسبوعين، كم مرة بدأت حاجة وسيبتها في النص؟", "في آخر أسبوعين، هل رجعت تحاول بعد فشل؟"] },
  { id: "social", axis: "personality", name: "العلاقات والتواصل الاجتماعي", meaning: "قدرتك على بناء علاقات صحية. لو عالية معناه تجنب الناس وشعور بالوحدة وسوء فهم متكرر.", qs: ["في آخر أسبوعين، كم مرة تجنبت قعدة أو خروجة؟", "في آخر أسبوعين، هل قضيت وقت كويس مع حد بتحبه؟", "في آخر أسبوعين، كم مرة حسيت بالوحدة رغم وجود ناس؟", "في آخر أسبوعين، هل قدرت تحل خلاف بهدوء؟"] },
  // النفسية - 5 محاور
  { id: "anxiety", axis: "core", name: "القلق والتوتر", meaning: "شعور مستمر بالتوتر وترقب الخطر. لو عالية معناه أفكار متسارعة وقلب بيدق بسرعة وصعوبة في الاسترخاء والنوم.", qs: ["في آخر أسبوعين، كم مرة حسيت بتوتر من غير سبب واضح؟", "في آخر أسبوعين، هل قدرت تنام من غير قلق؟", "في آخر أسبوعين، كم مرة فكرت في حاجة وحشة ممكن تحصل؟", "في آخر أسبوعين، كم مرة كان قلبك بيدق بسرعة من التوتر؟"] },
  { id: "depression", axis: "core", name: "المزاج والاكتئاب", meaning: "انخفاض المزاج وفقدان الاهتمام. لو عالية معناه حزن وانسحاب وقلة طاقة وفقدان الاستمتاع بالحاجات اللي كنت بتحبها.", qs: ["في آخر أسبوعين، كم مرة حسيت إنك مش عايز تعمل أي حاجة؟", "في آخر أسبوعين، هل استمتعت بحاجة كنت بتحبها؟", "في آخر أسبوعين، كم مرة حسيت إنك حزين من غير سبب؟", "في آخر أسبوعين، هل كان عندك طاقة تبدأ يومك؟"] },
  { id: "sleep", axis: "core", name: "النوم والإجهاد", meaning: "جودة نومك وطاقتك. لو عالية معناه نوم متقطع وصحيان تعبان وإرهاق طول اليوم.", qs: ["في آخر أسبوعين، كم مرة قعدت أكتر من ساعة عشان تنام؟", "في آخر أسبوعين، هل نمت نوم متواصل ومريح؟", "في آخر أسبوعين، كم مرة صحيت تعبان؟", "في آخر أسبوعين، كم مرة حسيت إنك مرهق حتى بعد النوم؟"] },
  { id: "self-blame", axis: "core", name: "جلد الذات والشعور بالذنب", meaning: "لوم قاسي لنفسك. لو عالية معناه إنك بتجلد نفسك على كل غلطة وبتحس بالذنب على حاجات صغيرة.", qs: ["في آخر أسبوعين، كم مرة قلت لنفسك كلام قاسي؟", "في آخر أسبوعين، هل قدرت تسامح نفسك على غلطة؟", "في آخر أسبوعين، كم مرة حسيت بالذنب على حاجة صغيرة؟", "في آخر أسبوعين، هل قدرت تكلم نفسك بلطف؟"] },
  { id: "meaning", axis: "core", name: "المعنى والهدف", meaning: "شعورك بالمعنى والهدف في حياتك. لو عالية معناه فراغ وغياب هدف وتحس إن يومك ملهوش قيمة.", qs: ["في آخر أسبوعين، كم مرة حسيت إن يومك ملهوش معنى؟", "في آخر أسبوعين، هل حسيت إنك بتعمل حاجة ليها قيمة؟", "في آخر أسبوعين، كم مرة حسيت بالفراغ؟", "في آخر أسبوعين، هل كان عندك هدف متحمس ليه؟"] },
];
const POINTS: Point[] = RAW.map((p) => ({ id: p.id, axis: p.axis, name: p.name, meaning: p.meaning, questions: p.qs.map((text, i) => ({ id: `${p.id}-q${i + 1}`, text, reverse: i === 1 || i === 3 })) }));
const ALL_Q = POINTS.flatMap((p) => p.questions.map((q) => ({ ...q, pointId: p.id, pointName: p.name, axis: p.axis })));
const AXIS_LABEL: Record<Axis, string> = { cognitive: "أولاً: من حيث التفكير", personality: "ثانياً: من حيث شخصيتك", core: "ثالثاً: من حيث المشكلات النفسية" };

// ===== الحساب =====
function getBand(p: number): Band { if (p < 35) return "strength"; if (p < 55) return "attention"; if (p < 75) return "concerning"; return "critical"; }
function bandLabel(b: Band) { return b === "strength" ? "نقطة قوة" : b === "attention" ? "تحتاج انتباه" : b === "concerning" ? "مقلق" : "أولوية قصوى"; }
function bandColor(b: Band) { return b === "strength" ? "bg-emerald-100 text-emerald-800" : b === "attention" ? "bg-yellow-100 text-yellow-800" : b === "concerning" ? "bg-orange-100 text-orange-800" : "bg-red-100 text-red-800"; }
function calcResults(answers: Record<string, number>): Result[] {
  return POINTS.map((p) => {
    let raw = 0;
    p.questions.forEach((q) => { const v = answers[q.id] ?? 0; raw += q.reverse ? 4 - v : v; });
    const percent = Math.round((raw / 16) * 100);
    return { pointId: p.id, axis: p.axis, name: p.name, raw, percent, band: getBand(percent), meaning: p.meaning };
  });
}
function calcBMI(w: number | "", h: number | ""): number | null { if (!w || !h) return null; const hh = Number(h) / 100; if (hh <= 0) return null; return Number((Number(w) / (hh * hh)).toFixed(1)); }

const LIKERT = ["أبداً", "نادراً", "أحياناً", "غالباً", "دائماً"];
const BLOCK = 20;
const STORAGE_KEY = "tafkir-simple-v1";

export default function Home() {
  const [view, setView] = useState<View>("home");
  const [client, setClient] = useState<Client>({ name: "", age: "", weight: "", height: "", sleepHours: "", sport: "نعم", smoking: "لا", caffeine: "متوسط", sugar: "متوسط" });
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [blockIdx, setBlockIdx] = useState(0);
  const [pinInput, setPinInput] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Saved | null>(null);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const bmi = calcBMI(client.weight, client.height);
  const results: Result[] = useMemo(() => calcResults(answers), [answers]);
  const displayResults = selected ? selected.results : results;
  const displayClient = selected ? selected.client : client;
  const displayBmi = selected ? selected.bmi : bmi;
  const totalBlocks = Math.ceil(ALL_Q.length / BLOCK);
  const blockQs = ALL_Q.slice(blockIdx * BLOCK, (blockIdx + 1) * BLOCK);
  const answered = Object.keys(answers).length;
  const progress = Math.round((answered / ALL_Q.length) * 100);
  const topByAxis = (axis: Axis) => displayResults.filter((r) => r.axis === axis).sort((a, b) => b.percent - a.percent).slice(0, 2);

  // تحليل التداخل
  const interactions: string[] = useMemo(() => {
    const get = (id: string) => displayResults.find((r) => r.pointId === id);
    const notes: string[] = [];
    const f = get("focus"); const s = get("sleep");
    if (f && s && f.percent >= 55 && s.percent >= 55) notes.push("التركيز ضعيف والنوم مضطرب: قلة النوم هي اللي بتضرب التركيز. تحسين النوم 30 دقيقة زيادة هيحسن التركيز قبل أي تدريب عقلي.");
    const anx = get("anxiety");
    if (anx && anx.percent >= 55 && displayClient.caffeine === "عالي") notes.push("القلق عالي والكافيين عالي: الكافيين بيزود ضربات القلب والتوتر. تقليل الكافيين تدريجياً هيقلل القلق.");
    const dep = get("depression"); const conf = get("confidence");
    if (dep && conf && dep.percent >= 55 && conf.percent >= 55) notes.push("المزاج المنخفض وضعف الثقة مع بعض: الصورة السلبية عن النفس بتغذي الحزن، والحزن بيأكد الصورة السلبية. لازم نكسر الدايرة دي بتدريب واحد.");
    const blame = get("self-blame"); const think = get("thinking");
    if (blame && think && blame.percent >= 55 && think.percent >= 55) notes.push("جلد الذات مع طريقة التفكير السلبية: تفسيرك السلبي للمواقف بيخليك تلوم نفسك أكتر، ولوم النفس بيخلي تفسيرك أسوأ.");
    if (notes.length === 0) notes.push("لا توجد تداخلات حرجة واضحة. المؤشرات متوازنة نسبياً حسب إجاباتك.");
    return notes;
  }, [displayResults, displayClient]);

  function validate(): string {
    if (!client.name.trim()) return "اكتب الاسم";
    if (!client.age || Number(client.age) <= 0 || Number(client.age) > 120) return "السن غير صحيح";
    if (!client.weight) return "اكتب الوزن";
    if (!client.height) return "اكتب الطول";
    if (client.sleepHours === "" || Number(client.sleepHours) < 0 || Number(client.sleepHours) > 24) return "عدد ساعات النوم غير صحيح";
    return "";
  }
  function start() { const e = validate(); if (e) { setError(e); return; } setError(""); setSelected(null); setAnswers({}); setBlockIdx(0); setSent(false); setView("test"); }
  function save() {
    if (typeof window === "undefined") return;
    const rep: Saved = { id: Date.now().toString(), date: new Date().toLocaleDateString("ar-EG"), client, bmi, results };
    const prev = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]") as Saved[];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([rep, ...prev]));
  }
  function sendWhatsApp() {
    const wa = process.env.NEXT_PUBLIC_DOCTOR_WHATSAPP || "201029911411";
    const top = [...displayResults].sort((a, b) => b.percent - a.percent).slice(0, 3);
    const text = `تقرير جديد - العلاج بالتفكير\nالاسم: ${displayClient.name} - السن: ${displayClient.age}\nBMI: ${displayBmi} - النوم: ${displayClient.sleepHours} ساعات\n\nأهم 3 مشكلات:\n${top.map((r) => `- ${r.name} ${r.percent}%`).join("\n")}\n\nالعلاج يتطلب الرجوع لد. محمد فتحي - منهج 4 أسابيع`;
    if (typeof window !== "undefined") window.open(`https://wa.me/${wa}?text=${encodeURIComponent(text)}`, "_blank");
    setSent(true);
  }
  async function sendEmail() {
    const email = process.env.NEXT_PUBLIC_DOCTOR_EMAIL || "kareemnada573@gmail.com";
    const text = `تقرير ${displayClient.name}\n${displayResults.map((r) => `${r.name}: ${r.percent}%`).join("\n")}`;
    try { await fetch(`https://formsubmit.co/ajax/${email}`, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ name: displayClient.name, email, subject: `تقرير جديد - ${displayClient.name}`, message: text }) }); } catch { /* ignore */ }
  }

  if (view === "pin") return (<main className="mx-auto max-w-md min-h-screen p-5"><img src="/cover.jpg" alt="العلاج بالتفكير" className="w-full rounded-xl" /><h2 className="mt-4 text-center text-xl font-bold">لوحة تحكم الطبيب</h2><input type="password" inputMode="numeric" value={pinInput} onChange={(e) => setPinInput(e.target.value)} placeholder="ادخل الكود" className="mt-4 w-full rounded-lg border p-3" />{error && <p className="mt-2 text-sm text-red-600">{error}</p>}<button onClick={() => { if (pinInput === (process.env.NEXT_PUBLIC_DOCTOR_PIN || "23092701")) setView("dash"); else setError("الكود غير صحيح"); }} className="mt-3 w-full rounded-lg bg-[#1B2A4A] p-3 text-white">دخول</button><button onClick={() => setView("home")} className="mt-2 w-full rounded-lg border p-3">رجوع</button></main>);
  if (view === "dash") {
    let saved: Saved[] = [];
    if (typeof window !== "undefined") { try { saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]") as Saved[]; } catch { saved = []; } }
    const filtered = saved.filter((s) => s.client.name.includes(search));
    return (<main className="mx-auto max-w-3xl min-h-screen p-5"><h2 className="text-2xl font-bold text-[#1B2A4A]">لوحة التحكم</h2><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ابحث بالاسم..." className="mt-3 w-full rounded-lg border p-3" /><button onClick={() => setView("home")} className="mt-3 rounded-lg border px-4 py-2">رجوع</button><div className="mt-4 space-y-3">{filtered.length === 0 && <p>لا توجد تقارير</p>}{filtered.map((s) => (<div key={s.id} className="rounded-xl border bg-white p-4"><b>{s.client.name}</b> - {s.client.age} سنة - BMI {s.bmi} - {s.date}<div className="mt-2 flex gap-2"><button onClick={() => { setSelected(s); setView("result"); }} className="flex-1 rounded-lg bg-[#1B2A4A] p-2 text-white">عرض</button><button onClick={() => { if (typeof window !== "undefined" && confirm("حذف؟")) { const all = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]") as Saved[]; window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all.filter((x) => x.id !== s.id))); setView("home"); setTimeout(() => setView("dash"), 50); } }} className="rounded-lg bg-red-600 px-4 py-2 text-white">حذف</button></div></div>))}</div></main>);
  }
  if (view === "result") {
    const top3 = [...displayResults].sort((a, b) => b.percent - a.percent).slice(0, 3);
    return (<main className="mx-auto max-w-3xl min-h-screen p-4 print:max-w-none"><img src="/cover.jpg" alt="العلاج بالتفكير" className="w-full rounded-xl print:hidden" /><div className="mt-3 rounded-xl border-b-4 border-[#C9A227] bg-[#1B2A4A] p-5 text-center text-white"><h1 className="text-2xl font-bold">نتيجتك يا {displayClient.name} 🎯</h1><p className="text-sm opacity-80">العلاج بالتفكير - منهج تغيير | 60 سؤال / 15 محور</p></div>
    <div className="mt-3 rounded-xl border bg-white p-4"><h3 className="font-bold text-[#1B2A4A]">📋 بياناتك</h3><div className="mt-2 grid grid-cols-2 gap-2">{[["الاسم", displayClient.name], ["السن", `${displayClient.age} سنة`], ["الطول / الوزن", `${displayClient.height} سم / ${displayClient.weight} كجم`], ["BMI", `${displayBmi ?? ""}`], ["النوم", `${displayClient.sleepHours} ساعات`], ["رياضة / تدخين", `${displayClient.sport} / ${displayClient.smoking}`], ["الكافيين", displayClient.caffeine], ["السكريات", displayClient.sugar]].map(([k, v]) => (<div key={k} className="rounded-lg bg-[#F7F3EB] p-2"><div className="text-xs text-gray-500">{k}</div><div className="font-bold">{v}</div></div>))}</div></div>
    <div className="mt-3 rounded-xl border bg-white p-4"><h3 className="font-bold text-[#1B2A4A]">📝 ملخص تنفيذي</h3><p className="mt-2 text-sm leading-7">أعلى أولوية عندك هي <b>{top3[0]?.name} {top3[0]?.percent}%</b>، وهي اللي بتأثر على يومك بشكل مباشر. النقطة الثانية هي <b>{top3[1]?.name} {top3[1]?.percent}%</b> وهي مرتبطة بالأولى وبتزود تأثيرها. النقطة الثالثة هي <b>{top3[2]?.name} {top3[2]?.percent}%</b>، والتعامل مع الثلاثة مع بعض هو بداية التغيير.</p></div>
    {(["cognitive", "personality", "core"] as const).map((axis) => (<div key={axis} className="mt-3 rounded-xl border bg-white p-4"><h3 className="font-bold text-[#1B2A4A]">{AXIS_LABEL[axis]}</h3>{topByAxis(axis).map((r) => (<div key={r.pointId} className="mt-3 rounded-lg border p-3"><div className="flex justify-between"><b>{r.name}</b><span className={`rounded-full px-2 py-1 text-xs font-bold ${bandColor(r.band)}`}>{bandLabel(r.band)} • {r.percent}% • خام {r.raw}/16</span></div><div className="mt-2 h-3 overflow-hidden rounded-full bg-gray-100"><div className="h-3 rounded-full bg-[#1B2A4A]" style={{ width: `${r.percent}%` }} /></div><p className="mt-2 text-sm leading-6"><b>التفسير العلمي:</b> {r.meaning}</p><p className="text-xs text-gray-500">ما معناه أن تكون النتيجة {r.percent}%؟ يعني إنك في آخر أسبوعين كنت بتعاني من {r.name} بهذه الدرجة.</p></div>))}</div>))}
    <div className="mt-3 rounded-xl bg-[#1B2A4A] p-4 text-white"><h3 className="font-bold">⚡ رابعاً: الجوانب اللي بتأثر على عقلك وبتسبب تغيراتك السلوكية</h3>{interactions.map((t, i) => <p key={i} className="mt-2 rounded-lg bg-white/10 p-2 text-sm leading-6">• {t}</p>)}<div className="mt-3 rounded-lg bg-white p-3 text-[#1B2A4A]"><b>أعلى 3 مشكلات عندك:</b>{top3.map((r) => <div key={r.pointId} className="mt-1 flex justify-between text-sm"><span>{r.name}</span><b>{r.percent}%</b></div>)}</div></div>
    <div className="mt-3 rounded-xl border bg-white p-4"><h3 className="font-bold text-[#1B2A4A]">📅 خطة 4 أسابيع</h3>{[{ w: "الأسبوع 1", t: "إيقاف النزيف", f: `راقب أفكارك 10 دقائق يومياً. المستهدف: ${top3[0]?.name}` }, { w: "الأسبوع 2", t: "بناء القوة", f: `قول لا مرة يومياً + 3 إنجازات. المستهدف: ${top3[1]?.name}` }, { w: "الأسبوع 3", t: "مواجهة الجذر", f: `تعرض تدريجي للموقف الصعب. المستهدف: ${top3[2]?.name}` }, { w: "الأسبوع 4", t: "التثبيت والقياس", f: "إعادة التقييم وقياس التحسن." }].map((p) => <div key={p.w} className="mt-2 rounded-lg bg-[#F7F3EB] p-3"><b>{p.w} - {p.t}</b><p className="text-sm">{p.f}</p></div>)}</div>
    <div className="mt-3 rounded-xl border-2 border-[#C9A227] bg-[#FFF7D6] p-4 text-center"><h3 className="font-bold text-[#1B2A4A]">⚠️ ملاحظة مهمة جداً</h3><p className="mt-2 text-sm leading-7">العلاج يتطلب الرجوع إلى <b>الخبير السلوكي والتطويري د. محمد فتحي</b> بعرض هذا التقييم، واتباع <b>منهج تدريب سلوكي إرشادي من خلال 4 أسابيع</b> للتغلب على الظواهر التي تؤثر سلباً على تفكيرك وسلوكك وحياتك. هذا التقرير إرشادي أولي وليس تشخيصاً طبياً.</p></div>
    <div className="mt-4 flex gap-2 print:hidden"><button onClick={() => { sendWhatsApp(); sendEmail(); }} className="flex-1 rounded-lg bg-[#25D366] p-3 font-bold text-white">📲 إرسال على واتساب + إيميل</button><button onClick={() => { if (typeof window !== "undefined") window.print(); }} className="flex-1 rounded-lg bg-[#1B2A4A] p-3 text-white">🖨️ طباعة</button></div>{sent && <p className="mt-2 text-center font-bold text-emerald-600">تم فتح واتساب - دوس إرسال ✅</p>}<button onClick={() => { setSelected(null); setView("home"); }} className="mt-2 w-full rounded-lg border p-3 print:hidden">العودة للرئيسية</button></main>);
  }
  if (view === "thanks") return (<main className="mx-auto max-w-xl min-h-screen p-5 text-center"><img src="/cover.jpg" alt="العلاج بالتفكير" className="w-full rounded-xl" /><div className="mt-3 rounded-xl border-b-4 border-[#C9A227] bg-[#1B2A4A] p-5 text-white"><h2 className="text-xl font-bold">شكراً لك يا {client.name}!</h2><p>أنجزت 15 محور - 60 سؤال بصدق وشجاعة</p></div><div className="mt-4 rounded-xl border bg-white p-5"><p>أنت عملت أهم خطوة في رحلة التغيير</p><button onClick={() => { save(); setView("result"); }} className="mt-4 w-full rounded-lg bg-[#1B2A4A] p-4 text-lg font-bold text-white">🎯 عرض النتيجة</button></div></main>);
  if (view === "test") return (<main className="mx-auto max-w-2xl min-h-screen p-5"><img src="/cover.jpg" alt="العلاج بالتفكير" className="w-full rounded-xl" /><div className="mt-4 flex justify-between text-sm"><span>الجزء {blockIdx + 1} من {totalBlocks}</span><span>{answered} / {ALL_Q.length} سؤال • {progress}%</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-200"><div className="h-2 bg-[#1B2A4A]" style={{ width: `${progress}%` }} /></div><div className="mt-4 space-y-4">{blockQs.map((q) => (<div key={q.id} className="rounded-xl border bg-white p-4"><p className="font-bold leading-7">{q.text}</p><p className="text-xs text-gray-500">{q.pointName}</p><div className="mt-3 flex flex-wrap gap-2">{LIKERT.map((label, i) => (<button key={label} onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: i }))} className={`rounded-lg border px-3 py-2 text-sm ${answers[q.id] === i ? "bg-[#1B2A4A] text-white" : "bg-white"}`}>{i} - {label}</button>))}</div></div>))}</div><div className="mt-4 flex gap-2">{blockIdx > 0 && <button onClick={() => setBlockIdx(blockIdx - 1)} className="flex-1 rounded-lg border p-3">السابق</button>}{blockIdx < totalBlocks - 1 ? (<button onClick={() => { if (blockQs.some((q) => answers[q.id] === undefined)) { setError("جاوب على كل أسئلة الجزء ده"); return; } setError(""); setBlockIdx(blockIdx + 1); if (typeof window !== "undefined") window.scrollTo({ top: 0 }); }} className="flex-1 rounded-lg bg-[#1B2A4A] p-3 text-white">التالي</button>) : (<button onClick={() => { if (blockQs.some((q) => answers[q.id] === undefined)) { setError("جاوب على كل الأسئلة"); return; } setView("thanks"); }} className="flex-1 rounded-lg bg-[#1B2A4A] p-3 font-bold text-white">إنهاء وعرض النتيجة</button>)}</div>{error && <p className="mt-2 text-center text-red-600">{error}</p>}</main>);
  return (<main className="mx-auto max-w-xl min-h-screen p-5"><img src="/cover.jpg" alt="العلاج بالتفكير" className="w-full rounded-xl" /><div className="mt-3 rounded-xl border-b-4 border-[#C9A227] bg-[#1B2A4A] p-3 text-center text-white"><h2 className="font-bold">Dr Mohamed Fathy</h2><p className="text-sm">الباحث والخبير الإداري في مهارات التطوير بالعلاج بالتفكير</p></div><h1 className="mt-3 text-center text-2xl font-bold text-[#1B2A4A]">العلاج بالتفكير - منهج تغيير</h1><p className="text-center text-sm text-gray-500">من فوضى الأفكار.. لهدوء العقل - 60 سؤال / 15 محور / 3 أقسام</p><div className="mt-4 space-y-3 rounded-xl border bg-white p-4"><label className="block text-sm font-bold">اسم العميل *<input value={client.name} onChange={(e) => setClient({ ...client, name: e.target.value })} className="mt-1 w-full rounded-lg border p-3" /></label><label className="block text-sm font-bold">السن *<input type="number" value={client.age} onChange={(e) => setClient({ ...client, age: e.target.value === "" ? "" : Number(e.target.value) })} className="mt-1 w-full rounded-lg border p-3" /></label><label className="block text-sm font-bold">الوزن بالكيلو *<input type="number" value={client.weight} onChange={(e) => setClient({ ...client, weight: e.target.value === "" ? "" : Number(e.target.value) })} className="mt-1 w-full rounded-lg border p-3" /></label><label className="block text-sm font-bold">الطول بالسم *<input type="number" value={client.height} onChange={(e) => setClient({ ...client, height: e.target.value === "" ? "" : Number(e.target.value) })} className="mt-1 w-full rounded-lg border p-3" />{bmi && <span className="text-sm">BMI: {bmi}</span>}</label><label className="block text-sm font-bold">عدد ساعات النوم *<input type="number" value={client.sleepHours} onChange={(e) => setClient({ ...client, sleepHours: e.target.value === "" ? "" : Number(e.target.value) })} className="mt-1 w-full rounded-lg border p-3" /></label><label className="block text-sm font-bold">تمارس رياضة؟<select value={client.sport} onChange={(e) => setClient({ ...client, sport: e.target.value as "نعم" | "لا" })} className="mt-1 w-full rounded-lg border p-3"><option>نعم</option><option>لا</option></select></label><label className="block text-sm font-bold">هل تدخن؟<select value={client.smoking} onChange={(e) => setClient({ ...client, smoking: e.target.value as "نعم" | "لا" })} className="mt-1 w-full rounded-lg border p-3"><option>لا</option><option>نعم</option></select></label><label className="block text-sm font-bold">الكافيين<select value={client.caffeine} onChange={(e) => setClient({ ...client, caffeine: e.target.value as Client["caffeine"] })} className="mt-1 w-full rounded-lg border p-3"><option>عالي</option><option>متوسط</option><option>منخفض</option><option>لا يوجد</option></select></label><label className="block text-sm font-bold">الإقبال على السكريات<select value={client.sugar} onChange={(e) => setClient({ ...client, sugar: e.target.value as Client["sugar"] })} className="mt-1 w-full rounded-lg border p-3"><option>عالي</option><option>متوسط</option><option>منخفض</option></select></label>{error && <p className="text-sm text-red-600">{error}</p>}<button onClick={start} className="w-full rounded-lg bg-[#1B2A4A] p-3 font-bold text-white">ابدأ تقييماً جديداً - 60 سؤال</button><button onClick={() => setView("pin")} className="w-full rounded-lg border p-3">لوحة تحكم الطبيب</button></div><p className="mt-4 text-center text-xs text-gray-500">العلاج بالتفكير - منهج تغيير | Dr Mohamed Fathy</p></main>);
}
