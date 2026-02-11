// Handles file download after payment
export async function onRequest(context) {
  try {
    const worker = context.env.diacriticefix_pdf_api;
    const response = await worker.fetch(context.request);
    return response;
  } catch (error) {
    console.error('File download error:', error);
    return new Response(JSON.stringify({
      error: 'File retrieval failed'
    }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    });
  }
}