import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

interface ConvertIntakeRequest {
  intakeFormId: string
  projectName?: string
  assignedAdminId?: string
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

    // Parse request body
    const { intakeFormId, projectName, assignedAdminId }: ConvertIntakeRequest = await req.json()

    if (!intakeFormId) {
      return new Response(
        JSON.stringify({ error: 'Intake form ID is required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Get the intake form
    const { data: intakeForm, error: intakeError } = await supabaseAdmin
      .from('intake_forms')
      .select('*')
      .eq('id', intakeFormId)
      .single()

    if (intakeError || !intakeForm) {
      return new Response(
        JSON.stringify({ error: 'Intake form not found' }),
        { 
          status: 404, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Get user profile for the intake form
    const { data: userProfile } = await supabaseAdmin
      .from('user_profiles')
      .select('id')
      .eq('email', intakeForm.email)
      .single()

    // Create project - even if user profile doesn't exist yet
    const { data: newProject, error: projectError } = await supabaseAdmin
      .from('projects')
      .insert({
        intake_form_id: intakeFormId,
        user_id: userProfile?.id || null, // Allow null if user profile doesn't exist
        assigned_admin_id: assignedAdminId || user.id,
        project_name: projectName || intakeForm.business_name,
        project_type: intakeForm.website_type,
        status: 'active',
        progress_percentage: 0,
        current_milestone: 1,
        total_milestones: 6
      })
      .select()
      .single()

    if (projectError) {
      console.error('Error creating project:', projectError)
      return new Response(
        JSON.stringify({ error: `Failed to create project: ${projectError.message}` }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Create default milestones for the project
    const { error: milestonesError } = await supabaseAdmin.rpc('create_default_milestones', {
      project_id_param: newProject.id
    })

    if (milestonesError) {
      console.error('Error creating milestones:', milestonesError)
      // Don't fail the entire operation, just log the error
    }

    // Update intake form status to in_progress and link to project
    const { error: updateError } = await supabaseAdmin
      .from('intake_forms')
      .update({
        status: 'in_progress',
        project_id: newProject.id,
        assigned_admin_id: assignedAdminId || user.id,
        updated_at: new Date().toISOString()
      })
      .eq('id', intakeFormId)

    if (updateError) {
      console.error('Error updating intake form:', updateError)
      // Clean up the created project
      await supabaseAdmin.from('projects').delete().eq('id', newProject.id)
      
      return new Response(
        JSON.stringify({ error: `Failed to update intake form: ${updateError.message}` }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    console.log('✅ Successfully converted intake to project:', {
      intakeFormId,
      projectId: newProject.id,
      projectName: newProject.project_name,
      userEmail: intakeForm.email
    })

    return new Response(
      JSON.stringify({ 
        success: true, 
        project: newProject,
        message: 'Intake form successfully converted to project'
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Unexpected error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})