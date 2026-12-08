
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const { message } = req.body || {};

  if (!message || typeof message !== "string") {
    return res.status(400).json({
      error: "Pesan tidak boleh kosong."
    });
  }

  const url = process.env.LANGFLOW_URL;
  const apiKey = process.env.LANGFLOW_API_KEY;
  const flowId = process.env.FLOW_ID;

  if (!url || !apiKey || !flowId) {
    return res.status(500).json({
      error: "Konfigurasi Langflow belum lengkap."
    });
  }

  try {
    const endpoint =
      `${url.replace(/\/$/, "")}/api/v1/run/${flowId}`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey
      },
      body: JSON.stringify({
        input_value: message,
        input_type: "chat",
        output_type: "chat"
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Langflow error:", data);
      return res.status(502).json({
        error: "Langflow gagal memproses pesan."
      });
    }

    const reply =
      data.outputs?.[0]?.outputs?.[0]?.results?.message?.text ||
      data.outputs?.[0]?.outputs?.[0]?.results?.message?.data?.text;

    if (!reply) {
      console.error("Format respons Langflow:", data);
      return res.status(502).json({
        error: "Format respons Langflow belum sesuai."
      });
    }

    return res.status(200).json({ reply });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: "Terjadi kesalahan pada server."
    });
  }
}
