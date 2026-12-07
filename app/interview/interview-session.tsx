"use client";
import Vapi from "@vapi-ai/web";
import { useRef, useState } from "react";
import { createInterviewPrompt } from "@/lib/agents/interviewer";
export function InterviewSession({defaultField,assistantId}:{defaultField:string;assistantId:string}) {
 const [field,setField]=useState(defaultField),[status,setStatus]=useState("idle"),[error,setError]=useState(""),[feedbackRequested,setFeedbackRequested]=useState(false);
 const client=useRef<Vapi|null>(null);
 const sessionId=useRef("");
 const turns=useRef<{role:"user"|"assistant";text:string;timestamp:string}[]>([]);
 const finishing=useRef(false);
 async function persist(status:"complete"|"interrupted"){if(!sessionId.current)return;const r=await fetch("/api/sessions/"+sessionId.current+"/transcript",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({turns:turns.current,finished:true,status})});if(!r.ok)throw new Error("Could not save interview transcript.");}
 async function toggle(){
  setError("");
  if(client.current&&!feedbackRequested){client.current.send({type:"add-message",message:{role:"user",content:"I have finished the interview. Please give me concise structured feedback with specific strengths and actionable areas to improve."}});setFeedbackRequested(true);return;}
  if(client.current){finishing.current=true;setStatus("saving");await client.current.stop();client.current=null;await persist("complete");setStatus("idle");return;}
  const key=process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;
  if(!key||!assistantId){setError("Configure the Vapi public key and SmartLearner assistant ID.");return;}
  setStatus("connecting");
  try {const created=await fetch("/api/sessions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"interview",topic:field.trim()})});const createdData=await created.json();if(!created.ok)throw new Error(createdData.error??"Could not create interview session.");sessionId.current=createdData.session.id;turns.current=[];finishing.current=false;setFeedbackRequested(false);const v=new Vapi(key);client.current=v;v.on("call-start",()=>setStatus("active"));v.on("call-end",()=>{client.current=null;if(finishing.current){setStatus("idle");return;}finishing.current=true;setStatus("saving");void persist("interrupted").then(()=>setStatus("idle")).catch(()=>{setError("Could not save interview transcript.");setStatus("error")})});v.on("message",(m:{type?:string;role?:string;transcriptType?:string;transcript?:string})=>{if(m.type==="transcript"&&m.transcriptType==="final"&&m.transcript?.trim()&&(m.role==="user"||m.role==="assistant"))turns.current.push({role:m.role,text:m.transcript.trim(),timestamp:new Date().toISOString()})});v.on("error",()=>{setError("Voice session failed.");setStatus("error")});await v.start(assistantId,{variableValues:{field:field.trim()},model:{provider:"openai",model:"gpt-5-mini",messages:[{role:"system",content:createInterviewPrompt(field)}]}});}
  catch(e){setError(e instanceof Error?e.message:"Could not start interview.");finishing.current=true;await client.current?.stop().catch(()=>undefined);client.current=null;await persist("interrupted").catch(()=>undefined);setStatus("error");}
 }
 return <main className="mx-auto max-w-3xl space-y-6 px-6 py-16 text-slate-50"><p className="text-cyan-400">Interview Practice</p><h1 className="text-4xl font-bold">Practice out loud.</h1><p className="text-slate-300">Answer realistic questions with your voice interviewer.</p><label>Interview field or role<input className="mt-2 block w-full rounded-xl bg-slate-900 p-3" value={field} maxLength={200} disabled={status==="active"||status==="connecting"} onChange={e=>setField(e.target.value)}/></label><button className="rounded-full bg-cyan-500 px-5 py-3 font-semibold text-slate-950" disabled={status==="connecting"||status==="saving"||!field.trim()} onClick={toggle}>{status==="connecting"?"Connecting...":status==="saving"?"Saving...":status==="active"?(feedbackRequested?"End interview":"Get feedback"):"Start mock interview"}</button><p aria-live="polite">{status}</p>{error&&<p role="alert" className="text-rose-300">{error}</p>}</main>;
}