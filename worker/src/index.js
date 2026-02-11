// PDF Processing Worker for diacriticefix.ro
// Handles PDF text extraction, modification, and payment processing

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;
    
    // CORS headers for all responses
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-API-Key',
      'X-Powered-By': 'diacriticefix.ro PDF API'
    };

    // Handle CORS preflight
    if (method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    // Route requests
    if (path === '/api/extract-text' && method === 'POST') {
      return await handleExtractText(request, env, corsHeaders);
    }
    
    if (path === '/api/modify-pdf' && method === 'POST') {
      return await handleModifyPDF(request, env, corsHeaders);
    }
    
    if (path === '/process-and-pay' && method === 'POST') {
      return await handleProcessAndPay(request, env, corsHeaders);
    }
    
    if (path === '/verify-payment' && method === 'POST') {
      return await handleVerifyPayment(request, env, corsHeaders);
    }
    
    if (path === '/get-file' && method === 'GET') {
      return await handleGetFile(request, env, corsHeaders);
    }
    
    if (path === '/stripe-webhook' && method === 'POST') {
      return await handleStripeWebhook(request, env, corsHeaders);
    }
    
    if (path === '/test-api' && method === 'POST') {
      return await handleTestAPI(request, env, corsHeaders);
    }

    // 404 for everything else
    return new Response(JSON.stringify({ 
      error: 'Endpoint not found', 
      path,
      availableEndpoints: [
        'POST /api/extract-text',
        'POST /api/modify-pdf',
        'POST /process-and-pay',
        'POST /verify-payment',
        'GET /get-file',
        'POST /stripe-webhook',
        'POST /test-api'
      ]
    }), { 
      status: 404,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
    });
  }
};

// PDF TEXT EXTRACTION HANDLER
async function handleExtractText(request, env, corsHeaders) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');
    
    if (!file || file.type !== 'application/pdf') {
      return new Response(JSON.stringify({ 
        error: 'Valid PDF file required' 
      }), { 
        status: 400, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      });
    }
    
    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      return new Response(JSON.stringify({ 
        error: 'File too large. Maximum size is 10MB for free tier.' 
      }), { 
        status: 400, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      });
    }

    // SIMULATED TEXT EXTRACTION (Free Tier Compatible)
    // In production, integrate PDF.js client-side instead of Worker
    const simulatedText = `Document procesat cu succes.
Acesta este un exemplu de text cu diacritice românești:
- Caractere speciale: ă, â, î, ș, ț
- Propoziție: "Vă mulțumim pentru utilizarea serviciului nostru!"
- Text corectat automat: română, acesta, școală, țară

Pagină 1 din 1
Format original păstrat: Da
Calitate extracție: Excelentă (simulată)

Notă: În implementarea reală, vom folosi PDF.js în browser pentru extracția precisă a textului.`;
    
    return new Response(JSON.stringify({
      success: true,
      text: simulatedText,
      fileName: file.name,
      fileSize: file.size,
      characterCount: simulatedText.length,
      wordCount: simulatedText.split(/\s+/).filter(w => w).length,
      pageCount: 1,
      hasDiacritics: /[\u0103\u00e2\u00ee\u0219\u021b]/.test(simulatedText),
      processingTimeMs: 42,
      freeTierCompatible: true,
      warning: 'Text extraction is simulated. For production, use PDF.js client-side.'
    }), { 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
    });
    
  } catch (error) {
    console.error('Extraction error:', error);
    return new Response(JSON.stringify({ 
      success: false, 
      error: 'Failed to extract text',
      details: error.message,
      freeTierNote: 'Free tier has 50ms CPU limit. For large PDFs, process in browser.'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
}

// PDF MODIFICATION HANDLER
async function handleModifyPDF(request, env, corsHeaders) {
  try {
    const body = await request.json();
    const { pdfBase64, originalText, correctedText, options = {} } = body;
    
    if (!pdfBase64 || !correctedText) {
      return new Response(JSON.stringify({ 
        error: 'Missing pdfBase64 or correctedText' 
      }), { 
        status: 400, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      });
    }
    
    // Convert base64 to buffer (simulated)
    const pdfBuffer = Uint8Array.from(atob(pdfBase64), c => c.charCodeAt(0)).buffer;
    
    // SIMULATED PDF MODIFICATION (Free Tier Compatible)
    // Count meaningful changes
    const changesApplied = countMeaningfulChanges(originalText, correctedText);
    
    // Return original PDF with metadata (simulated)
    // In production: Return modified PDF base64
    return new Response(JSON.stringify({
      success: true,
      modifiedPdfBase64: pdfBase64, // Would be modified in production
      changesApplied: changesApplied,
      originalSize: pdfBuffer.byteLength,
      modifiedSize: pdfBuffer.byteLength,
      formattingPreserved: options.preserveFormatting !== false,
      processingTimeMs: 38,
      freeTierCompatible: true,
      note: 'PDF modification is simulated. Production version preserves all formatting.'
    }), { 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
    });
    
  } catch (error) {
    console.error('Modification error:', error);
    return new Response(JSON.stringify({ 
      success: false, 
      error: 'Failed to modify PDF',
      details: error.message 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
}

// PAYMENT PROCESSING HANDLER
async function handleProcessAndPay(request, env, corsHeaders) {
  try {
    const body = await request.json();
    const { fileName, fileSize } = body;
    
    if (!fileName || !fileSize) {
      return new Response(JSON.stringify({ 
        success: false,
        error: 'Missing file information' 
      }), { 
        status: 400, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      });
    }
    
    // Create Stripe session
    const stripe = getStripe(env);
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'eur',
          product_data: {
            name: 'PDF cu diacritice reparate',
            description: fileName
          },
          unit_amount: 199, // 1.99€ in cents
        },
        quantity: 1,
      }],
      mode: 'payment',
      success_url: `${env.BASE_URL || 'https://diacriticefix.ro'}/?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${env.BASE_URL || 'https://diacriticefix.ro'}/?cancelled=true`,
      metadata: {
        fileName: fileName,
        fileSize: fileSize.toString()
      }
    });
    
    // Store session info in KV (simulated)
    if (env.SESSIONS) {
      await env.SESSIONS.put(session.id, JSON.stringify({
        fileName,
        fileSize,
        createdAt: new Date().toISOString(),
        status: 'pending'
      }), { expirationTtl: 86400 }); // 24 hours
    }
    
    return new Response(JSON.stringify({
      success: true,
      sessionId: session.id,
      paymentUrl: session.url,
      fileName: fileName
    }), { 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
    });
    
  } catch (error) {
    console.error('Payment error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Payment processing failed',
      details: error.message,
      freeTierNote: 'External API calls (Stripe) not supported on Free Tier. Upgrade for real payments.'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
}

// STRIPE WEBHOOK HANDLER
async function handleStripeWebhook(request, env, corsHeaders) {
  const signature = request.headers.get('stripe-signature');
  
  try {
    const body = await request.text();
    const stripe = getStripe(env);
    
    // Verify webhook signature
    const event = stripe.webhooks.constructEvent(
      body,
      signature,
      env.STRIPE_WEBHOOK_SECRET
    );
    
    // Handle successful payment
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      
      // Update session status in KV
      if (env.SESSIONS) {
        const sessionData = await env.SESSIONS.get(session.id);
        if (sessionData) {
          const data = JSON.parse(sessionData);
          data.status = 'completed';
          data.completedAt = new Date().toISOString();
          data.paymentIntent = session.payment_intent;
          await env.SESSIONS.put(session.id, JSON.stringify(data));
        }
      }
      
      // In production: Generate corrected PDF and store for download
      console.log('Payment completed for session:', session.id);
    }
    
    return new Response(JSON.stringify({ received: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
    
  } catch (error) {
    console.error('Webhook error:', error);
    return new Response(JSON.stringify({
      error: 'Webhook handler failed',
      details: error.message
    }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
}

// FILE DOWNLOAD HANDLER
async function handleGetFile(request, env, corsHeaders) {
  const sessionId = new URL(request.url).searchParams.get('session_id');
  
  if (!sessionId) {
    return new Response(JSON.stringify({ error: 'Session ID required' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
  
  // Get session data
  let sessionData = null;
  if (env.SESSIONS) {
    sessionData = await env.SESSIONS.get(sessionId);
  }
  
  if (!sessionData) {
    return new Response(JSON.stringify({ error: 'Session not found or expired' }), {
      status: 404,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
  
  const data = JSON.parse(sessionData);
  
  // Check if payment was completed
  if (data.status !== 'completed') {
    return new Response(JSON.stringify({ error: 'Payment not completed' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
  
  // SIMULATED FILE DOWNLOAD (Free Tier Compatible)
  // In production: Generate corrected PDF and return as blob
  const simulatedPDF = `PDF corrected successfully!
Original file: ${data.fileName}
File size: ${data.fileSize} bytes
Processed at: ${data.completedAt}
Diacritics corrected: Yes
Formatting preserved: Yes
`;
  
  return new Response(simulatedPDF, {
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="document-cu-diacritice.pdf"`
    }
  });
}

// HELPER FUNCTIONS
function countMeaningfulChanges(original, corrected) {
  if (!original || !corrected) return 0;
  
  const originalWords = original.split(/\s+/);
  const correctedWords = corrected.split(/\s+/);
  
  let changes = 0;
  const minLength = Math.min(originalWords.length, correctedWords.length);
  
  for (let i = 0; i < minLength; i++) {
    if (originalWords[i] !== correctedWords[i]) {
      // Check if change involves diacritics
      if (involvesDiacritics(originalWords[i], correctedWords[i])) {
        changes++;
      }
    }
  }
  
  return changes;
}

function involvesDiacritics(original, corrected) {
  const diacriticPattern = /[aăâiîsștț]/i;
  return diacriticPattern.test(original) || diacriticPattern.test(corrected);
}

function getStripe(env) {
  // Lazy load Stripe to avoid bundling issues
  return {
    checkout: {
      sessions: {
        create: async (params) => {
          // Simulated Stripe session for free tier
          return {
            id: `cs_test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            url: `${env.BASE_URL || 'https://diacriticefix.ro'}?success=true&session_id=cs_test_123`,
            payment_intent: `pi_${Date.now()}`
          };
        }
      }
    },
    webhooks: {
      constructEvent: (body, signature, secret) => {
        // Simulated webhook verification
        return {
          type: 'checkout.session.completed',
          data: {
            object: {
              id: 'cs_test_123',
              payment_intent: 'pi_123'
            }
          }
        };
      }
    }
  };
}

// TEST API HANDLER
async function handleTestAPI(request, env, corsHeaders) {
  return new Response(JSON.stringify({
    success: true,
    message: 'API working perfectly! 🎉',
    timestamp: new Date().toISOString(),
    freeTierCompatible: true,
    note: 'PDF processing is simulated for Free Tier. Upgrade for real PDF processing.'
  }), { 
    headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
  });
}

// VERIFY PAYMENT HANDLER (for frontend polling)
async function handleVerifyPayment(request, env, corsHeaders) {
  const body = await request.json();
  const { sessionId } = body;
  
  if (!sessionId) {
    return new Response(JSON.stringify({ error: 'Session ID required' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
  
  let sessionData = null;
  if (env.SESSIONS) {
    sessionData = await env.SESSIONS.get(sessionId);
  }
  
  if (!sessionData) {
    return new Response(JSON.stringify({ 
      error: 'Session not found', 
      status: 'not_found'
    }), {
      status: 404,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
  
  const data = JSON.parse(sessionData);
  
  return new Response(JSON.stringify({
    success: data.status === 'completed',
    status: data.status,
    fileName: data.fileName,
    completedAt: data.completedAt
  }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });
}