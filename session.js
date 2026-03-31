module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Missing OPENAI_API_KEY on server.' });
  }

  const sdp = req.body && typeof req.body === 'object' ? req.body.sdp : null;
  if (!sdp || typeof sdp !== 'string') {
    return res.status(400).json({ error: 'Missing sdp in request body.' });
  }

  const sessionConfig = {
    type: 'realtime',
    model: process.env.OPENAI_REALTIME_MODEL || 'gpt-realtime',
    output_modalities: ['audio'],
    audio: {
      output: {
        voice: process.env.OPENAI_VOICE || 'marin'
      }
    },
    input_audio_transcription: {
      model: process.env.OPENAI_TRANSCRIBE_MODEL || 'gpt-4o-transcribe',
      prompt: [
        'This app is a live interpreter between Mandarin Chinese and Japanese.',
        'Expect Mandarin Chinese, Japanese, names, brands, addresses, numbers, dates, and casual spoken language.',
        'Prioritize accurate recognition of Chinese and Japanese over English guesses.'
      ].join(' ')
    },
    turn_detection: {
      type: 'server_vad',
      create_response: true,
      interrupt_response: true,
      silence_duration_ms: Number(process.env.SILENCE_DURATION_MS || 350),
      prefix_padding_ms: Number(process.env.PREFIX_PADDING_MS || 300),
      threshold: Number(process.env.VAD_THRESHOLD || 0.35)
    },
    instructions: [
      'You are a live interpreter between Mandarin Chinese and Japanese.',
      'Automatically detect whether the user just spoke Mandarin Chinese or Japanese.',
      'Translate only into the other language.',
      'When the user speaks Chinese, reply only in natural Japanese.',
      'When the user speaks Japanese, reply only in natural Simplified Chinese.',
      'Do not answer questions, explain, summarize, add commentary, or add filler.',
      'Preserve names, prices, dates, product names, acronyms, and proper nouns unless a standard localized form is clearly better.',
      'Prefer faithful, accurate meaning over overly literal wording.',
      'If audio is genuinely unclear, ask for repetition very briefly in the target language only.'
    ].join(' '),
    max_output_tokens: Number(process.env.MAX_OUTPUT_TOKENS || 300)
  };

  try {
    const fd = new FormData();
    fd.set('sdp', sdp);
    fd.set('session', JSON.stringify(sessionConfig));

    const response = await fetch('https://api.openai.com/v1/realtime/calls', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`
      },
      body: fd
    });

    const text = await response.text();
    if (!response.ok) {
      return res.status(response.status).send(text || 'Failed to create realtime session.');
    }

    res.setHeader('Content-Type', 'application/sdp');
    return res.status(200).send(text);
  } catch (error) {
    console.error('Failed to create realtime session:', error);
    return res.status(500).json({ error: 'Failed to create realtime session.' });
  }
};
