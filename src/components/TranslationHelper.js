import React, { useState, useRef, useEffect } from 'react';
import { HelpCircle, Eye, EyeOff } from 'lucide-react';

// Translation data for common English learning content
const translationData = {
  // Common phrases and words
  "hello": {
    translation: "olá",
    context: "Saudação informal",
    example: "Hello, how are you?"
  },
  "goodbye": {
    translation: "adeus",
    context: "Despedida",
    example: "Goodbye, see you later!"
  },
  "thank you": {
    translation: "obrigado/a",
    context: "Expressar gratidão",
    example: "Thank you for your help"
  },
  "please": {
    translation: "por favor",
    context: "Pedido educado",
    example: "Please, can you help me?"
  },
  "sorry": {
    translation: "desculpe",
    context: "Pedir desculpas",
    example: "Sorry, I'm late"
  },
  "excuse me": {
    translation: "com licença",
    context: "Pedir permissão",
    example: "Excuse me, may I pass?"
  },
  "how are you": {
    translation: "como você está?",
    context: "Perguntar sobre bem-estar",
    example: "Hello! How are you today?"
  },
  "nice to meet you": {
    translation: "prazer em conhecê-lo/a",
    context: "Apresentação formal",
    example: "Hi, I'm John. Nice to meet you!"
  },
  "what's your name": {
    translation: "qual é o seu nome?",
    context: "Perguntar nome",
    example: "What's your name?"
  },
  "my name is": {
    translation: "meu nome é",
    context: "Apresentar-se",
    example: "My name is Maria"
  },
  "where are you from": {
    translation: "de onde você é?",
    context: "Perguntar origem",
    example: "Where are you from?"
  },
  "I'm from": {
    translation: "eu sou de",
    context: "Informar origem",
    example: "I'm from Brazil"
  },
  "how old are you": {
    translation: "quantos anos você tem?",
    context: "Perguntar idade",
    example: "How old are you?"
  },
  "I am": {
    translation: "eu tenho",
    context: "Informar idade",
    example: "I am 25 years old"
  },
  "what time is it": {
    translation: "que horas são?",
    context: "Perguntar horário",
    example: "What time is it?"
  },
  "it's": {
    translation: "são",
    context: "Informar horário",
    example: "It's 3:30 PM"
  },
  "good morning": {
    translation: "bom dia",
    context: "Saudação matinal",
    example: "Good morning, everyone!"
  },
  "good afternoon": {
    translation: "boa tarde",
    context: "Saudação vespertina",
    example: "Good afternoon, how are you?"
  },
  "good evening": {
    translation: "boa noite",
    context: "Saudação noturna",
    example: "Good evening, welcome!"
  },
  "good night": {
    translation: "boa noite",
    context: "Despedida noturna",
    example: "Good night, sleep well!"
  },
  "see you later": {
    translation: "até logo",
    context: "Despedida temporária",
    example: "See you later, bye!"
  },
  "see you tomorrow": {
    translation: "até amanhã",
    context: "Despedida para o dia seguinte",
    example: "See you tomorrow!"
  },
  "have a nice day": {
    translation: "tenha um bom dia",
    context: "Desejar um bom dia",
    example: "Have a nice day!"
  },
  "take care": {
    translation: "cuide-se",
    context: "Desejar cuidados",
    example: "Take care, see you soon!"
  },
  "good luck": {
    translation: "boa sorte",
    context: "Desejar sorte",
    example: "Good luck on your test!"
  },
  "congratulations": {
    translation: "parabéns",
    context: "Expressar felicitações",
    example: "Congratulations on your graduation!"
  },
  "happy birthday": {
    translation: "feliz aniversário",
    context: "Desejar feliz aniversário",
    example: "Happy birthday, Maria!"
  },
  "merry christmas": {
    translation: "feliz natal",
    context: "Desejar feliz natal",
    example: "Merry Christmas to everyone!"
  },
  "happy new year": {
    translation: "feliz ano novo",
    context: "Desejar feliz ano novo",
    example: "Happy New Year!"
  },
  "I love you": {
    translation: "eu te amo",
    context: "Expressar amor",
    example: "I love you so much!"
  },
  "I miss you": {
    translation: "eu sinto sua falta",
    context: "Expressar saudade",
    example: "I miss you, come back soon!"
  },
  "I'm tired": {
    translation: "eu estou cansado/a",
    context: "Expressar cansaço",
    example: "I'm tired, I need to rest"
  },
  "I'm hungry": {
    translation: "eu estou com fome",
    context: "Expressar fome",
    example: "I'm hungry, let's eat!"
  },
  "I'm thirsty": {
    translation: "eu estou com sede",
    context: "Expressar sede",
    example: "I'm thirsty, can I have some water?"
  },
  "I'm cold": {
    translation: "eu estou com frio",
    context: "Expressar frio",
    example: "I'm cold, can you close the window?"
  },
  "I'm hot": {
    translation: "eu estou com calor",
    context: "Expressar calor",
    example: "I'm hot, can you turn on the fan?"
  },
  "I don't understand": {
    translation: "eu não entendo",
    context: "Expressar falta de compreensão",
    example: "I don't understand, can you explain?"
  },
  "can you help me": {
    translation: "você pode me ajudar?",
    context: "Pedir ajuda",
    example: "Can you help me with this?"
  },
  "of course": {
    translation: "claro",
    context: "Concordar prontamente",
    example: "Of course, I'd be happy to help!"
  },
  "no problem": {
    translation: "sem problema",
    context: "Concordar facilmente",
    example: "No problem, I can do that!"
  },
  "you're welcome": {
    translation: "de nada",
    context: "Responder a agradecimento",
    example: "You're welcome, glad I could help!"
  },
  "that's right": {
    translation: "isso mesmo",
    context: "Confirmar algo",
    example: "That's right, exactly!"
  },
  "that's wrong": {
    translation: "isso está errado",
    context: "Corrigir algo",
    example: "That's wrong, the answer is different"
  },
  "I agree": {
    translation: "eu concordo",
    context: "Expressar concordância",
    example: "I agree with you completely"
  },
  "I disagree": {
    translation: "eu discordo",
    context: "Expressar discordância",
    example: "I disagree with that opinion"
  },
  "maybe": {
    translation: "talvez",
    context: "Expressar incerteza",
    example: "Maybe we should wait"
  },
  "probably": {
    translation: "provavelmente",
    context: "Expressar probabilidade",
    example: "He will probably come tomorrow"
  },
  "definitely": {
    translation: "definitivamente",
    context: "Expressar certeza",
    example: "I will definitely be there"
  },
  "never": {
    translation: "nunca",
    context: "Expressar negação absoluta",
    example: "I never eat meat"
  },
  "always": {
    translation: "sempre",
    context: "Expressar frequência constante",
    example: "I always drink coffee in the morning"
  },
  "sometimes": {
    translation: "às vezes",
    context: "Expressar frequência ocasional",
    example: "I sometimes go to the gym"
  },
  "usually": {
    translation: "geralmente",
    context: "Expressar frequência habitual",
    example: "I usually wake up at 7 AM"
  },
  "rarely": {
    translation: "raramente",
    context: "Expressar frequência baixa",
    example: "I rarely eat fast food"
  },
  "often": {
    translation: "frequentemente",
    context: "Expressar frequência alta",
    example: "I often visit my grandparents"
  },
  "every day": {
    translation: "todo dia",
    context: "Expressar frequência diária",
    example: "I exercise every day"
  },
  "every week": {
    translation: "toda semana",
    context: "Expressar frequência semanal",
    example: "I go to the movies every week"
  },
  "every month": {
    translation: "todo mês",
    context: "Expressar frequência mensal",
    example: "I pay my bills every month"
  },
  "every year": {
    translation: "todo ano",
    context: "Expressar frequência anual",
    example: "I visit my family every year"
  }
};

// Component for individual word translation
export const TranslatableWord = ({ word, className = "", showContext = true }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const wordRef = useRef(null);

  const wordLower = word.toLowerCase().trim();
  const translation = translationData[wordLower];

  if (!translation) {
    return <span className={className}>{word}</span>;
  }

  const handleMouseEnter = (e) => {
    if (wordRef.current) {
      const rect = wordRef.current.getBoundingClientRect();
      setTooltipPosition({
        x: rect.left + rect.width / 2,
        y: rect.top - 10
      });
    }
    setShowTooltip(true);
  };

  const handleMouseLeave = () => {
    setShowTooltip(false);
  };

  return (
    <span className="relative inline-block">
      <span
        ref={wordRef}
        className={`${className} text-blue-600 cursor-help border-b border-dotted border-blue-400 hover:text-blue-800 transition-colors`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {word}
      </span>
      
      {showTooltip && (
        <div
          className="fixed z-50 bg-white p-3 rounded-lg shadow-lg border border-gray-200 text-sm text-gray-700 max-w-xs"
          style={{
            left: tooltipPosition.x - 100,
            top: tooltipPosition.y - 80,
            transform: 'translateX(-50%)'
          }}
        >
          <div className="font-bold text-blue-600 mb-1">
            {translation.translation}
          </div>
          {showContext && (
            <>
              <div className="text-gray-600 text-xs mb-1">
                <strong>Contexto:</strong> {translation.context}
              </div>
              <div className="text-gray-500 text-xs italic">
                <strong>Exemplo:</strong> {translation.example}
              </div>
            </>
          )}
        </div>
      )}
    </span>
  );
};

// Component for phrase translation with reveal option
export const TranslatablePhrase = ({ phrase, translation, context, className = "" }) => {
  const [showTranslation, setShowTranslation] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const phraseRef = useRef(null);

  const handleMouseEnter = (e) => {
    if (phraseRef.current) {
      const rect = phraseRef.current.getBoundingClientRect();
      setTooltipPosition({
        x: rect.left + rect.width / 2,
        y: rect.top - 10
      });
    }
    setShowTooltip(true);
  };

  const handleMouseLeave = () => {
    setShowTooltip(false);
  };

  return (
    <div className="relative inline-block">
      <div className="flex items-center space-x-2">
        <span
          ref={phraseRef}
          className={`${className} text-gray-800`}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          {phrase}
        </span>
        
        <button
          onClick={() => setShowTranslation(!showTranslation)}
          className="text-blue-600 hover:text-blue-800 transition-colors"
          title={showTranslation ? "Ocultar tradução" : "Mostrar tradução"}
        >
          {showTranslation ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>

      {/* Hover tooltip */}
      {showTooltip && (
        <div
          className="fixed z-50 bg-white p-3 rounded-lg shadow-lg border border-gray-200 text-sm text-gray-700 max-w-xs"
          style={{
            left: tooltipPosition.x - 100,
            top: tooltipPosition.y - 80,
            transform: 'translateX(-50%)'
          }}
        >
          <div className="font-bold text-blue-600 mb-1">
            Tradução disponível
          </div>
          <div className="text-gray-600 text-xs">
            Clique no ícone do olho para ver
          </div>
        </div>
      )}

      {/* Revealed translation */}
      {showTranslation && (
        <div className="mt-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="text-sm">
            <div className="font-bold text-blue-800 mb-1">
              Tradução:
            </div>
            <div className="text-gray-700 mb-2">
              {translation}
            </div>
            {context && (
              <>
                <div className="font-bold text-blue-800 mb-1">
                  Contexto:
                </div>
                <div className="text-gray-700 text-xs">
                  {context}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Component for automatic text translation
export const TranslatableText = ({ text, className = "" }) => {
  // Split text into words and identify English words
  const words = text.split(/(\s+)/);
  
  return (
    <span className={className}>
      {words.map((word, index) => {
        // Check if word is English (simple heuristic)
        const isEnglish = /^[a-zA-Z]+$/.test(word.trim());
        
        if (isEnglish && word.trim()) {
          return <TranslatableWord key={index} word={word} />;
        }
        
        return word;
      })}
    </span>
  );
};

// Hook for managing translation state
export const useTranslation = () => {
  const [showAllTranslations, setShowAllTranslations] = useState(false);
  
  const toggleAllTranslations = () => {
    setShowAllTranslations(!showAllTranslations);
  };
  
  return {
    showAllTranslations,
    toggleAllTranslations
  };
};




