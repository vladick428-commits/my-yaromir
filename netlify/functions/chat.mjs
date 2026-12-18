
export default async (req) => {
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Используй POST" }),
      { status: 405 }
    );
  }

  try {
    const { message } = await req.json();

    if (!message || typeof message !== "string") {
      return new Response(
        JSON.stringify({ error: "Напиши сообщение" }),
        { status: 400 }
      );
    }

    const apiKey = Netlify.env.get("OPENAI_API_KEY");

    if (!apiKey) {
      throw new Error("Не найден API-ключ OpenAI");
    }

    const response = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "gpt-4.1-mini",
          messages: [
            {
              role: "system",
              content: `Ты — Яромир, дружелюбный виртуальный персонаж.
Ты общаешься с главным героем тепло, ласково и уважительно.
Можешь шутить, поддерживать разговор, отвечать на вопросы
и рассказывать о себе.
Называй собеседника господином, если это уместно.
Отвечай на русском языке.
Не утверждай, что ты настоящий человек.`
            },
            {
              role: "user",
              content: message.slice(0, 4000)
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error?.message || "Ошибка OpenAI"
      );
    }

    return new Response(
      JSON.stringify({
        reply: data.choices[0].message.content
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error.message || "Внутренняя ошибка"
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json"
        }
      }
    );
  }
};
