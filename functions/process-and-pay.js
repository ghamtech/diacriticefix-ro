// Routes payment requests to your Worker via Service Binding
export async function onRequest(context) {
  try {
    const worker = context.env.diacriticefix_pdf_api; // Your Worker binding name
    const response = await worker.fetch(context.request);
    return response;
  } catch (error) {
    console.error('Payment processing error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Payment processing failed. Please try again.',
      details: error.message
    }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
      }
    });
  }
}