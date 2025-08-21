import React, { useState } from 'react';
import { TranslatableWord, TranslatablePhrase, TranslatableText } from './TranslationHelper';
import { BookOpen, Headphones, Video, Globe, Download, ExternalLink } from 'lucide-react';

function Resources() {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const resources = [
    {
      category: 'grammar',
      title: 'Essential Grammar Rules',
      description: 'Master the fundamental grammar concepts for confident English communication',
      type: 'PDF Guide',
      icon: BookOpen,
      content: [
        {
          title: "Present Simple vs Present Continuous",
          examples: [
            "I work every day (routine)",
            "I am working now (current action)",
            "She studies English (habit)",
            "She is studying right now (ongoing)"
          ],
          explanation: "Use Present Simple for habits and routines, Present Continuous for actions happening now"
        },
        {
          title: "Past Simple vs Present Perfect",
          examples: [
            "I went to Paris last year (specific time)",
            "I have been to Paris (experience)",
            "She finished the book yesterday (completed)",
            "She has finished the book (recent completion)"
          ],
          explanation: "Past Simple for specific past times, Present Perfect for experiences and recent actions"
        }
      ]
    },
    {
      category: 'vocabulary',
      title: 'Daily Conversation Words',
      description: 'Learn the most common words and phrases used in everyday English',
      type: 'Interactive List',
      icon: Headphones,
      content: [
        {
          title: "Greetings and Farewells",
          examples: [
            "Good morning / Good afternoon / Good evening",
            "Hello / Hi / Hey",
            "Goodbye / Bye / See you later",
            "Have a nice day / Take care"
          ],
          explanation: "Essential phrases for polite and friendly communication"
        },
        {
          title: "Expressing Feelings",
          examples: [
            "I'm happy / I'm sad / I'm excited",
            "I feel great / I feel terrible",
            "I'm tired / I'm energetic",
            "I'm nervous / I'm confident"
          ],
          explanation: "Words to describe your emotional state and feelings"
        }
      ]
    },
    {
      category: 'pronunciation',
      title: 'Pronunciation Guide',
      description: 'Improve your speaking with proper pronunciation and intonation',
      type: 'Audio Lessons',
      icon: Video,
      content: [
        {
          title: "Vowel Sounds",
          examples: [
            "cat / cut / caught (different 'a' sounds)",
            "see / sit / seat (different 'e' sounds)",
            "boot / book / boat (different 'o' sounds)"
          ],
          explanation: "Practice distinguishing between similar vowel sounds"
        },
        {
          title: "Word Stress",
          examples: [
            "PHOtograph (stress on first syllable)",
            "phoTOgrapher (stress on second syllable)",
            "photoGRAphic (stress on third syllable)"
          ],
          explanation: "Learn where to place emphasis in multi-syllable words"
        }
      ]
    },
    {
      category: 'listening',
      title: 'Listening Practice',
      description: 'Enhance your listening skills with various audio materials',
      type: 'Audio Collection',
      icon: Headphones,
      content: [
        {
          title: "Conversation Practice",
          examples: [
            "Ordering food at a restaurant",
            "Asking for directions",
            "Making small talk",
            "Booking appointments"
          ],
          explanation: "Real-world listening scenarios for practical learning"
        },
        {
          title: "News and Podcasts",
          examples: [
            "BBC Learning English",
            "VOA Learning English",
            "ESL Pod",
            "6 Minute English"
          ],
          explanation: "Authentic content to improve listening comprehension"
        }
      ]
    },
    {
      category: 'writing',
      title: 'Writing Skills',
      description: 'Develop your written English for emails, essays, and more',
      type: 'Writing Templates',
      icon: BookOpen,
      content: [
        {
          title: "Email Writing",
          examples: [
            "Formal business emails",
            "Informal friendly emails",
            "Thank you messages",
            "Request emails"
          ],
          explanation: "Learn the structure and tone for different types of emails"
        },
        {
          title: "Essay Structure",
          examples: [
            "Introduction with thesis statement",
            "Body paragraphs with examples",
            "Conclusion with summary",
            "Transition words and phrases"
          ],
          explanation: "Master the basic structure for academic and creative writing"
        }
      ]
    },
    {
      category: 'culture',
      title: 'Cultural Context',
      description: 'Understand English-speaking cultures and social norms',
      type: 'Cultural Guide',
      icon: Globe,
      content: [
        {
          title: "Social Etiquette",
          examples: [
            "Greeting customs in different countries",
            "Table manners and dining etiquette",
            "Gift-giving traditions",
            "Business meeting protocols"
          ],
          explanation: "Learn about cultural differences and social expectations"
        },
        {
          title: "Holidays and Celebrations",
          examples: [
            "Christmas traditions",
            "Thanksgiving customs",
            "Halloween celebrations",
            "National holidays"
          ],
          explanation: "Understand the cultural significance of important celebrations"
        }
      ]
    }
  ];

  const filteredResources = selectedCategory === 'all' 
    ? resources 
    : resources.filter(resource => resource.category === selectedCategory);

  const categories = [
    { id: 'all', name: 'Todos', color: 'bg-gray-500' },
    { id: 'grammar', name: 'Gramática', color: 'bg-blue-500' },
    { id: 'vocabulary', name: 'Vocabulário', color: 'bg-green-500' },
    { id: 'pronunciation', name: 'Pronúncia', color: 'bg-purple-500' },
    { id: 'listening', name: 'Audição', color: 'bg-orange-500' },
    { id: 'writing', name: 'Escrita', color: 'bg-red-500' },
    { id: 'culture', name: 'Cultura', color: 'bg-indigo-500' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            📚 Recursos de Aprendizado
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Explore nossa coleção completa de materiais para aprender inglês de forma eficaz e divertida
          </p>
        </div>

        {/* Category Filter */}
        <div className="mb-8">
          <div className="flex flex-wrap justify-center gap-3">
            {categories.map(category => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-6 py-3 rounded-full font-medium transition-all ${
                  selectedCategory === category.id
                    ? `${category.color} text-white shadow-lg scale-105`
                    : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {/* Resources Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {filteredResources.map((resource, index) => {
            const IconComponent = resource.icon;
            return (
              <div key={index} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all transform hover:scale-105">
                {/* Resource Header */}
                <div className="p-6 border-b border-gray-100">
                  <div className="flex items-start space-x-4">
                    <div className={`w-12 h-12 ${getCategoryColor(resource.category)} rounded-lg flex items-center justify-center`}>
                      <IconComponent className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 mb-2">
                        {resource.title}
                      </h3>
                      <p className="text-gray-600 mb-3">
                        {resource.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                          {resource.type}
                        </span>
                        <div className="flex space-x-2">
                          <button className="text-blue-600 hover:text-blue-800 transition-colors">
                            <Download className="w-5 h-5" />
                          </button>
                          <button className="text-green-600 hover:text-green-800 transition-colors">
                            <ExternalLink className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Resource Content */}
                <div className="p-6">
                  <div className="space-y-6">
                    {resource.content.map((item, itemIndex) => (
                      <div key={itemIndex} className="border-l-4 border-blue-500 pl-4">
                        <h4 className="font-bold text-gray-900 mb-3">
                          {item.title}
                        </h4>
                        
                        <div className="mb-3">
                          <p className="text-sm text-gray-600 mb-2">
                            <strong>Exemplos:</strong>
                          </p>
                          <div className="space-y-2">
                            {item.examples.map((example, exampleIndex) => (
                              <div key={exampleIndex} className="bg-gray-50 p-3 rounded-lg">
                                <TranslatableText text={example} />
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="bg-blue-50 p-3 rounded-lg">
                          <p className="text-sm text-blue-800">
                            <strong>Explicação:</strong> {item.explanation}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Translation Help */}
        <div className="mt-12 bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4 text-center">
            💡 Como usar as traduções nos recursos
          </h3>
          <div className="grid md:grid-cols-2 gap-6 text-sm text-gray-600">
            <div>
              <strong>Palavras azuis:</strong> Passe o mouse sobre palavras em inglês para ver tradução instantânea
            </div>
            <div>
              <strong>Contexto:</strong> Entenda quando e como usar cada expressão
            </div>
            <div>
              <strong>Exemplos práticos:</strong> Veja as frases sendo usadas em situações reais
            </div>
            <div>
              <strong>Aprendizado ativo:</strong> Interaja com o conteúdo para melhor memorização
            </div>
          </div>
        </div>

        {/* Quick Tips */}
        <div className="mt-8 grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-6 text-center shadow-lg">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-8 h-8 text-blue-600" />
            </div>
            <h4 className="font-bold text-gray-900 mb-2">Estude Regularmente</h4>
            <p className="text-sm text-gray-600">
              Dedique pelo menos 15 minutos por dia para ver os recursos
            </p>
          </div>
          
          <div className="bg-white rounded-xl p-6 text-center shadow-lg">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Headphones className="w-8 h-8 text-green-600" />
            </div>
            <h4 className="font-bold text-gray-900 mb-2">Pratique a Pronúncia</h4>
            <p className="text-sm text-gray-600">
              Repita as frases em voz alta para melhorar sua fala
            </p>
          </div>
          
          <div className="bg-white rounded-xl p-6 text-center shadow-lg">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Globe className="w-8 h-8 text-purple-600" />
            </div>
            <h4 className="font-bold text-gray-900 mb-2">Use no Contexto</h4>
            <p className="text-sm text-gray-600">
              Aplique o que aprendeu em conversas reais
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper function to get category colors
function getCategoryColor(category) {
  const colors = {
    grammar: 'bg-blue-500',
    vocabulary: 'bg-green-500',
    pronunciation: 'bg-purple-500',
    listening: 'bg-orange-500',
    writing: 'bg-red-500',
    culture: 'bg-indigo-500'
  };
  return colors[category] || 'bg-gray-500';
}

export default Resources;
