import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

interface ContactFormData {
  name: string;
  email: string;
  message: string;
}

serve(async (req) => {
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

    // Parse request body
    const formData: ContactFormData = await req.json()

    // Validate required fields
    if (!formData.name || !formData.email || !formData.message) {
      return new Response(
        JSON.stringify({ error: 'Name, email, and message are required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      return new Response(
        JSON.stringify({ error: 'Invalid email format' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Get Mailgun configuration
    const mailgunDomain = Deno.env.get('MAILGUN_DOMAIN')
    const mailgunApiKey = Deno.env.get('MAILGUN_API_KEY')

    if (!mailgunDomain || !mailgunApiKey) {
      console.error('Missing Mailgun configuration')
      return new Response(
        JSON.stringify({ error: 'Email service not configured' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Prepare email to admin (darin@codeofhonor.ai)
    const adminEmailData = new FormData()
    adminEmailData.append('from', `CodeOfHonor.ai Contact Form <noreply@${mailgunDomain}>`)
    adminEmailData.append('to', 'darin@codeofhonor.ai,kasi@codeofhonor.ai')
    adminEmailData.append('subject', `New Contact Form Message from ${formData.name}`)
    adminEmailData.append('html', `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #1e3a8a; color: white; padding: 20px; text-align: center;">
          <h1>CodeOfHonor.ai</h1>
          <h2>New Contact Form Message</h2>
        </div>
        
        <div style="padding: 20px; background: #f9fafb;">
          <h3 style="color: #1e3a8a;">Contact Information</h3>
          <div style="background: white; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <p><strong>Name:</strong> ${formData.name}</p>
            <p><strong>Email:</strong> <a href="mailto:${formData.email}">${formData.email}</a></p>
          </div>
          
          <h3 style="color: #1e3a8a;">Message</h3>
          <div style="background: white; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <p style="white-space: pre-wrap;">${formData.message}</p>
          </div>
          
          <div style="background: #1e3a8a; color: white; padding: 15px; border-radius: 8px; text-align: center;">
            <p><strong>Submitted:</strong> ${new Date().toLocaleString()}</p>
            <p><strong>Reply to:</strong> <a href="mailto:${formData.email}" style="color: #fbbf24;">${formData.email}</a></p>
          </div>
        </div>
      </div>
    `)

    // Prepare confirmation email to user
    const userEmailData = new FormData()
    userEmailData.append('from', `CodeOfHonor.ai <noreply@${mailgunDomain}>`)
    userEmailData.append('to', formData.email)
    userEmailData.append('subject', 'Thank you for contacting CodeOfHonor.ai')
    userEmailData.append('html', `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #1e3a8a; color: white; padding: 20px; text-align: center;">
          <h1>CodeOfHonor.ai</h1>
          <h2>Thank You for Your Message</h2>
        </div>
        
        <div style="padding: 20px; background: #f9fafb;">
          <p>Dear ${formData.name},</p>
          
          <p>Thank you for reaching out to CodeOfHonor.ai! We've received your message and our team will get back to you as soon as possible.</p>
          
          <div style="background: white; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #1e3a8a; margin-top: 0;">Your Message:</h3>
            <p style="white-space: pre-wrap; color: #374151;">${formData.message}</p>
          </div>
          
          <h3 style="color: #1e3a8a;">What's Next?</h3>
          <ul>
            <li>Our veteran development team will review your message</li>
            <li>We typically respond within 24 hours during business days</li>
            <li>For urgent matters, you can also call us at (206) 227-9124</li>
          </ul>
          
          <p>If you have any additional questions, please don't hesitate to contact us at <a href="mailto:darin@codeofhonor.ai">darin@codeofhonor.ai</a>.</p>
          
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

    // Send both emails
    const mailgunUrl = `https://api.mailgun.net/v3/${mailgunDomain}/messages`
    const authHeader = `Basic ${btoa(`api:${mailgunApiKey}`)}`

    const [adminEmailResponse, userEmailResponse] = await Promise.all([
      fetch(mailgunUrl, {
        method: 'POST',
        headers: { 'Authorization': authHeader },
        body: adminEmailData
      }),
      fetch(mailgunUrl, {
        method: 'POST',
        headers: { 'Authorization': authHeader },
        body: userEmailData
      })
    ])

    // Check if both emails were sent successfully
    if (!adminEmailResponse.ok) {
      console.error('Failed to send admin email:', await adminEmailResponse.text())
      throw new Error('Failed to send notification email')
    }

    if (!userEmailResponse.ok) {
      console.error('Failed to send user confirmation email:', await userEmailResponse.text())
      // Don't fail the entire request if user confirmation fails
      console.warn('User confirmation email failed, but admin notification was sent')
    }

    console.log('✅ Contact form emails sent successfully')

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Message sent successfully! We\'ll get back to you soon.'
      }),
      { 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    )

  } catch (error) {
    console.error('Error processing contact form:', error)
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message || 'An error occurred while sending your message. Please try again.' 
      }),
      { 
        status: 500,
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    )
  }
})