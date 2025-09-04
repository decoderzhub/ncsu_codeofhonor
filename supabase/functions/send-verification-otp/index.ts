import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

interface SendOtpRequest {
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
    const { email }: SendOtpRequest = await req.json()

    if (!email) {
      return new Response(
        JSON.stringify({ error: 'Email is required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    const expiresAt = new Date(Date.now() + 60 * 1000) // 60 seconds from now

    // Update user profile with OTP
    const { error: updateError } = await supabase
      .from('user_profiles')
      .update({
        verification_code: otp,
        verification_expires: expiresAt.toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('email', email)

    if (updateError) {
      console.error('Error updating verification code:', updateError)
      return new Response(
        JSON.stringify({ error: 'Failed to generate verification code' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Send OTP via Mailgun
    const mailgunDomain = Deno.env.get('MAILGUN_DOMAIN')
    const mailgunApiKey = Deno.env.get('MAILGUN_API_KEY')

    if (!mailgunDomain || !mailgunApiKey) {
      return new Response(
        JSON.stringify({ error: 'Email service not configured' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    const otpEmailData = new FormData()
    otpEmailData.append('from', `CodeOfHonor.ai <noreply@${mailgunDomain}>`)
    otpEmailData.append('to', email)
    otpEmailData.append('subject', 'Your CodeOfHonor.ai Verification Code')
    otpEmailData.append('html', `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #1e3a8a; color: white; padding: 20px; text-align: center;">
          <h1>CodeOfHonor.ai</h1>
          <h2>Email Verification</h2>
        </div>
        
        <div style="padding: 20px; background: #f9fafb;">
          <p>Hello,</p>
          
          <p>You requested a verification code to access your CodeOfHonor.ai account. Please use the code below:</p>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
            <h2 style="color: #1e3a8a; font-size: 32px; letter-spacing: 4px; margin: 0;">${otp}</h2>
          </div>
          
          <div style="background: #fef3c7; border: 1px solid #f59e0b; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; color: #92400e;"><strong>Important:</strong> This code will expire in 60 seconds. If you didn't request this code, please ignore this email.</p>
          </div>
          
          <p>If you're having trouble accessing your account, please contact our support team at <a href="mailto:info@codeofhonor.ai">info@codeofhonor.ai</a></p>
          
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
      body: otpEmailData
    })

    if (!emailResponse.ok) {
      console.error('Failed to send OTP email')
      return new Response(
        JSON.stringify({ error: 'Failed to send verification code' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Verification code sent successfully',
        expiresIn: 60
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