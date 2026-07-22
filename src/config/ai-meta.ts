// IA DA META - Cria exercícios + imagens automaticamente - SEM QUEBRAR LINHAS
// ENV: VITE_GROQ_API_KEY, VITE_UNSPLASH_KEY, VITE_PEXELS_KEY, VITE_AI_API_URL

export async function chatWithMetaAI(messages, context) {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY
  if (!apiKey) return { role: 'assistant', content: `IA Meta Mock: "${context || messages.slice(-1)[0]?.content}" - Vou criar exercícios + imagens! Coloque GROQ_API_KEY no .env` }
  const system = `Você é IA da Meta do app SHAPE. Crie treinos em PT-BR. ${context || ''}`
  try {
    const res = await fetch(`${import.meta.env.VITE_AI_API_URL || 'https://api.groq.com/openai/v1'}/chat/completions`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: import.meta.env.VITE_META_MODEL || 'llama-3.1-70b-versatile', messages: [{ role: 'system', content: system }, ...messages], temperature: 0.7 })
    })
    const data = await res.json()
    return data.choices?.[0]?.message || { role: 'assistant', content: 'Erro IA' }
  } catch (e) { return { role: 'assistant', content: 'Erro: ' + e.message } }
}

export async function generateExerciseImage(exerciseName) {
  const clean = exerciseName.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim()
  const unsplashKey = import.meta.env.VITE_UNSPLASH_KEY
  const pexelsKey = import.meta.env.VITE_PEXELS_KEY
  if (unsplashKey) {
    try {
      const r = await fetch(`https://api.unsplash.com/search/photos?query=${encodeURIComponent(clean + ' gym exercise')}&per_page=1`, { headers: { Authorization: `Client-ID ${unsplashKey}` } })
      const d = await r.json()
      if (d.results?.[0]?.urls?.small) return d.results[0].urls.small
    } catch {}
  }
  if (pexelsKey) {
    try {
      const r = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(clean + ' gym')}&per_page=1`, { headers: { Authorization: pexelsKey } })
      const d = await r.json()
      if (d.photos?.[0]?.src?.medium) return d.photos[0].src.medium
    } catch {}
  }
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(clean + ' gym exercise photorealistic professional 4k, fitness model')}?width=400&height=400&nologo=true&seed=${Math.floor(Math.random() * 1000)}`
}

export async function createModalityWithMetaAI(userPrompt) {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY
  if (!apiKey) {
    return { name: userPrompt.split(' ').slice(0, 2).join(' ') || 'Box', icon: '🥊', description: 'Criado por IA mock', exercises: [{ name: 'Pular Corda', sets: '4x 60s', muscle: 'cardio' }, { name: 'Sombra Box', sets: '3x 3min', muscle: 'luta' }, { name: 'Burpee', sets: '4x 15', muscle: 'full' }] }
  }
  const sys = `Você é criador de treinos SHAPE. Usuário: "${userPrompt}" Retorne APENAS JSON: {"name":"Nome","icon":"🥊","description":"...","exercises":[{"name":"Ex","sets":"3x 12","muscle":"peito"}]} 6-8 exercícios específicos.`
  try {
    const res = await fetch(`${import.meta.env.VITE_AI_API_URL || 'https://api.groq.com/openai/v1'}/chat/completions`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: import.meta.env.VITE_META_MODEL || 'llama-3.1-70b-versatile', messages: [{ role: 'system', content: sys }, { role: 'user', content: userPrompt }], temperature: 0.8 })
    })
    const data = await res.json()
    const content = data.choices?.[0]?.message?.content || '{}'
    const m = content.match(/\{.*\}/s)
    return m ? JSON.parse(m[0]) : { name: 'Custom', icon: '💪', exercises: [{ name: 'Exercício 1', sets: '3x12' }] }
  } catch { return { name: 'Box', icon: '🥊', exercises: [{ name: 'Pular Corda', sets: '4x 60s' }] } }
}
