import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

interface ExportPdfRequest {
  sowId: string
  content: string
  title: string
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

    // Parse request body
    const { sowId, content, title, documentType }: ExportPdfRequest = await req.json()

    if (!content || !title) {
      return new Response(
        JSON.stringify({ error: 'Content and title are required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Create HTML content for PDF generation
    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>${title}</title>
    <style>
        body {
            font-family: 'Arial', sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 800px;
            margin: 0 auto;
            padding: 40px 20px;
        }
        .header {
            text-align: center;
            border-bottom: 3px solid #1e3a8a;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .company-name {
            font-size: 24px;
            font-weight: bold;
            color: #1e3a8a;
            margin-bottom: 5px;
        }
        .company-tagline {
            font-size: 14px;
            color: #6b7280;
            margin-bottom: 20px;
        }
        .document-title {
            font-size: 20px;
            font-weight: bold;
            color: #1f2937;
        }
        .content {
            white-space: pre-wrap;
            line-height: 1.8;
        }
        .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            text-align: center;
            font-size: 12px;
            color: #6b7280;
        }
        h1, h2, h3 {
            color: #1e3a8a;
            margin-top: 30px;
            margin-bottom: 15px;
        }
        h1 {
            font-size: 18px;
            border-bottom: 2px solid #1e3a8a;
            padding-bottom: 5px;
        }
        h2 {
            font-size: 16px;
        }
        h3 {
            font-size: 14px;
        }
        .signature-section {
            margin-top: 50px;
            display: flex;
            justify-content: space-between;
        }
        .signature-block {
            width: 45%;
            border-top: 1px solid #000;
            padding-top: 10px;
            text-align: center;
        }
        @media print {
            body {
                margin: 0;
                padding: 20px;
            }
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="company-name">CodeOfHonor.ai</div>
        <div class="company-tagline">Empowering Veterans with AI-Powered Digital Solutions</div>
        <div class="document-title">${title}</div>
    </div>
    
    <div class="content">${content.replace(/\n/g, '<br>')}</div>
    
    <div class="signature-section">
        <div class="signature-block">
            <div>Client Signature</div>
            <div style="margin-top: 20px;">Date: _______________</div>
        </div>
        <div class="signature-block">
            <div>CodeOfHonor.ai Representative</div>
            <div style="margin-top: 20px;">Date: _______________</div>
        </div>
    </div>
    
    <div class="footer">
        <p>CodeOfHonor.ai | Largo, FL | (206) 227-9124 | info@codeofhonor.ai</p>
        <p>Generated on ${new Date().toLocaleDateString()}</p>
    </div>
</body>
</html>`

    // For now, we'll return the HTML content as a downloadable file
    // In a production environment, you would use a service like Puppeteer or similar to generate actual PDFs
    
    // Convert HTML to a simple text-based PDF-like format
    const pdfContent = `
${title}
CodeOfHonor.ai - Empowering Veterans with AI-Powered Digital Solutions
Generated on ${new Date().toLocaleDateString()}

${content}

_____________________                    _____________________
Client Signature                        CodeOfHonor.ai Representative
Date: _______________                    Date: _______________

CodeOfHonor.ai | Largo, FL | (206) 227-9124 | info@codeofhonor.ai
`

    // Return as downloadable text file (in production, this would be a proper PDF)
    return new Response(pdfContent, {
      status: 200,
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/plain',
        'Content-Disposition': `attachment; filename="${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.txt"`
      }
    })

  } catch (error) {
    console.error('Unexpected error:', error)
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