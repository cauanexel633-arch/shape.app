import { useState, useEffect } from 'react'
import { chatWithMetaAI, createModalityWithMetaAI, generateExerciseImage } from './config/ai-meta.ts'

export default function App() {
  const [appStage, setAppStage] = useState(localStorage.getItem('shape_onboarding_done') ? 'main' : 'login')
  const [onboardStep, setOnboardStep] = useState(1)
  const [username, setUsername] = useState(localStorage.getItem('shape_username') || '')
  const [uniqueId, setUniqueId] = useState(localStorage.getItem('shape_uid') || '')
  const [sport, setSport] = useState(localStorage.getItem('shape_sport') || '')
  const [age, setAge] = useState(localStorage.getItem('shape_age') || '')
  const [dob, setDob] = useState({ d: '', m: '', y: '' })
  const [trainedBefore, setTrainedBefore] = useState(localStorage.getItem('shape_trained') || '')
  const [trainedDesc, setTrainedDesc] = useState(localStorage.getItem('shape_trained_desc') || '')
  const [tab, setTab] = useState('hoje')
  const [completed, setCompleted] = useState(JSON.parse(localStorage.getItem('shape_done') || '[]'))
  const [modalities, setModalities] = useState(JSON.parse(localStorage.getItem('shape_modalities') || '[]'))
  const [exercises, setExercises] = useState(JSON.parse(localStorage.getItem('shape_exercises') || '[]'))
  const [monthProgress, setMonthProgress] = useState(parseInt(localStorage.getItem('shape_month') || '0'))
  const [chats, setChats] = useState([{ id: 1, name: 'IA Coach Meta', type: 'ai', last: 'Sou a IA da Meta, crio treinos + imagens sozinha!' }])
  const [activeChat, setActiveChat] = useState(null)
  const [messages, setMessages] = useState([{ id: 1, sender: 'ai', text: 'Fala! Sou a IA da Meta (Llama). Me diga: Academia, Box, CrossFit? Eu crio exercícios + imagens automaticamente!' }])
  const [newMsg, setNewMsg] = useState('')
  const [aiTyping, setAiTyping] = useState(false)
  const [showNewModality, setShowNewModality] = useState(false)
  const [newModalityPrompt, setNewModalityPrompt] = useState('')
  const [showEvolutionChat, setShowEvolutionChat] = useState(false)
  const [goals, setGoals] = useState(JSON.parse(localStorage.getItem('shape_goals') || '[]'))
  const [toast, setToast] = useState('')

  useEffect(() => { localStorage.setItem('shape_done', JSON.stringify(completed)) }, [completed])
  useEffect(() => { localStorage.setItem('shape_modalities', JSON.stringify(modalities)) }, [modalities])
  useEffect(() => { localStorage.setItem('shape_exercises', JSON.stringify(exercises)) }, [exercises])
  useEffect(() => { localStorage.setItem('shape_goals', JSON.stringify(goals)) }, [goals])
  useEffect(() => { localStorage.setItem('shape_month', String(monthProgress)) }, [monthProgress])
  useEffect(() => { if (monthProgress >= 30) { setShowEvolutionChat(true); setTab('chat') } }, [monthProgress])

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000) }

  const handleCreateAccount = () => {
    if (!username.trim()) { showToast('Digite seu nome'); return }
    const uid = '@' + username.toLowerCase().replace(/\s/g, '_') + '_' + Math.random().toString(36).substring(2, 6)
    setUniqueId(uid)
    localStorage.setItem('shape_username', username)
    localStorage.setItem('shape_uid', uid)
    setAppStage('onboarding')
    showToast('ID criado: ' + uid)
  }

  const handleSportSelect = (s) => { setSport(s); localStorage.setItem('shape_sport', s); showToast('Selecionado: ' + s) }
  const handleAgeSave = () => {
    const d = parseInt(dob.d) || 1; const m = parseInt(dob.m) || 1; const y = parseInt(dob.y) || 2000
    const calcAge = new Date().getFullYear() - y
    setAge(String(calcAge)); localStorage.setItem('shape_age', String(calcAge)); localStorage.setItem('shape_dob', JSON.stringify(dob))
    setOnboardStep(3)
  }
  const handleTrained = (type) => { setTrainedBefore(type); localStorage.setItem('shape_trained', type); localStorage.setItem('shape_trained_desc', trainedDesc); setOnboardStep(4) }

  const handleFinishOnboarding = async () => {
    setAiTyping(true)
    const prompt = `Crie treino para ${sport}, idade ${age} anos, experiência: ${trainedBefore} - ${trainedDesc}`
    const modality = await createModalityWithMetaAI(prompt)
    const exsWithImg = await Promise.all((modality.exercises || []).map(async (ex, i) => {
      const img = await generateExerciseImage(ex.name || ex)
      return { id: Date.now() + i, name: ex.name || ex, sets: ex.sets || '3x 12', muscle: ex.muscle || 'geral', image: img, auto: true }
    }))
    setExercises(exsWithImg)
    setModalities([{ ...modality, id: Date.now(), exercises: exsWithImg }])
    setAiTyping(false)
    localStorage.setItem('shape_onboarding_done', 'true')
    setAppStage('main')
    showToast('Rotina criada pela IA da Meta!')
  }

  const handleCreateModality = async () => {
    if (!newModalityPrompt.trim()) return
    setAiTyping(true)
    const modality = await createModalityWithMetaAI(newModalityPrompt)
    const exsWithImg = await Promise.all((modality.exercises || []).map(async (ex, i) => {
      const img = await generateExerciseImage(ex.name || ex)
      return { id: Date.now() + i, name: ex.name || ex, sets: ex.sets || '3x 12', muscle: ex.muscle || 'geral', image: img, auto: true }
    }))
    setExercises(prev => [...exsWithImg, ...prev])
    setModalities(m => [...m, { ...modality, id: Date.now(), exercises: exsWithImg }])
    setAiTyping(false)
    setShowNewModality(false)
    setNewModalityPrompt('')
    showToast(modality.name + ' criado com ' + exsWithImg.length + ' exercícios + imagens IA')
  }

  const defaultExs = exercises.length ? exercises : [
    { id: 1, name: 'Supino Reto', sets: '4x 8-12', image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400', muscle: 'peito' },
    { id: 2, name: 'Agachamento Livre', sets: '4x 10', image: 'https://images.unsplash.com/photo-1434608519344-49d77a699e1d?w=400', muscle: 'pernas' },
    { id: 3, name: 'Puxada Frente', sets: '4x 12', image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400', muscle: 'costas' },
  ]

  if (appStage === 'login') {
    return (
      <div className="min-h-screen w-full max-w-[430px] mx-auto bg-gradient-to-br from-[#0A0A0B] to-[#1A1A1C] flex flex-col items-center justify-center p-6">
        <h1 className="text-4xl font-black mb-2">SHAPE <span className="text-[#D4FF32]">AI</span></h1>
        <p className="text-xs opacity-60 mb-8">IA da Meta cria treinos + imagens sozinha</p>
        <div className="w-full bg-white/[0.06] rounded-[24px] p-6 border border-white/10 space-y-4">
          <input value={username} onChange={e => setUsername(e.target.value)} placeholder="Nome de usuário" className="w-full p-4 rounded-xl bg-black/40 border border-white/10 text-white" />
          <button onClick={handleCreateAccount} className="w-full py-4 rounded-full bg-white text-black font-black">Criar conta - Gerar ID único</button>
          <button onClick={handleCreateAccount} className="w-full py-4 rounded-full bg-[#D4FF32] text-black font-black flex items-center justify-center gap-2">🔐 Entrar com Google</button>
          <p className="text-[10px] opacity-40 text-center">Ao criar, seu ID único será @nome_xxxx e salvo no banco</p>
        </div>
        {toast && <div className="fixed bottom-20 px-4 py-2 rounded-full bg-[#D4FF32] text-black text-xs font-bold">{toast}</div>}
      </div>
    )
  }

  if (appStage === 'onboarding') {
    return (
      <div className="min-h-screen w-full max-w-[430px] mx-auto bg-[#0A0A0B] flex flex-col p-6">
        <div className="flex gap-2 mb-6">{[1,2,3,4].map(s => <div key={s} className={`h-1 flex-1 rounded-full ${onboardStep >= s ? 'bg-[#D4FF32]' : 'bg-white/10'}`}></div>)}</div>
        {onboardStep === 1 && (
          <div>
            <h2 className="text-2xl font-black">Qual seu esporte?</h2><p className="text-sm opacity-60 mb-4">Escolha sua modalidade principal</p>
            <div className="grid grid-cols-2 gap-3">{[
              { name: 'Academia - Musculação', icon: '💪' }, { name: 'Boxe - Luta', icon: '🥊' }, { name: 'CrossFit - Funcional', icon: '🔥' }, { name: 'Yoga - Flexibilidade', icon: '🧘' }, { name: 'Corrida - Cardio', icon: '🏃' }, { name: 'Calistenia - Peso', icon: '🤸' }
            ].map(s => (
              <button key={s.name} onClick={() => handleSportSelect(s.name)} className={`p-4 rounded-[20px] border text-left ${sport === s.name ? 'bg-[#D4FF32] text-black border-[#D4FF32]' : 'bg-white/[0.06] border-white/10'}`}><span className="text-2xl">{s.icon}</span><p className="font-bold text-sm mt-2">{s.name}</p></button>
            ))}</div>
            {sport && <button onClick={() => setOnboardStep(2)} className="w-full mt-6 py-4 rounded-full bg-[#D4FF32] text-black font-black">Continuar para idade - {sport}</button>}
          </div>
        )}
        {onboardStep === 2 && (
          <div>
            <h2 className="text-2xl font-black">Data de nascimento</h2><p className="text-sm opacity-60 mb-4">Para criar exercícios pra sua faixa etária</p>
            <div className="flex gap-2"><input value={dob.d} onChange={e => setDob({ ...dob, d: e.target.value })} placeholder="Dia" className="w-1/3 p-4 rounded-xl bg-white/10 border border-white/10" /><input value={dob.m} onChange={e => setDob({ ...dob, m: e.target.value })} placeholder="Mês" className="w-1/3 p-4 rounded-xl bg-white/10 border border-white/10" /><input value={dob.y} onChange={e => setDob({ ...dob, y: e.target.value })} placeholder="Ano" className="w-1/3 p-4 rounded-xl bg-white/10 border border-white/10" /></div>
            <p className="text-xs opacity-60 mt-2">Você tem {age || '?'} anos</p>
            <button onClick={handleAgeSave} className="w-full mt-6 py-4 rounded-full bg-[#D4FF32] text-black font-black">Salvar idade e continuar</button>
          </div>
        )}
        {onboardStep === 3 && (
          <div>
            <h2 className="text-2xl font-black">Já treinou antes?</h2>
            <textarea value={trainedDesc} onChange={e => setTrainedDesc(e.target.value)} placeholder="Descreva o que já treinou, há quanto tempo..." className="w-full h-32 p-4 rounded-xl bg-white/10 border border-white/10 mt-4"></textarea>
            <div className="flex gap-3 mt-4"><button onClick={() => handleTrained('com experiência')} className="flex-1 py-4 rounded-full bg-white text-black font-bold">Avançar com experiência</button><button onClick={() => handleTrained('nunca')} className="flex-1 py-4 rounded-full bg-white/10 font-bold">Nunca treinei antes</button></div>
          </div>
        )}
        {onboardStep === 4 && (
          <div className="flex flex-col items-center justify-center flex-1 text-center">
            <div className="w-20 h-20 rounded-full bg-[#D4FF32]/20 flex items-center justify-center animate-pulse mb-4"><span className="text-3xl">🤖</span></div>
            <h2 className="text-xl font-black">IA da Meta criando sua rotina única...</h2>
            <div className="w-full h-2 bg-white/10 rounded-full mt-6 overflow-hidden"><div className="h-full bg-[#D4FF32] animate-[width_3s_ease-in-out]" style={{ width: aiTyping ? '80%' : '100%' }}></div></div>
            <div className="text-left w-full mt-6 space-y-2 text-xs opacity-70"><p>✓ Analisando idade {age} anos...</p><p>✓ Analisando esporte {sport}...</p><p>✓ Experiência: {trainedBefore}...</p><p>✓ Gerando {trainedDesc ? 'treino personalizado' : 'rotina iniciante'}...</p><p>✓ Buscando/criando imagens para cada exercício...</p></div>
            <button onClick={handleFinishOnboarding} className="w-full mt-8 py-4 rounded-full bg-[#D4FF32] text-black font-black">{aiTyping ? 'IA pensando...' : 'Ir para Início com tudo novo'}</button>
          </div>
        )}
        {toast && <div className="fixed bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-[#D4FF32] text-black text-xs font-bold">{toast}</div>}
      </div>
    )
  }

  return (
    <div className="min-h-screen w-full max-w-[430px] mx-auto bg-[#0A0A0B] text-white flex flex-col overflow-hidden border-x border-white/10">
      <div className="p-4 flex justify-between items-center backdrop-blur-xl bg-white/[0.06] border-b border-white/10 sticky top-0 z-10">
        <div><h1 className="font-black text-xl">SHAPE <span className="text-[#D4FF32]">v4</span></h1><p className="text-[10px] opacity-60">{uniqueId} • {sport} • {age}a</p></div>
        <button onClick={() => setTab('ajustes')} className="px-3 py-1 rounded-full bg-white/10 text-xs">{username}</button>
      </div>

      {tab === 'treinos' && (
        <div className="p-3 bg-[#D4FF32]/10 border-b border-[#D4FF32]/20">
          <div className="flex justify-between text-[10px] font-bold"><span>Progresso 1 mês</span><span>Dia {monthProgress}/30 - Nível {Math.floor(monthProgress / 5) + 1}</span></div>
          <div className="h-2 bg-black/40 rounded-full mt-1 overflow-hidden"><div className="h-full bg-[#D4FF32] transition-all" style={{ width: `${(monthProgress / 30) * 100}%` }}></div></div>
          <div className="flex gap-1 mt-2">{Array.from({ length: 30 }).map((_, i) => <div key={i} className={`w-2 h-2 rounded-full ${i < monthProgress ? 'bg-[#D4FF32]' : 'bg-white/10'}`}></div>)}</div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 pb-24">
        {tab === 'hoje' && (
          <div className="space-y-4">
            <div className="rounded-[24px] p-5 bg-[#D4FF32]/10 border border-[#D4FF32]/20"><p className="text-sm opacity-60">Olá, {username} 🔥 {sport}</p><h2 className="text-xl font-black mt-1">Treino de hoje - {defaultExs.length} exercícios criados pela IA</h2></div>
            {defaultExs.map(ex => (
              <div key={ex.id} className="rounded-[20px] bg-white/[0.06] border border-white/10 p-3 flex gap-3 items-center">
                <img src={ex.image} className="w-16 h-16 rounded-[16px] object-cover" alt={ex.name} />
                <div className="flex-1"><p className="font-bold text-sm">{ex.name} {ex.auto && <span className="text-[8px] px-1 rounded bg-[#D4FF32] text-black">IA</span>}</p><p className="text-xs opacity-60">{ex.sets} • {ex.muscle}</p></div>
                <button onClick={() => setCompleted(p => p.includes(ex.id) ? p.filter(x => x !== ex.id) : [...p, ex.id])} className={`px-4 py-2 rounded-full text-xs font-bold ${completed.includes(ex.id) ? 'bg-green-500 text-black' : 'bg-white/10'}`}>{completed.includes(ex.id) ? 'Feito ✓' : `Concluir ${ex.name.split(' ')[0]}`}</button>
              </div>
            ))}
            <button onClick={() => { if (completed.length === defaultExs.length) { setMonthProgress(m => m + 1); setCompleted([]); showToast('Dia finalizado! +1 nível'); } else { showToast('Complete todos os exercícios') } }} className="w-full py-3 rounded-full bg-[#D4FF32] text-black font-bold">Finalizar dia - Dia {monthProgress + 1}</button>
            <button onClick={() => setShowNewModality(true)} className="w-full py-3 rounded-full bg-white/10 font-bold">Criar nova modalidade com IA + imagens</button>
          </div>
        )}

        {tab === 'treinos' && (
          <div className="space-y-3">
            <h2 className="font-black">Modalidades IA - Imagens auto</h2>
            <div className="grid grid-cols-2 gap-3">{modalities.map(m => (<div key={m.id} className="rounded-[20px] bg-white/[0.06] border border-white/10 p-3"><p className="text-xl">{m.icon || '🥊'}</p><p className="font-bold text-sm">{m.name}</p><p className="text-[10px] opacity-60">{m.exercises?.length || 0} ex • IA</p></div>))}</div>
            <button onClick={() => setShowNewModality(true)} className="w-full py-3 rounded-full bg-white/10 font-bold">Criar modalidade com IA da Meta</button>
          </div>
        )}

        {tab === 'chat' && (
          <div>
            {!activeChat ? (
              <div className="space-y-3">
                <h2 className="font-black">Chat IA - Análise automática</h2>
                {showEvolutionChat && (
                  <div className="p-4 rounded-[20px] bg-purple-500/20 border border-purple-500/40">
                    <p className="font-bold text-sm">🎉 Mês completo! IA vai analisar seu progresso</p><p className="text-xs opacity-70 mt-1">Peso, destaque, nível atual</p>
                    <div className="flex gap-2 mt-3"><button onClick={() => { showToast('Treinos evoluídos!'); setMonthProgress(0); setShowEvolutionChat(false) }} className="flex-1 py-2 rounded-full bg-[#D4FF32] text-black text-xs font-bold">Melhorar treinos agora</button><button onClick={() => setShowEvolutionChat(false)} className="flex-1 py-2 rounded-full bg-white/10 text-xs">Agora não</button></div>
                  </div>
                )}
                <button onClick={() => setActiveChat({ name: 'IA Coach Meta' })} className="w-full text-left p-3 rounded-[20px] bg-white/[0.06] border border-white/10"><p className="font-bold text-sm">IA Coach Meta - Privado</p><p className="text-xs opacity-60">Cria treinos + imagens sozinha</p></button>
              </div>
            ) : (
              <div className="flex flex-col h-[60vh]">
                <button onClick={() => setActiveChat(null)} className="self-start px-3 py-1 rounded-full bg-white/10 text-xs mb-3">Voltar para lista</button>
                <div className="flex-1 overflow-y-auto space-y-2">{messages.map(m => <div key={m.id} className={`max-w-[80%] p-3 rounded-[18px] text-sm ${m.sender === 'me' ? 'ml-auto bg-[#D4FF32] text-black' : 'bg-white/10'}`}><p>{m.text}</p></div>)}{aiTyping && <p className="text-xs opacity-60">IA criando...</p>}</div>
                <div className="flex gap-2 mt-3"><input value={newMsg} onChange={e => setNewMsg(e.target.value)} placeholder="Fale com a IA..." className="flex-1 p-3 rounded-full bg-white/10 border border-white/10 text-sm" /><button onClick={async () => { if (!newMsg.trim()) return; const um = { id: Date.now(), sender: 'me', text: newMsg }; setMessages(m => [...m, um]); setNewMsg(''); setAiTyping(true); const r = await chatWithMetaAI([{ role: 'user', content: um.text }], 'chat'); setAiTyping(false); setMessages(m => [...m, { id: Date.now() + 1, sender: 'ai', text: r.content }]) }} className="px-4 py-2 rounded-full bg-[#D4FF32] text-black font-bold text-sm">Enviar</button></div>
              </div>
            )}
          </div>
        )}

        {tab === 'ajustes' && (
          <div className="space-y-3">
            <h2 className="font-black">Ajustes Profissionais</h2>
            <div className="p-3 rounded-[20px] bg-white/[0.06] border border-white/10 text-xs space-y-1"><p>ID: {uniqueId}</p><p>Esporte: {sport}</p><p>Idade: {age}</p><p>Treino: {trainedBefore}</p></div>
            <button onClick={() => { localStorage.clear(); location.reload() }} className="w-full py-3 rounded-full bg-red-500/20 border border-red-500/30 text-red-400 text-sm">Zerar Onboarding e Fábrica</button>
          </div>
        )}

        {(tab === 'metas' || tab === 'nutri' || tab === 'progresso') && <div className="text-center py-20 opacity-60 text-sm">Tab {tab} - profissional, dados salvos no banco</div>}

        {showNewModality && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur flex items-center justify-center p-4 z-50">
            <div className="bg-[#1A1A1C] rounded-[24px] p-5 w-full max-w-sm border border-white/10">
              <h3 className="font-bold">Criar com IA + Imagens Auto</h3>
              <p className="text-[11px] opacity-60 my-2">Ex: "Quero Box 3x semana cardio"</p>
              <textarea value={newModalityPrompt} onChange={e => setNewModalityPrompt(e.target.value)} className="w-full p-3 rounded-xl bg-white/10 border border-white/10 h-24 text-sm" placeholder="Descreva..."></textarea>
              <div className="flex gap-2 mt-3"><button onClick={handleCreateModality} className="flex-1 py-3 rounded-full bg-[#D4FF32] text-black font-bold text-sm">{aiTyping ? 'IA criando exercícios + imagens...' : 'Gerar com IA da Meta'}</button><button onClick={() => setShowNewModality(false)} className="flex-1 py-3 rounded-full bg-white/10 text-sm">Cancelar</button></div>
            </div>
          </div>
        )}

        {toast && <div className="fixed bottom-20 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-[#D4FF32] text-black text-xs font-bold z-50">{toast}</div>}
      </div>

      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-black/80 backdrop-blur-2xl border-t border-white/10 flex justify-around py-2">
        {[{ id: 'hoje', l: 'Hoje', i: '🏠' }, { id: 'treinos', l: 'Treinos', i: '💪' }, { id: 'chat', l: 'Chat IA', i: '🤖' }, { id: 'ajustes', l: 'Ajustes', i: '⚙️' }].map(t => <button key={t.id} onClick={() => setTab(t.id)} className={`flex flex-col items-center px-3 py-1 rounded-full ${tab === t.id ? 'bg-white text-black' : 'opacity-60'}`}><span>{t.i}</span><span className="text-[9px]">{t.l}</span></button>)}
      </div>
    </div>
  )
}
