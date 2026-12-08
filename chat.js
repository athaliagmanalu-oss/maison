export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const { message, sessionId } = req.body || {};

  if (!message || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({
      error: "Pesan tidak boleh kosong."
    });
  }

  const rawUrl = (process.env.LANGFLOW_URL || process.env.LANGFLOW_API_URL || "").trim();
  const apiKey = (process.env.LANGFLOW_API_KEY || "").trim();
  const flowId = (process.env.FLOW_ID || "").trim();

  if (!rawUrl || !apiKey) {
    return res.status(500).json({
      error: "Konfigurasi Langflow belum lengkap (LANGFLOW_URL/LANGFLOW_API_URL atau LANGFLOW_API_KEY kosong)."
    });
  }

  const cleanUrl = rawUrl.replace(/\/+$/, "");
  const hasRunPath = /\/api\/v1\/run\/[^/]+$/.test(cleanUrl);

  let endpoint = cleanUrl;
  if (!hasRunPath) {
    if (!flowId) {
      return res.status(500).json({
        error: "FLOW_ID belum diisi dan URL belum menyertakan path /api/v1/run/<FLOW_ID>."
      });
    }
    endpoint = `${cleanUrl}/api/v1/run/${flowId}`;
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey
      },
      body: JSON.stringify({
        input_value: message.trim(),
        input_type: "chat",
        output_type: "chat",
        session_id: sessionId || "maison-cafe-web"
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Langflow error:", data);
      return res.status(502).json({
        error: data?.message || data?.detail || "Langflow gagal memproses pesan."
      });
    }

    const reply =
      data?.outputs?.[0]?.outputs?.[0]?.results?.message?.text ||
      data?.outputs?.[0]?.outputs?.[0]?.results?.message?.data?.text ||
      data?.outputs?.[0]?.outputs?.[0]?.artifacts?.message ||
      data?.outputs?.[0]?.outputs?.[0]?.messages?.[0]?.message;

    if (!reply) {
      console.error("Format respons Langflow:", JSON.stringify(data));
      return res.status(502).json({
        error: "Format respons Langflow belum sesuai."
      });
    }

    return res.status(200).json({ reply });
  } catch (error) {
    console.error("Server error:", error);
    return res.status(500).json({
      error: "Terjadi kesalahan pada server."
    });
  }
}
