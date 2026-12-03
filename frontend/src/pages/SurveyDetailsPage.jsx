import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Plus, Edit3, Trash2, MessageSquareText, CalendarDays, Send } from 'lucide-react'
import { apiRequest } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import LoadingSpinner from '../components/LoadingSpinner'
import Modal from '../components/Modal'

const emptyQuestion={klausimo_tekstas:'',a_variantas:'',b_variantas:'',c_variantas:'',d_variantas:''}

export default function SurveyDetailsPage(){
 const {id}=useParams();const {user}=useAuth();const notify=useToast()
 const [survey,setSurvey]=useState(null);const [questions,setQuestions]=useState([]);const [answers,setAnswers]=useState({});const [loading,setLoading]=useState(true);const [error,setError]=useState('')
 const [modal,setModal]=useState(null);const [questionForm,setQuestionForm]=useState(emptyQuestion);const [selected,setSelected]=useState(1)
 const canManage=Boolean(survey?.canManage)

 const load=async()=>{setLoading(true);setError('');const surveyResult=await apiRequest(`/api/apklausos/${id}`);const questionResult=await apiRequest(`/api/apklausos/${id}/klausimai?limit=100`);setLoading(false);if(!surveyResult.ok||!questionResult.ok){setError((surveyResult.error||questionResult.error));return}setSurvey(surveyResult.data);const list=questionResult.data.data||[];setQuestions(list)
   if(user){const next={};for(const q of list){const r=await apiRequest(`/api/klausimai/${q.id}/atsakymai?limit=100`);if(r.ok)next[q.id]=r.data.data||[]}setAnswers(next)} }
 useEffect(()=>{load()},[id,user])
 const openQuestion=(q=null)=>{setQuestionForm(q?{klausimo_tekstas:q.klausimo_tekstas,a_variantas:q.a_variantas,b_variantas:q.b_variantas,c_variantas:q.c_variantas,d_variantas:q.d_variantas}:emptyQuestion);setModal(q?{type:'question',item:q}:{type:'question'})}
 const saveQuestion=async e=>{e.preventDefault();const q=modal.item;const result=await apiRequest(q?`/api/apklausos/${id}/klausimai/${q.id}`:`/api/apklausos/${id}/klausimai`,{method:q?'PUT':'POST',body:JSON.stringify(questionForm)});if(result.ok){notify(q?'Klausimas atnaujintas.':'Klausimas sukurtas.','success');setModal(null);load()}else notify(result.error)}
 const askDeleteQuestion=q=>setModal({type:'delete-question',item:q})
 const deleteQuestion=async()=>{const result=await apiRequest(`/api/apklausos/${id}/klausimai/${modal.item.id}`,{method:'DELETE'});if(result.ok){notify('Klausimas ištrintas.','success');setModal(null);load()}else notify(result.error)}
 const openAnswer=(q,existing=null)=>{setSelected(existing?.pasirinktas_variantas||1);setModal({type:'answer',item:q,existing})}
 const saveAnswer=async e=>{e.preventDefault();const q=modal.item;const path=modal.existing?`/api/klausimai/${q.id}/atsakymai/${modal.existing.id}`:`/api/klausimai/${q.id}/atsakymai`;const result=await apiRequest(path,{method:modal.existing?'PUT':'POST',body:JSON.stringify({pasirinktas_variantas:Number(selected)})});if(result.ok){notify(modal.existing?'Atsakymas atnaujintas.':'Atsakymas pateiktas.','success');setModal(null);load()}else notify(result.error)}
 const deleteAnswer=async existing=>{const result=await apiRequest(`/api/klausimai/${existing.klausimas_id}/atsakymai/${existing.id}`,{method:'DELETE'});if(result.ok){notify('Atsakymas ištrintas.','success');load()}else notify(result.error)}

 if(loading)return <LoadingSpinner label="Kraunama apklausa..."/>
 if(error)return <div className="error-state"><p>{error}</p></div>

 return <section>
   <div className="detail-header"><div><p className="eyebrow">Apklausos detalė</p><h1>{survey.pavadinimas}</h1><p>{survey.aprasymas||'Aprašymas nepateiktas.'}</p>{survey.sukurta&&<span className="date"><CalendarDays size={15}/>{new Date(survey.sukurta).toLocaleDateString('lt-LT')}</span>}</div>{canManage&&<button className="button button-primary" type="button" onClick={()=>openQuestion()}><Plus size={18}/>Pridėti klausimą</button>}</div>
   <div className="questions-list">{questions.length===0?<div className="empty-state"><MessageSquareText size={38}/><h2>Klausimų dar nėra</h2>{canManage&&<p>Pridėkite pirmą klausimą.</p>}</div>:questions.map((q,index)=>{
     const ownAnswers=answers[q.id]||[];const ownAnswer=ownAnswers.find(a=>a.naudotojas_id===undefined)||ownAnswers[0]
     return <article className="question-card" key={q.id}><div className="question-title"><div><span className="question-number">{index+1}</span><h2>{q.klausimo_tekstas}</h2></div>{canManage&&<div className="question-actions"><button className="icon-button" type="button" onClick={()=>openQuestion(q)} aria-label="Redaguoti klausimą"><Edit3 size={18}/></button><button className="icon-button icon-danger" type="button" onClick={()=>askDeleteQuestion(q)} aria-label="Ištrinti klausimą"><Trash2 size={18}/></button></div>}</div>
       <div className="answer-options"><span><b>A.</b> {q.a_variantas}</span><span><b>B.</b> {q.b_variantas}</span><span><b>C.</b> {q.c_variantas}</span><span><b>D.</b> {q.d_variantas}</span></div>
       {user && <div className="answer-panel">
         <div>
           <strong>{user.role === 'respondent'
             ? (ownAnswer ? 'Jūsų atsakymas: ' + ['', 'A', 'B', 'C', 'D'][ownAnswer.pasirinktas_variantas] : 'Dar nepateikėte atsakymo.')
             : 'Atsakymų peržiūra pagal backend teisę.'}</strong>
           {(user.role === 'creator' || user.role === 'admin') && <small>{ownAnswers.length} atsakymų, kuriuos backend leidžia matyti</small>}
         </div>
         <div className="answer-actions">
           {user.role === 'respondent' && <>
             <button className="button button-secondary" type="button" onClick={() => openAnswer(q, ownAnswer)}><Send size={16}/>{ownAnswer ? 'Redaguoti' : 'Pateikti'}</button>
             {ownAnswer && <button className="icon-button icon-danger" type="button" onClick={() => deleteAnswer(ownAnswer)} aria-label="Ištrinti atsakymą"><Trash2 size={18}/></button>}
           </>}
           {(user.role === 'creator' || user.role === 'admin') && <button className="button button-secondary" type="button" onClick={() => openAnswer(q)}><Send size={16}/>Pateikti atsakymą</button>}
         </div>
       </div>}
     </article>})}</div>

   {modal&&modal.type==='question'&&<Modal title={modal.item?'Redaguoti klausimą':'Naujas klausimas'} onClose={()=>setModal(null)}><form onSubmit={saveQuestion}><div className="form-field"><label htmlFor="question-text">Klausimo tekstas</label><textarea id="question-text" rows="3" required value={questionForm.klausimo_tekstas} onChange={e=>setQuestionForm({...questionForm,klausimo_tekstas:e.target.value})}/></div>{[['a_variantas','A variantas'],['b_variantas','B variantas'],['c_variantas','C variantas'],['d_variantas','D variantas']].map(([key,label])=><div className="form-field" key={key}><label htmlFor={key}>{label}</label><input id={key} type="text" required value={questionForm[key]} onChange={e=>setQuestionForm({...questionForm,[key]:e.target.value})}/></div>)}<div className="modal-actions"><button className="button button-secondary" type="button" onClick={()=>setModal(null)}>Atšaukti</button><button className="button button-primary">Išsaugoti</button></div></form></Modal>}
   {modal&&modal.type==='delete-question'&&<Modal title="Ištrinti klausimą" onClose={()=>setModal(null)}><p>Ar tikrai norite ištrinti „{modal.item.klausimo_tekstas}“?</p><div className="modal-actions"><button className="button button-secondary" onClick={()=>setModal(null)}>Atšaukti</button><button className="button button-danger" onClick={deleteQuestion}>Ištrinti</button></div></Modal>}
   {modal&&modal.type==='answer'&&<Modal title="Pateikti atsakymą" onClose={()=>setModal(null)}><form onSubmit={saveAnswer}><p className="answer-question">{modal.item.klausimo_tekstas}</p>{[['1','A',modal.item.a_variantas],['2','B',modal.item.b_variantas],['3','C',modal.item.c_variantas],['4','D',modal.item.d_variantas]].map(([value,label,text])=><label className="radio-row" key={value}><input type="radio" name="variant" value={value} checked={selected===Number(value)||selected===value} onChange={()=>setSelected(Number(value))}/><span><b>{label}</b> {text}</span></label>)}<div className="modal-actions"><button className="button button-secondary" type="button" onClick={()=>setModal(null)}>Atšaukti</button><button className="button button-primary">Pateikti</button></div></form></Modal>}
 </section>
}
