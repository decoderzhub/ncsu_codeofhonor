import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

interface RequestPasswordResetRequest {
  email: string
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

    // Create Supabase client
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Parse request body
    const { email }: RequestPasswordResetRequest = await req.json()

    if (!email) {
      return new Response(
        JSON.stringify({ error: 'Email is required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Check if user exists
    const { data: userProfile, error: userError } = await supabase
      .from('user_profiles')
      .select('id, email, first_name, last_name')
      .eq('email', email)
      .single()

    if (userError || !userProfile) {
      // For security, don't reveal if email exists or not
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'If an account with this email exists, a password reset link has been sent.'
        }),
        { 
          status: 200, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Generate secure reset token (UUID)
    const resetToken = crypto.randomUUID()
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000) // 1 hour from now

    // Update user profile with reset token
    const { error: updateError } = await supabase
      .from('user_profiles')
      .update({
        reset_token: resetToken,
        reset_token_expires_at: expiresAt.toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('email', email)

    if (updateError) {
      console.error('Error updating reset token:', updateError)
      return new Response(
        JSON.stringify({ error: 'Failed to generate reset token' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Send reset email via Mailgun
    const mailgunDomain = Deno.env.get('MAILGUN_DOMAIN')
    const mailgunApiKey = Deno.env.get('MAILGUN_API_KEY')
    const siteUrl = Deno.env.get('SITE_URL') || 'http://localhost:5173'

    if (!mailgunDomain || !mailgunApiKey) {
      return new Response(
        JSON.stringify({ error: 'Email service not configured' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    const resetUrl = `${siteUrl}/custom-reset-password?token=${resetToken}&email=${encodeURIComponent(email)}`

    const resetEmailData = new FormData()
    resetEmailData.append('from', `CodeOfHonor.ai <noreply@${mailgunDomain}>`)
    resetEmailData.append('to', email)
    resetEmailData.append('subject', 'Reset Your CodeOfHonor.ai Password')
    resetEmailData.append('html', `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #1e3a8a; color: white; padding: 20px; text-align: center;">
          <h1>CodeOfHonor.ai</h1>
          <h2>Password Reset Request</h2>
        </div>
        
        <div style="padding: 20px; background: #f9fafb;">
          <p>Hello ${userProfile.first_name || ''},</p>
          
          <p>You requested a password reset for your CodeOfHonor.ai account. Click the button below to reset your password:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" 
               style="background: #1e3a8a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
              Reset Your Password
            </a>
          </div>
          
          <p>Or copy and paste this link into your browser:</p>
          <p style="word-break: break-all; background: #f3f4f6; padding: 10px; border-radius: 4px; font-family: monospace; font-size: 12px;">
            ${resetUrl}
          </p>
          
          <div style="background: #fef3c7; border: 1px solid #f59e0b; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; color: #92400e;"><strong>Important:</strong> This link will expire in 1 hour. If you didn't request this password reset, please ignore this email and your password will remain unchanged.</p>
          </div>
          
          <p>If you're having trouble with the link above, please contact our support team at <a href="mailto:info@codeofhonor.ai">info@codeofhonor.ai</a></p>
          
          <p style="margin-top: 30px;">
            <strong>The CodeOfHonor.ai Team</strong><br>
            <em>From Service to Success</em>
          </p>
        </div>
        
        <div style="background: #374151; color: white; padding: 15px; text-align: center; font-size: 12px;">
          <p>CodeOfHonor.ai | Largo, FL | (206) 227-9124</p>
          <p>This is an automated message. Please do not reply to this email.</p>
        </div>
      </div>
    `)

    const mailgunUrl = `https://api.mailgun.net/v3/${mailgunDomain}/messages`
    const authHeader = `Basic ${btoa(`api:${mailgunApiKey}`)}`

    const emailResponse = await fetch(mailgunUrl, {
      method: 'POST',
      headers: { 'Authorization': authHeader },
      body: resetEmailData
    })

    if (!emailResponse.ok) {
      console.error('Failed to send reset email')
      return new Response(
        JSON.stringify({ error: 'Failed to send reset email' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    console.log(`✅ Password reset email sent to: ${email}`)

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'If an account with this email exists, a password reset link has been sent.',
        expiresIn: 3600 // 1 hour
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