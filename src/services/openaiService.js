class OpenAIService {
  constructor() {
    this.apiKey = process.env.REACT_APP_OPENAI_API_KEY;
    this.baseURL = 'https://api.openai.com/v1';
  }

  // Text-to-Speech: Convert text to audio
  async textToSpeech(text, voice = 'alloy') {
    try {
      const response = await fetch(`${this.baseURL}/audio/speech`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'tts-1',
          input: text,
          voice: voice,
          response_format: 'mp3'
        })
      });

      if (!response.ok) {
        throw new Error(`TTS API error: ${response.status}`);
      }

      const audioBlob = await response.blob();
      return URL.createObjectURL(audioBlob);
    } catch (error) {
      console.error('Text-to-Speech error:', error);
      throw new Error('Erro ao converter texto para áudio');
    }
  }

  // Speech-to-Text: Convert audio to text
  async speechToText(audioBlob) {
    try {
      const formData = new FormData();
      formData.append('file', audioBlob, 'audio.webm');
      formData.append('model', 'whisper-1');
      formData.append('language', 'en');

      const response = await fetch(`${this.baseURL}/audio/transcriptions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error(`STT API error: ${response.status}`);
      }

      const result = await response.json();
      return result.text;
    } catch (error) {
      console.error('Speech-to-Text error:', error);
      throw new Error('Erro ao converter áudio para texto');
    }
  }

  // Generate conversation response using ChatGPT
  async generateConversationResponse(userMessage, context = '') {
    try {
      const response = await fetch(`${this.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: `You are a helpful English teacher for Brazilian students. ${context} Keep responses conversational, encouraging, and at an appropriate English level. Use simple vocabulary and clear pronunciation.`
            },
            {
              role: 'user',
              content: userMessage
            }
          ],
          max_tokens: 150,
          temperature: 0.7
        })
      });

      if (!response.ok) {
        throw new Error(`Chat API error: ${response.status}`);
      }

      const result = await response.json();
      return result.choices[0].message.content;
    } catch (error) {
      console.error('Chat API error:', error);
      throw new Error('Erro ao gerar resposta da conversa');
    }
  }

  // Get available voices
  getAvailableVoices() {
    return [
      { id: 'alloy', name: 'Alloy', gender: 'Neutral', description: 'Voz neutra e clara' },
      { id: 'echo', name: 'Echo', gender: 'Male', description: 'Voz masculina amigável' },
      { id: 'fable', name: 'Fable', gender: 'Female', description: 'Voz feminina suave' },
      { id: 'onyx', name: 'Onyx', gender: 'Male', description: 'Voz masculina profunda' },
      { id: 'nova', name: 'Nova', gender: 'Female', description: 'Voz feminina energética' },
      { id: 'shimmer', name: 'Shimmer', gender: 'Female', description: 'Voz feminina clara' }
    ];
  }
}

export default new OpenAIService();




