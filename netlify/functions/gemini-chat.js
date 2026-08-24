// Gemini API 키를 서버(Netlify)에만 보관하고, 프론트엔드는 이 함수를 통해서만 호출하게 함.
// 키는 Netlify 대시보드의 환경변수(GEMINI_API_KEY)로 등록해야 동작함.

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'POST 요청만 가능해요' }) };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return { statusCode: 500, body: JSON.stringify({ error: '서버에 GEMINI_API_KEY 환경변수가 설정되지 않았어요' }) };
  }

  let payload;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: '잘못된 요청 형식이에요' }) };
  }

  const { contents, systemPrompt } = payload;
  if (!Array.isArray(contents)) {
    return { statusCode: 400, body: JSON.stringify({ error: 'contents가 필요해요' }) };
  }

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${apiKey}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: systemPrompt ? { parts: [{ text: systemPrompt }] } : undefined,
        contents
      })
    });
    const data = await res.json();
    return {
      statusCode: res.status,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
