import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

interface GenerateSowRequest {
  context: {
    project: {
      name: string
      type: string
      status: string
    }
    client?: {
      name: string
      business: string
      email: string
      phone: string
    }
    requirements?: {
      businessType: string
      websiteType: string
      goals: string[]
      designPreferences: string[]
      features: string[]
      timeline: string
      budget: string
      additionalInfo: string
    }
    meetingNotes?: string
    additionalContext?: string
    documentType: 'sow' | 'change_order'
  }
  parentSowContent?: string
  documentType: 'sow' | 'change_order'
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    // Only allow POST requests
    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        { 
          status: 405, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Get OpenAI API key from environment
    const openaiApiKey = Deno.env.get('OPENAI_API_KEY')
    if (!openaiApiKey) {
      return new Response(
        JSON.stringify({ error: 'OpenAI API key not configured' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Parse request body
    const { context, parentSowContent, documentType }: GenerateSowRequest = await req.json()

    if (!context || !context.project) {
      return new Response(
        JSON.stringify({ error: 'Project context is required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Build the prompt based on document type
    let prompt = ''
    let title = ''

    if (documentType === 'sow') {
      title = `Statement of Work - ${context.project.name}`
      prompt = `You are a professional business consultant creating a Statement of Work (SOW) for a veteran-owned web development company called CodeOfHonor.ai.

Project Details:
- Project Name: ${context.project.name}
- Project Type: ${context.project.type}
- Status: ${context.project.status}

${context.client ? `Client Information:
- Client Name: ${context.client.name}
- Business: ${context.client.business}
- Email: ${context.client.email}
- Phone: ${context.client.phone}` : ''}

${context.requirements ? `Project Requirements:
- Business Type: ${context.requirements.businessType}
- Website Type: ${context.requirements.websiteType}
- Goals: ${context.requirements.goals.join(', ')}
- Design Preferences: ${context.requirements.designPreferences.join(', ')}
- Special Features: ${context.requirements.features.join(', ')}
- Timeline: ${context.requirements.timeline}
- Budget: ${context.requirements.budget}
- Additional Info: ${context.requirements.additionalInfo}` : ''}

${context.meetingNotes ? `Meeting Notes:
${context.meetingNotes}` : ''}

${context.additionalContext ? `Additional Context:
${context.additionalContext}` : ''}

Create a comprehensive, professional Statement of Work that includes:

1. PROJECT OVERVIEW
2. SCOPE OF WORK (detailed deliverables)
3. TIMELINE & MILESTONES
4. ROLES & RESPONSIBILITIES
5. PAYMENT TERMS
6. TERMS & CONDITIONS
7. ACCEPTANCE CRITERIA

The SOW should be professional, detailed, and legally sound. Use clear language that both technical and non-technical stakeholders can understand. Include specific deliverables, timelines, and responsibilities for both CodeOfHonor.ai and the client.

Format the response as a complete, ready-to-send document with proper sections and professional formatting.`

    } else {
      title = `Change Order - ${context.project.name}`
      prompt = `You are a professional business consultant creating a Change Order for a veteran-owned web development company called CodeOfHonor.ai.

This is an amendment to an existing Statement of Work.

Original SOW Content:
${parentSowContent}

Project Details:
- Project Name: ${context.project.name}
- Project Type: ${context.project.type}

${context.meetingNotes ? `Meeting Notes (describing the changes):
${context.meetingNotes}` : ''}

${context.additionalContext ? `Additional Context:
${context.additionalContext}` : ''}

Create a professional Change Order that includes:

1. CHANGE ORDER SUMMARY
2. DESCRIPTION OF CHANGES
3. IMPACT ON SCOPE
4. IMPACT ON TIMELINE
5. IMPACT ON BUDGET
6. UPDATED DELIVERABLES
7. ROLES & RESPONSIBILITIES FOR CHANGES
8. APPROVAL REQUIREMENTS

The Change Order should clearly reference the original SOW, explain what is changing and why, and detail the impact on scope, timeline, and budget. It should be professional and legally sound.

Format the response as a complete, ready-to-send document with proper sections and professional formatting.`
    }

    // Call OpenAI API
    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are a professional business consultant specializing in creating detailed, legally sound statements of work and change orders for web development projects. Your documents should be comprehensive, clear, and professional.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 4000,
        temperature: 0.7,
      }),
    })

    if (!openaiResponse.ok) {
      const errorData = await openaiResponse.json()
      console.error('OpenAI API error:', errorData)
      throw new Error(`OpenAI API error: ${errorData.error?.message || 'Unknown error'}`)
    }

    const openaiData = await openaiResponse.json()
    const generatedContent = openaiData.choices[0]?.message?.content

    if (!generatedContent) {
      throw new Error('No content generated by OpenAI')
    }

    return new Response(
      JSON.stringify({ 
        success: true,
        title: title,
        content: generatedContent,
        documentType: documentType
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Unexpected error:', error)
    return new Response(
      JSON.stringify({ 
        error: error.message || 'Internal server error',
        details: error.toString()
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})