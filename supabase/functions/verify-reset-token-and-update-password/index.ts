import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

interface VerifyResetTokenRequest {
  email: string
  token: string
  newPassword: string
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

    // Create Supabase client with service role key
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Parse request body
    const { email, token, newPassword }: VerifyResetTokenRequest = await req.json()

    if (!email || !token || !newPassword) {
      return new Response(
        JSON.stringify({ error: 'Email, token, and new password are required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Get user profile with reset token
    const { data: userProfile, error: profileError } = await supabase
      .from('user_profiles')
      .select('id, email, reset_token, reset_token_expires_at')
      .eq('email', email)
      .single()

    if (profileError || !userProfile) {
      return new Response(
        JSON.stringify({ error: 'Invalid reset request' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Validate reset token
    if (!userProfile.reset_token || userProfile.reset_token !== token) {
      return new Response(
        JSON.stringify({ error: 'Invalid or expired reset token' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Check if token has expired
    if (!userProfile.reset_token_expires_at || new Date() > new Date(userProfile.reset_token_expires_at)) {
      // Clear expired token
      await supabase
        .from('user_profiles')
        .update({
          reset_token: null,
          reset_token_expires_at: null,
          updated_at: new Date().toISOString()
        })
        .eq('id', userProfile.id)

      return new Response(
        JSON.stringify({ error: 'Reset token has expired' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Update user password using admin client
    const { error: passwordError } = await supabase.auth.admin.updateUserById(
      userProfile.id,
      { password: newPassword }
    )

    if (passwordError) {
      console.error('Error updating password:', passwordError)
      return new Response(
        JSON.stringify({ error: 'Failed to update password' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Clear reset token (single-use)
    const { error: clearTokenError } = await supabase
      .from('user_profiles')
      .update({
        reset_token: null,
        reset_token_expires_at: null,
        updated_at: new Date().toISOString()
      })
      .eq('id', userProfile.id)

    if (clearTokenError) {
      console.error('Error clearing reset token:', clearTokenError)
      // Don't fail the request since password was already updated
    }

    console.log(`✅ Password reset successful for user: ${userProfile.id}`)

    // Send confirmation email
    const mailgunDomain = Deno.env.get('MAILGUN_DOMAIN')
    const mailgunApiKey = Deno.env.get('MAILGUN_API_KEY')

    if (mailgunDomain && mailgunApiKey) {
      try {
        const confirmationEmailData = new FormData()
        confirmationEmailData.append('from', `CodeOfHonor.ai <noreply@${mailgunDomain}>`)
        confirmationEmailData.append('to', email)
        confirmationEmailData.append('subject', 'Password Reset Successful - CodeOfHonor.ai')
        confirmationEmailData.append('html', `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #10b981; color: white; padding: 20px; text-align: center;">
              <h1>CodeOfHonor.ai</h1>
              <h2>Password Reset Successful</h2>
            </div>
            
            <div style="padding: 20px; background: #f9fafb;">
              <p>Hello,</p>
              
              <p>Your password has been successfully reset for your CodeOfHonor.ai account.</p>
              
              <div style="background: #d1fae5; border: 1px solid #10b981; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <p style="margin: 0; color: #065f46;"><strong>Security Notice:</strong> If you did not request this password reset, please contact our support team immediately at <a href="mailto:info@codeofhonor.ai">info@codeofhonor.ai</a></p>
              </div>
              
              <p>You can now sign in to your account using your new password.</p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${Deno.env.get('SITE_URL') || 'http://localhost:5173'}/login" 
                   style="background: #1e3a8a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
                  Sign In to Your Account
                </a>
              </div>
              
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

        await fetch(mailgunUrl, {
          method: 'POST',
          headers: { 'Authorization': authHeader },
          body: confirmationEmailData
        })
      } catch (emailError) {
        console.error('Error sending confirmation email:', emailError)
        // Don't fail the request since password was already updated
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Password reset successful'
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