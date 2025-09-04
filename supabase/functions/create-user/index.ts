import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

interface CreateUserRequest {
  email: string
  firstName: string
  lastName: string
  role: 'user' | 'manager' | 'developer'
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
    const { email, firstName, lastName, role }: CreateUserRequest = await req.json()

    if (!email || !firstName || !lastName || !role) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Generate a temporary password for the user
    const tempPassword = crypto.randomUUID()

    // Create user in auth.users table
    const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password: tempPassword,
      email_confirm: true, // Auto-confirm email for admin-created users
      user_metadata: {
        first_name: firstName,
        last_name: lastName,
        role: role
      }
    })

    if (createError) {
      console.error('Error creating user:', createError)
      return new Response(
        JSON.stringify({ error: `Failed to create user: ${createError.message}` }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    if (!newUser.user) {
      return new Response(
        JSON.stringify({ error: 'Failed to create user' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Create user profile with email_verified = true for admin-created users
    const { error: profileError } = await supabaseAdmin
      .from('user_profiles')
      .insert({
        id: newUser.user.id,
        email: email,
        first_name: firstName,
        last_name: lastName,
        role: role,
        status: 'active',
        product_type: 'basic',
        revisions_left: 0,
        email_verified: true // Admin-created users are pre-verified
      })

    if (profileError) {
      console.error('Error creating profile:', profileError)
      // If profile creation fails, we should clean up the auth user
      await supabaseAdmin.auth.admin.deleteUser(newUser.user.id)
      
      return new Response(
        JSON.stringify({ error: `Failed to create user profile: ${profileError.message}` }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Generate password reset link for the new user
    const { data: resetData, error: resetError } = await supabaseAdmin.auth.admin.generateLink({
      type: 'recovery',
      email: email,
      options: {
        redirectTo: `${Deno.env.get('SITE_URL') || 'http://localhost:3000'}/reset-password`
      }
    })

    // Send welcome email via Mailgun
    const mailgunDomain = Deno.env.get('MAILGUN_DOMAIN')
    const mailgunApiKey = Deno.env.get('MAILGUN_API_KEY')

    if (mailgunDomain && mailgunApiKey) {
      try {
        const welcomeEmailData = new FormData()
        welcomeEmailData.append('from', `CodeOfHonor.ai <noreply@${mailgunDomain}>`)
        welcomeEmailData.append('to', email)
        welcomeEmailData.append('subject', 'Welcome to CodeOfHonor.ai - Account Created')
        welcomeEmailData.append('html', `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #1e3a8a; color: white; padding: 20px; text-align: center;">
              <h1>Welcome to CodeOfHonor.ai</h1>
              <h2>Your Account Has Been Created</h2>
            </div>
            
            <div style="padding: 20px; background: #f9fafb;">
              <p>Dear ${firstName} ${lastName},</p>
              
              <p>Welcome to CodeOfHonor.ai! An administrator has created an account for you with the following details:</p>
              
              <div style="background: white; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #1e3a8a; margin-top: 0;">Account Information:</h3>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Role:</strong> ${role.charAt(0).toUpperCase() + role.slice(1)}</p>
                <p><strong>Status:</strong> Active</p>
              </div>
              
              <h3 style="color: #1e3a8a;">Getting Started</h3>
              <p>To access your account, you'll need to set up your password:</p>
              
              <ol>
                <li>Click the link below to set your password</li>
                <li>Create a secure password for your account</li>
                <li>Sign in to your dashboard at <a href="${Deno.env.get('SITE_URL') || 'http://localhost:3000'}/login">CodeOfHonor.ai</a></li>
              </ol>
              
              ${resetData?.action_link ? `
              <div style="text-align: center; margin: 30px 0;">
                <a href="${resetData.action_link}" 
                   style="background: #1e3a8a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                  Set Your Password
                </a>
              </div>
              ` : ''}
              
              <div style="background: #fef3c7; border: 1px solid #f59e0b; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <p style="margin: 0; color: #92400e;"><strong>Important:</strong> This password setup link will expire in 24 hours. If you need assistance, please contact our support team.</p>
              </div>
              
              <h3 style="color: #1e3a8a;">Need Help?</h3>
              <p>If you have any questions or need assistance, please don't hesitate to contact us:</p>
              <ul>
                <li>Email: <a href="mailto:info@codeofhonor.ai">info@codeofhonor.ai</a></li>
                <li>Phone: (206) 227-9124</li>
              </ul>
              
              <p>We're excited to have you as part of the CodeOfHonor.ai team!</p>
              
              <p style="margin-top: 30px;">
                <strong>The CodeOfHonor.ai Team</strong><br>
                <em>From Service to Success</em>
              </p>
            </div>
            
            <div style="background: #374151; color: white; padding: 15px; text-align: center; font-size: 12px;">
              <p>CodeOfHonor.ai | Largo, FL | (206) 227-9124</p>
              <p>Empowering Veterans with AI-Powered Digital Solutions</p>
            </div>
          </div>
        `)

        const mailgunUrl = `https://api.mailgun.net/v3/${mailgunDomain}/messages`
        const authHeader = `Basic ${btoa(`api:${mailgunApiKey}`)}`

        const emailResponse = await fetch(mailgunUrl, {
          method: 'POST',
          headers: { 'Authorization': authHeader },
          body: welcomeEmailData
        })

        if (!emailResponse.ok) {
          console.error('Failed to send welcome email')
        }
      } catch (emailError) {
        console.error('Error sending welcome email:', emailError)
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        user: {
          id: newUser.user.id,
          email: email,
          first_name: firstName,
          last_name: lastName,
          role: role,
          status: 'active',
          email_verified: true
        }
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