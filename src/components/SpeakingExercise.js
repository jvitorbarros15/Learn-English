import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Play, Pause, Volume2, CheckCircle, XCircle, RefreshCw, MessageCircle, Headphones } from 'lucide-react';
import openaiService from '../services/openaiService';
import { TranslatableWord, TranslatablePhrase } from './TranslationHelper';

function SpeakingExercise() {
  const [currentExercise, setCurrentExercise] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [userSpeech, setUserSpeech] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState('alloy');
  const [score, setScore] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioRef = useRef(null);

  const exercises = [
    {
      id: 1,
      title: 'Saudações Básicas',
      instruction: "Say 'Hello, how are you today?' in English",
      targetPhrase: "Hello, how are you today?",
      translation: "Olá, como você está hoje?",
      context: "Saudação casual e pergunta sobre bem-estar",
      difficulty: 'beginner',
      tips: [
        "Pronuncie 'Hello' como 'huh-LOW'",
        "'How are you' soa como 'how R you'",
        "Mantenha um tom amigável e natural"
      ]
    },
    {
      id: 2,
      title: 'Pedindo Informações',
      instruction: "Ask 'What time does the movie start?'",
      targetPhrase: "What time does the movie start?",
      translation: "Que horas o filme começa?",
      context: "Pedindo informações sobre horários",
      difficulty: 'intermediate',
      tips: [
        "'What time' soa como 'what TYME'",
        "'Does the' se conecta: 'duh-zuh'",
        "Enfatize 'start' no final da pergunta"
      ]
    },
    {
      id: 3,
      title: 'Expressando Preferências',
      instruction: "Say 'I prefer coffee over tea in the morning'",
      targetPhrase: "I prefer coffee over tea in the morning",
      translation: "Eu prefiro café ao chá pela manhã",
      context: "Expressando preferências pessoais",
      difficulty: 'intermediate',
      tips: [
        "'Prefer' se pronuncia 'pri-FUR'",
        "'Coffee over tea' flui naturalmente",
        "Pause brevemente antes de 'in the morning'"
      ]
    },
    {
      id: 4,
      title: 'Fazendo Planos',
      instruction: "Say 'I would like to visit Brazil next summer'",
      targetPhrase: "I would like to visit Brazil next summer",
      translation: "Eu gostaria de visitar o Brasil no próximo verão",
      context: "Fazendo planos futuros",
      difficulty: 'advanced',
      tips: [
        "'Would like' soa como 'wood LYKE'",
        "'Visit Brazil' conecta: 'vi-zit BRA-zil'",
        "Enfatize 'next summer' para clareza"
      ]
    },
    {
      id: 5,
      title: 'Expressando Opiniões',
      instruction: "Say 'In my opinion, learning English is essential for career growth'",
      targetPhrase: "In my opinion, learning English is essential for career growth",
      translation: "Na minha opinião, aprender inglês é essencial para o crescimento da carreira",
      context: "Expressando opiniões profissionais",
      difficulty: 'advanced',
      tips: [
        "'In my opinion' é uma expressão formal",
        "'Essential' se pronuncia 'uh-SEN-shul'",
        "Pause após 'opinion' para clareza"
      ]
    }
  ];

  const currentEx = exercises[currentExercise];

  // Generate audio when exercise changes
  useEffect(() => {
    if (currentEx) {
      generateAudio(currentEx.targetPhrase);
    }
  }, [currentExercise]);

  const generateAudio = async (text) => {
    try {
      setLoading(true);
      const url = await openaiService.textToSpeech(text, selectedVoice);
      setAudioUrl(url);
      setLoading(false);
    } catch (error) {
      console.error('Error generating audio:', error);
      setLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await processRecording(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Erro ao acessar o microfone. Verifique as permissões.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const processRecording = async (audioBlob) => {
    try {
      setLoading(true);
      const transcribedText = await openaiService.speechToText(audioBlob);
      setUserSpeech(transcribedText);
      
      // Generate AI response for feedback
      const response = await openaiService.generateConversationResponse(
        `I said: "${transcribedText}". The target phrase was: "${currentEx.targetPhrase}". Please give me pronunciation feedback and encouragement.`,
        'You are a supportive English pronunciation coach. Give specific, encouraging feedback on pronunciation, intonation, and clarity.'
      );
      
      setAiResponse(response);
      setShowFeedback(true);
      setTotalAnswered(totalAnswered + 1);
      
      // Simple scoring based on similarity
      const similarity = calculateSimilarity(transcribedText.toLowerCase(), currentEx.targetPhrase.toLowerCase());
      if (similarity > 0.7) {
        setScore(score + 1);
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error processing recording:', error);
      setLoading(false);
      alert('Erro ao processar o áudio. Tente novamente.');
    }
  };

  const calculateSimilarity = (str1, str2) => {
    const words1 = str1.split(' ');
    const words2 = str2.split(' ');
    const commonWords = words1.filter(word => words2.includes(word));
    return commonWords.length / Math.max(words1.length, words2.length);
  };

  const handlePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
  };

  const handleNextExercise = () => {
    if (currentExercise < exercises.length - 1) {
      setCurrentExercise(currentExercise + 1);
      setUserSpeech('');
      setAiResponse('');
      setShowFeedback(false);
    }
  };

  const handlePreviousExercise = () => {
    if (currentExercise > 0) {
      setCurrentExercise(currentExercise - 1);
      setUserSpeech('');
      setAiResponse('');
      setShowFeedback(false);
    }
  };

  const handleRetry = () => {
    setUserSpeech('');
    setAiResponse('');
    setShowFeedback(false);
  };

  const handleVoiceChange = (voice) => {
    setSelectedVoice(voice);
    if (currentEx) {
      generateAudio(currentEx.targetPhrase);
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🗣️ Exercícios de Speaking
          </h1>
          <p className="text-lg text-gray-600">
            Exercício {currentExercise + 1} de {exercises.length}: {currentEx.title}
          </p>
          
          {/* Progress Bar */}
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${((currentExercise + 1) / exercises.length) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Score */}
          <div className="mt-4 flex justify-center space-x-8">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{score}</div>
              <div className="text-sm text-gray-600">Corretas</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{totalAnswered}</div>
              <div className="text-sm text-gray-600">Respondidas</div>
            </div>
          </div>
        </div>

        {/* Exercise Card */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          {/* Voice Selection */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
              <Headphones className="w-5 h-5 mr-2" />
              Escolha a Voz para Ouvir
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {openaiService.getAvailableVoices().map((voice) => (
                <button
                  key={voice.id}
                  onClick={() => handleVoiceChange(voice.id)}
                  className={`p-2 rounded-lg text-sm font-medium transition-all ${
                    selectedVoice === voice.id
                      ? 'bg-blue-500 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  <div className="font-bold">{voice.name}</div>
                  <div className="text-xs opacity-75">{voice.gender}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Exercise Content */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900">
                {currentEx.title}
              </h3>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getDifficultyColor(currentEx.difficulty)}`}>
                {currentEx.difficulty}
              </span>
            </div>

            {/* Context */}
            <div className="mb-4 p-3 bg-yellow-50 rounded-lg border-l-4 border-yellow-400">
              <p className="text-sm text-yellow-800">
                <strong>Contexto:</strong> {currentEx.context}
              </p>
            </div>

            {/* Instruction */}
            <div className="mb-4 p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-900 mb-2 flex items-center">
                <MessageCircle className="w-5 h-5 mr-2" />
                Instrução
              </h4>
              <p className="text-blue-800 font-medium">
                {currentEx.instruction}
              </p>
            </div>

            {/* Target Phrase with Translation */}
            <div className="mb-4">
              <TranslatablePhrase
                phrase={currentEx.targetPhrase}
                translation={currentEx.translation}
                context={currentEx.context}
              />
            </div>

            {/* Pronunciation Tips */}
            <div className="mb-4 p-3 bg-green-50 rounded-lg border-l-4 border-green-400">
              <h4 className="font-semibold text-green-900 mb-2">💡 Dicas de Pronúncia</h4>
              <ul className="text-sm text-green-800 space-y-1">
                {currentEx.tips.map((tip, index) => (
                  <li key={index}>• {tip}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Audio Player */}
          <div className="mb-6 p-4 bg-blue-50 rounded-lg">
            <h3 className="text-lg font-semibold text-blue-900 mb-3 flex items-center">
              <Volume2 className="w-5 h-5 mr-2" />
              Ouça a Pronúncia Correta
            </h3>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={handlePlayPause}
                disabled={loading || !audioUrl}
                className={`p-4 rounded-full transition-all ${
                  loading || !audioUrl
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : isPlaying
                    ? 'bg-red-500 hover:bg-red-600 text-white'
                    : 'bg-blue-500 hover:bg-blue-600 text-white'
                }`}
              >
                {loading ? (
                  <RefreshCw className="w-6 h-6 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="w-6 h-6" />
                ) : (
                  <Play className="w-6 h-6" />
                )}
              </button>
              
              <div className="flex-1">
                <div className="text-sm text-gray-600 mb-1">
                  {loading ? 'Gerando áudio...' : 'Clique para ouvir a pronúncia correta'}
                </div>
                <div className="text-xs text-gray-500">
                  Voz: {openaiService.getAvailableVoices().find(v => v.id === selectedVoice)?.name}
                </div>
              </div>
            </div>

            {/* Hidden Audio Element */}
            {audioUrl && (
              <audio
                ref={audioRef}
                src={audioUrl}
                onEnded={handleAudioEnded}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
              />
            )}
          </div>

          {/* Recording Section */}
          <div className="mb-6 p-4 bg-purple-50 rounded-lg">
            <h3 className="text-lg font-semibold text-purple-900 mb-3 flex items-center">
              <Mic className="w-5 h-5 mr-2" />
              Grave Sua Pronúncia
            </h3>
            
            <div className="text-center">
              <button
                onClick={isRecording ? stopRecording : startRecording}
                disabled={loading}
                className={`p-6 rounded-full transition-all ${
                  loading
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : isRecording
                    ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse'
                    : 'bg-purple-500 hover:bg-purple-600 text-white'
                }`}
              >
                {loading ? (
                  <RefreshCw className="w-8 h-8 animate-spin" />
                ) : isRecording ? (
                  <MicOff className="w-8 h-8" />
                ) : (
                  <Mic className="w-8 h-8" />
                )}
              </button>
              
              <div className="mt-3 text-sm text-purple-700">
                {isRecording ? '🎙️ Gravando... Clique para parar' : '🎙️ Clique para começar a gravar'}
              </div>
            </div>
          </div>

          {/* Results */}
          {showFeedback && (
            <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg border-2 border-blue-200">
              <div className="flex items-center space-x-3 mb-3">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <div className="font-bold text-lg text-blue-900">
                  Feedback da Sua Pronúncia
                </div>
              </div>
              
              <div className="mb-4">
                <div className="text-sm text-gray-700 mb-2">
                  <strong>O que você disse:</strong>
                </div>
                <div className="p-3 bg-white rounded-lg border border-gray-200">
                  <TranslatableText text={userSpeech} />
                </div>
              </div>
              
              <div className="mb-4">
                <div className="text-sm text-gray-700 mb-2">
                  <strong>Feedback do Professor:</strong>
                </div>
                <div className="p-3 bg-white rounded-lg border border-gray-200">
                  {aiResponse}
                </div>
              </div>
              
              <div className="flex space-x-3">
                <button
                  onClick={handleRetry}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-all"
                >
                  🔄 Tentar Novamente
                </button>
              </div>
            </div>
          )}

          {/* Exercise Actions */}
          <div className="flex justify-between items-center">
            <button
              onClick={handlePreviousExercise}
              disabled={currentExercise === 0}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                currentExercise === 0
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gray-600 hover:bg-gray-700 text-white hover:scale-105'
              }`}
            >
              ← Anterior
            </button>

            <div className="flex space-x-3">
              {showFeedback && (
                <button
                  onClick={handleNextExercise}
                  disabled={currentExercise === exercises.length - 1}
                  className={`px-6 py-3 rounded-lg font-bold transition-all ${
                    currentExercise === exercises.length - 1
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-green-600 hover:bg-green-700 text-white hover:scale-105'
                  }`}
                >
                  Próximo Exercício →
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Tips */}
        <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4 text-center">
            💡 Dicas para Speaking
          </h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-600">
            <div>
              <strong>🎙️ Fale claramente:</strong> Articule bem cada palavra
            </div>
            <div>
              <strong>🎵 Use entonação:</strong> Varie o tom da sua voz
            </div>
            <div>
              <strong>⏸️ Faça pausas:</strong> Respire naturalmente entre frases
            </div>
            <div>
              <strong>🔄 Pratique repetindo:</strong> Ouça e repita várias vezes
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SpeakingExercise;




