import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { heroName, level, lastWorkout, userStats } = await req.json()

    const prompt = `Você é o Mestre da Guilda de um RPG de academia chamado GymRPG. 
    O herói se chama ${heroName} e está no nível ${level}. 
    Biometria: Peso ${userStats?.weight}kg, Altura ${userStats?.height}cm, Objetivo: ${userStats?.goal}.
    Cargas atuais: ${JSON.stringify(userStats?.currentLoadData)}.
    ${lastWorkout ? `O último treino dele foi: ${lastWorkout}.` : ''}
    Dê uma sugestão de treino específica (ajustada para o objetivo) ou uma dica motivacional curta (máximo 150 caracteres) com temática de RPG/Fantasia para ele hoje. 
    Seja épico e encorajador. Use Português do Brasil.`

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('LOVABLE_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: 'Você é um mestre de RPG motivacional.' },
          { role: 'user', content: prompt }
        ],
        max_tokens: 150,
      }),
    })

    const data = await response.json()
    console.log('AI Response:', JSON.stringify(data))

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error('Resposta inválida da IA')
    }

    const suggestion = data.choices[0].message.content

    return new Response(
      JSON.stringify({ suggestion }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    )
  }
})
