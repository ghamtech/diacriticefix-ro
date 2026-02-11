// Verifies payment completion status
export async function onRequest(context) {
  try {
    const worker = context.env.diacriticefix_pdf_api;
    const response = await worker.fetch(context.request);
    return response;
  } catch (error) {
    console.error('Verification error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Verification failed'
    }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    });
  }
}