// Routes PDF modification requests to your Worker
export async function onRequest(context) {
  try {
    const worker = context.env.diacriticefix_pdf_api;
    const response = await worker.fetch(context.request);
    return response;
  } catch (error) {
    console.error('Modify PDF error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'PDF modification failed',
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