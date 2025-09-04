import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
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

    // Get the authorization header
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Missing authorization header' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Create Supabase client with service role key for admin operations
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Verify the requesting user is an admin
    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token)
    
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid authorization' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Check if the requesting user is an admin
    const { data: profile } = await supabaseAdmin
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (!profile || profile.role !== 'admin') {
      return new Response(
        JSON.stringify({ error: 'Insufficient permissions' }),
        { 
          status: 403, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    const calendlyApiKey = Deno.env.get('CALENDLY_API_KEY')
    if (!calendlyApiKey) {
      return new Response(
        JSON.stringify({ error: 'Calendly API key not configured' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    const calendlyHeaders = {
      'Authorization': `Bearer ${calendlyApiKey}`,
      'Content-Type': 'application/json',
    }

    // Step 1: Get User URI
    const userUriResponse = await fetch('https://api.calendly.com/users/me', { 
      headers: calendlyHeaders 
    })

    if (!userUriResponse.ok) {
      throw new Error(`Failed to fetch user URI: ${userUriResponse.statusText}`)
    }

    const userData = await userUriResponse.json()
    const userUri = userData.resource.uri

    // Step 2: List Scheduled Events
    const scheduledEventsUrl = new URL('https://api.calendly.com/scheduled_events')
    scheduledEventsUrl.searchParams.append('user', userUri)
    scheduledEventsUrl.searchParams.append('status', 'active')
    
    const scheduledEventsResponse = await fetch(scheduledEventsUrl.toString(), {
      headers: calendlyHeaders
    })

    if (!scheduledEventsResponse.ok) {
      throw new Error(`Failed to fetch scheduled events: ${scheduledEventsResponse.statusText}`)
    }

    const eventsData = await scheduledEventsResponse.json()

    // Step 3: For each event, fetch invitee details
    const eventsWithInvitees = await Promise.all(
      eventsData.collection.map(async (event: any) => {
        try {
          const inviteeResponse = await fetch(`${event.uri}/invitees`, { 
            headers: calendlyHeaders 
          })
          
          if (inviteeResponse.ok) {
            const inviteeData = await inviteeResponse.json()
            return {
              ...event,
              invitees: inviteeData.collection,
            }
          } else {
            return {
              ...event,
              invitees: [],
            }
          }
        } catch (error) {
          console.error('Error fetching invitees for event:', event.uri, error)
          return {
            ...event,
            invitees: [],
          }
        }
      })
    )

    return new Response(
      JSON.stringify({ 
        success: true, 
        bookings: eventsWithInvitees 
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error fetching Calendly bookings:', error)
    return new Response(
      JSON.stringify({ 
        error: error.message || 'Internal server error' 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})