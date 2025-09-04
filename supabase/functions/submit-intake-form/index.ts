import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

interface IntakeFormData {
  businessName: string;
  businessType: string;
  projectGoals: string[];
  websiteType: string;
  designPreferences: string[];
  colorPreferences: string[];
  contentAvailable: string;
  existingWebsite: string;
  specialFeatures: string[];
  timeline: string;
  budget: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  vetStatus: string;
  additionalInfo: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Parse request body
    const formData: IntakeFormData = await req.json()

    // Insert into database
    const { data: insertedForm, error: dbError } = await supabaseClient
      .from('intake_forms')
      .insert({
        business_name: formData.businessName,
        business_type: formData.businessType,
        project_goals: formData.projectGoals,
        website_type: formData.websiteType,
        design_preferences: formData.designPreferences,
        color_preferences: formData.colorPreferences,
        content_available: formData.contentAvailable,
        existing_website: formData.existingWebsite,
        special_features: formData.specialFeatures,
        timeline: formData.timeline,
        budget: formData.budget,
        first_name: formData.firstName,
        last_name: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        vet_status: formData.vetStatus,
        additional_info: formData.additionalInfo,
      })
      .select()
      .single()

    if (dbError) {
      console.error('Database error:', dbError)
      throw new Error('Failed to save form data')
    }

    // Send emails via Mailgun
    const mailgunDomain = Deno.env.get('MAILGUN_DOMAIN')
    const mailgunApiKey = Deno.env.get('MAILGUN_API_KEY')

    if (!mailgunDomain || !mailgunApiKey) {
      console.error('Missing Mailgun configuration')
      throw new Error('Email service not configured')
    }

    // Email to client (confirmation)
    const clientEmailData = new FormData()
    clientEmailData.append('from', `CodeOfHonor.ai <noreply@${mailgunDomain}>`)
    clientEmailData.append('to', formData.email)
    clientEmailData.append('subject', 'Website Project Submission Received - CodeOfHonor.ai')
    clientEmailData.append('html', `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #1e3a8a; color: white; padding: 20px; text-align: center;">
          <h1>CodeOfHonor.ai</h1>
          <h2>Project Submission Confirmed</h2>
        </div>
        
        <div style="padding: 20px; background: #f9fafb;">
          <p>Dear ${formData.firstName} ${formData.lastName},</p>
          
          <p>Thank you for submitting your website project with CodeOfHonor.ai! We've received your information and our veteran development team will review your requirements.</p>
          
          <div style="background: white; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #1e3a8a; margin-top: 0;">Project Summary:</h3>
            <p><strong>Business:</strong> ${formData.businessName}</p>
            <p><strong>Website Type:</strong> ${formData.websiteType}</p>
            <p><strong>Timeline:</strong> ${formData.timeline}</p>
            <p><strong>Budget:</strong> ${formData.budget}</p>
          </div>
          
          <h3 style="color: #1e3a8a;">What's Next?</h3>
          <ol>
            <li>Our team will review your submission within 24 hours</li>
            <li>We'll contact you to discuss your project details</li>
            <li>Once approved, we'll begin the AI-powered development process</li>
            <li>Your website will be ready in 7 days or less!</li>
          </ol>
          
          <p>If you have any questions, please don't hesitate to contact us at <a href="mailto:info@codeofhonor.ai">info@codeofhonor.ai</a> or call (206) 227-9124.</p>
          
          <p>Thank you for choosing CodeOfHonor.ai!</p>
          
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

    // Email to admin (notification)
    const adminEmailData = new FormData()
    adminEmailData.append('from', `CodeOfHonor.ai <noreply@${mailgunDomain}>`)
    adminEmailData.append('to', 'darin@codeofhonor.ai')
    adminEmailData.append('subject', `New Website Project Submission - ${formData.businessName}`)
    adminEmailData.append('html', `
      <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto;">
        <div style="background: #dc2626; color: white; padding: 20px; text-align: center;">
          <h1>New Project Submission</h1>
          <h2>${formData.businessName}</h2>
        </div>
        
        <div style="padding: 20px; background: #f9fafb;">
          <h3 style="color: #dc2626;">Contact Information</h3>
          <div style="background: white; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <p><strong>Name:</strong> ${formData.firstName} ${formData.lastName}</p>
            <p><strong>Email:</strong> <a href="mailto:${formData.email}">${formData.email}</a></p>
            <p><strong>Phone:</strong> ${formData.phone || 'Not provided'}</p>
            <p><strong>Veteran Status:</strong> ${formData.vetStatus}</p>
          </div>
          
          <h3 style="color: #dc2626;">Business Information</h3>
          <div style="background: white; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <p><strong>Business Name:</strong> ${formData.businessName}</p>
            <p><strong>Business Type:</strong> ${formData.businessType}</p>
            <p><strong>Business Goals:</strong> ${formData.projectGoals.join(', ')}</p>
          </div>
          
          <h3 style="color: #dc2626;">Website Requirements</h3>
          <div style="background: white; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <p><strong>Website Type:</strong> ${formData.websiteType}</p>
            <p><strong>Existing Website:</strong> ${formData.existingWebsite}</p>
            <p><strong>Content Available:</strong> ${formData.contentAvailable}</p>
            <p><strong>Special Features:</strong> ${formData.specialFeatures.join(', ')}</p>
          </div>
          
          <h3 style="color: #dc2626;">Design Preferences</h3>
          <div style="background: white; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <p><strong>Design Style:</strong> ${formData.designPreferences.join(', ')}</p>
            <p><strong>Color Preferences:</strong> ${formData.colorPreferences.join(', ')}</p>
          </div>
          
          <h3 style="color: #dc2626;">Project Details</h3>
          <div style="background: white; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <p><strong>Timeline:</strong> ${formData.timeline}</p>
            <p><strong>Budget:</strong> ${formData.budget}</p>
          </div>
          
          ${formData.additionalInfo ? `
          <h3 style="color: #dc2626;">Additional Information</h3>
          <div style="background: white; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <p>${formData.additionalInfo}</p>
          </div>
          ` : ''}
          
          <div style="background: #dc2626; color: white; padding: 15px; border-radius: 8px; text-align: center;">
            <p><strong>Submission ID:</strong> ${insertedForm.id}</p>
            <p><strong>Submitted:</strong> ${new Date(insertedForm.created_at).toLocaleString()}</p>
          </div>
        </div>
      </div>
    `)

    // Send both emails
    const mailgunUrl = `https://api.mailgun.net/v3/${mailgunDomain}/messages`
    const authHeader = `Basic ${btoa(`api:${mailgunApiKey}`)}`

    const [clientEmailResponse, adminEmailResponse] = await Promise.all([
      fetch(mailgunUrl, {
        method: 'POST',
        headers: { 'Authorization': authHeader },
        body: clientEmailData
      }),
      fetch(mailgunUrl, {
        method: 'POST',
        headers: { 'Authorization': authHeader },
        body: adminEmailData
      })
    ])

    if (!clientEmailResponse.ok || !adminEmailResponse.ok) {
      console.error('Email sending failed')
      // Don't throw error here - form was saved successfully
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Form submitted successfully',
        submissionId: insertedForm.id
      }),
      { 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    )

  } catch (error) {
    console.error('Error processing form submission:', error)
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message || 'An error occurred while processing your submission' 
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