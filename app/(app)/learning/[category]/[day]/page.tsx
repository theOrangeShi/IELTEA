'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ChevronDown, ChevronUp, CheckCircle, XCircle, Home, BookOpen, Plus, Info, X } from 'lucide-react';
import { useAuth } from '@/app/providers';

interface Question {
  question: string;
  answer: string;
  explanation?: string;
  type?: 'fill-blank' | 'multiple-choice';
  paragraph?: string;
  options?: string[];
  correctAnswers?: string[];
}

interface Content {
  id: number;
  category: string;
  day_number: number;
  content_markdown: string;
  questions: Question[];
  items?: any[];
  writingTasks?: Record<string, string>;
}

interface UserAnswer {
  questionIndex: number;
  answer: string | string[];
  isCorrect: boolean;
}

const categories = {
  listening: {
    title: 'Listening',
    description: `Welcome to the IELTS Listening!

## Time

- Approximately 30 minutes
- The paper has **four** parts, with **ten** questions in each part. The questions are **in the same order** as the information in the recording
- You will hear the recordings **once only**. Different accents including British, Australian, New Zealand and North American are used
- You will lose marks for incorrect **spelling** and **grammar**
- Parts 1 and 2 deal with everyday, social situations
- Parts 3 and 4 deal with educational and training situations

## Types of question
- **Multiple choice** - Choose one correct answer (A, B, or C)
- **Matching** - Match items from the recording to options  
- **Plan/map/diagram labelling** - Complete labels on a visual
- **Form/note/table/flow chart/summary completion** - Fill in gaps in an outline
- **Sentence completion** - Fill in gaps using information from the recording
- **Short-answer questions** - Write short answers using information from the recording

## FAQ
- Read the word limit given carefully - you will lose marks for exceeding it
- Don't try to understand everything - focus on key words
- Keep your eye on the next question
- Watch for paraphrasing in answers`,
    description_short: 'IELTS Listening practice',
  },
  reading: {
    title: 'Reading Module',
    description: `Welcome to the IELTS Reading Module!

## What to Expect

In this module, you will practice:
- Reading comprehension and analysis
- Identifying main ideas and supporting details
- Understanding writers' opinions and arguments
- Scanning and skimming techniques

## How It Works

- Each day contains reading passages with questions
- Read carefully and answer comprehension questions
- You'll receive immediate feedback on your answers
- Track your progress as you complete each day

## Tips for Success

1. **Skim first** - Get an overview before reading in detail
2. **Manage time** - Don't spend too long on one question
3. **Look for keywords** - Match question keywords with passage text
4. **Practice daily** - Regular practice improves reading speed and comprehension

Good luck with your learning journey!`,
    description_short: 'IELTS Reading practice',
  },
  writing: {
    title: 'Writing',
    description: `Welcome to the IELTS Writing!

## What to Expect

In this module, you will practice:
- Academic and formal writing skills
- Essay structure and organization
- Expressing ideas clearly and coherently
- Using appropriate vocabulary and grammar

## Task Structure

### TASK 1 (20 minutes)
- Write at least 150 words
- Describe a diagram, chart, graph, process, or map
- Academic: Formal letter
- General: Informal letter

### TASK 2 (40 minutes)
- Write at least 250 words
- Write an essay in response to a point of view, argument, or problem

## Tips for Success

- Introduction (1-2 sentences) + Overview (key features) + Body paragraphs
- For Task 1: 'shows' = 'illustrates' = 'gives information about'
- Pay attention to dates and use correct tenses
- Use brackets for additional information

Good luck with your learning journey!`,
    description_short: 'IELTS Writing practice',
  },
  speaking: {
    title: 'Speaking',
    description: `Welcome to the IELTS Speaking!

## Time

- 11–14 minutes total
- There are three parts
- Four assessment criteria: Fluency and coherence; Lexical resource; Grammatical range and accuracy; Pronunciation

## Parts

### Part 1 – Introduction and Interview (4–5 minutes)
- The examiner introduces themselves and checks your identity
- General questions on familiar topics: home, family, work, studies or interests
- Tests ability to give opinions and information on everyday topics

### Part 2 – Individual Long Turn (3–4 minutes including 1 minute prep)
- You receive a task card asking you to talk about a particular topic
- You have 1 minute to prepare (pencil and paper provided for notes)
- Speak for 2 minutes on the topic
- The examiner may ask 1-2 follow-up questions
- Tests your ability to speak at length using appropriate language

### Part 3 – Discussion (4–5 minutes)
- Discuss issues related to Part 2 topic in a more general and abstract way
- Tests your ability to explain opinions and analyse issues

## FAQ
- The examiner isn't interested in your knowledge - topics are just an opportunity to speak
- Expand length of answers
- Prepare related vocabulary for different topics (including paraphrasing)
- Develop techniques of using different tenses in answers`,
    description_short: 'IELTS Speaking practice',
  },
};

const SPEAKING_TOPICS = [
  'Work',
  'Study',
  'Hometown',
  'Home',
  'Art',
  'Bicycles',
  'Birthdays',
  'Childhood',
  'Clothes',
  'Computers',
  'Daily routine',
  'Dictionaries',
  'Evenings',
  'Family & Friends',
  'Flowers',
  'Food',
  'Going Out',
  'Happiness',
  'Hobbies',
  'Holidays',
  'Horses',
  'Hotels',
  'Languages',
  'Laughing',
  'Libraries',
  'Museums',
  'Music',
  'Neighbors',
  'Noise',
  'Outdoor Activities',
  'Parties',
  'Parks',
  'Photos',
  'Public transportation',
  'Reading',
  'Restaurants',
  'Rivers',
  'Rooms',
  'Shoes',
  'Shopping',
  'Sports',
  'Teachers',
  'Technology',
  'Television',
  'Traffic',
  'Travel',
  'Trees',
  'Weather',
  'Weekends',
  'Zoos',
];

export default function LearningPage() {
  const params = useParams<{ category: string; day: string }>();
  const router = useRouter();
  const [content, setContent] = useState<Content | null>(null);
  const [loading, setLoading] = useState(true);
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [expandedQuestions, setExpandedQuestions] = useState<number[]>([]);
  const [inputFillStates, setInputFillStates] = useState<Record<number, string[]>>({});
  const [multipleChoiceStates, setMultipleChoiceStates] = useState<Record<number, string>>({});
  const [showInfoPopup, setShowInfoPopup] = useState(false);
  const [showSelfPrepareDialog, setShowSelfPrepareDialog] = useState(false);
  const [editingWritingTask, setEditingWritingTask] = useState<'T1' | 'T2' | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedContent, setEditedContent] = useState<Content | null>(null);
  const { user } = useAuth();

  const category = params?.category || '';
  const day = params?.day || '1';

  useEffect(() => {
    if (!category || !day) return;
    fetchContent();
  }, [category, day]);

  const fetchContent = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/content/${category}/${day}`, {
        headers: user?.id ? { Authorization: `Bearer ${localStorage.getItem('token')}` } : {},
      });

      if (!response.ok) throw new Error('Failed to fetch content');
      const data = await response.json();
      setContent(data.content);
      setEditedContent(data.content);
    } catch (error) {
      console.error('Error fetching content:', error);
      alert('Failed to fetch content');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSubmit = async (questionIndex: number, userAnswer: string | string[]) => {
    if (!content) return;

    const question = content.questions[questionIndex];
    let isCorrect = false;

    if (category === 'listening' && question.type) {
      if (question.type === 'fill-blank') {
        const userAnswersArray = Array.isArray(userAnswer) ? userAnswer : [userAnswer];
        const correctAnswers = question.correctAnswers || [];
        isCorrect = userAnswersArray.length === correctAnswers.length &&
          userAnswersArray.every((ans, idx) =>
            ans.trim().toLowerCase() === correctAnswers[idx]?.trim().toLowerCase()
          );
      } else if (question.type === 'multiple-choice') {
        const userAns = Array.isArray(userAnswer) ? userAnswer[0] : userAnswer;
        isCorrect = userAns.trim().toLowerCase() === question.answer.trim().toLowerCase();
      }
    } else {
      const userAns = Array.isArray(userAnswer) ? userAnswer[0] : userAnswer;
      isCorrect = userAns.trim().toLowerCase() === question.answer.trim().toLowerCase();
    }

    const newUserAnswers = [...userAnswers];
    newUserAnswers[questionIndex] = { questionIndex, answer: userAnswer, isCorrect };
    setUserAnswers(newUserAnswers);

    if (!expandedQuestions.includes(questionIndex)) {
      setExpandedQuestions([...expandedQuestions, questionIndex]);
    }

    if (!isCorrect && user) {
      try {
        const answerText = Array.isArray(userAnswer) ? userAnswer.join(', ') : userAnswer;
        const correctAnswerText = question.correctAnswers
          ? question.correctAnswers.join(', ')
          : question.answer;
        await fetch('/api/progress/wrong-answer', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify({
            contentId: content.id,
            category: content.category,
            dayNumber: content.day_number,
            questionIndex,
            questionText: question.question || question.paragraph || '',
            userAnswer: answerText,
            correctAnswer: correctAnswerText,
            explanation: question.explanation || '',
          }),
        });
      } catch (error) {
        console.error('Error recording wrong answer:', error);
      }
    }
  };

  const toggleQuestionExpand = (questionIndex: number) => {
    if (expandedQuestions.includes(questionIndex)) {
      setExpandedQuestions(expandedQuestions.filter(i => i !== questionIndex));
    } else {
      setExpandedQuestions([...expandedQuestions, questionIndex]);
    }
  };

  const handleAddToLibrary = async (questionIndex: number) => {
    const userAnswer = userAnswers[questionIndex];
    if (!userAnswer || userAnswer.isCorrect || !content) return;

    const question = content.questions[questionIndex];
    try {
      await fetch('/api/personal-library/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          wrongType: 'expression',
          expression: userAnswer.answer,
          meaning: question.explanation || 'See explanation',
          contentId: content.id,
          questionIndex,
        }),
      });
      alert('Added to personal library!');
    } catch (error) {
      console.error('Error adding to library:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-gold-200 border-t-gold-500 rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600">Loading content...</p>
        </div>
      </div>
    );
  }

  if (!content) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Content not found</p>
          <button
            onClick={() => router.push('/')}
            className="px-4 py-2 bg-gold-500 text-white rounded-lg hover:bg-gold-600"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const categoryInfo = categories[category as keyof typeof categories] || { title: 'Learning', description: '' };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b-2 border-gold-200 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center pl-28">
          <div>
            <h1 className="text-2xl font-bold text-gold-800">{categoryInfo.title} - Day {day}</h1>
            <p className="text-bronze-600 text-sm">Day {day}</p>
          </div>
          {user?.isAdmin && (
            <button
              onClick={() => setIsEditMode(!isEditMode)}
              className={`px-4 py-2 rounded-lg transition-colors font-semibold ${
                isEditMode
                  ? 'bg-red-500 text-white hover:bg-red-600'
                  : 'bg-gold-100 text-gold-700 hover:bg-gold-200'
              }`}
            >
              {isEditMode ? 'Done Editing' : 'Edit Content'}
            </button>
          )}
        </div>
      </header>

      {/* Floating Home Button */}
      <button
        onClick={() => router.push('/')}
        className="fixed top-6 left-6 z-40 p-3 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:shadow-xl transition-all border-2 border-gold-300 hover:border-gold-500"
        title="Back to Home"
      >
        <Home className="w-6 h-6 text-gold-600" />
      </button>

      {/* Floating Info Button */}
      <button
        onClick={() => setShowInfoPopup(true)}
        className="fixed top-6 right-6 z-40 p-3 bg-gold-500 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-110"
        title="View Module Information"
      >
        <Info className="w-6 h-6 text-white" />
      </button>

      {/* Self-Prepare Button (Speaking Only) */}
      {category === 'speaking' && (
        <button
          onClick={() => setShowSelfPrepareDialog(true)}
          className="fixed top-20 right-6 z-40 p-3 bg-gold-500 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-110 hover:bg-gold-600"
          title="Self-Prepare"
        >
          <BookOpen className="w-6 h-6 text-white" />
        </button>
      )}

      {/* Writing Tasks Button (Writing Only) */}
      {category === 'writing' && (
        <button
          onClick={() => setEditingWritingTask(editingWritingTask ? null : 'T1')}
          className="fixed top-20 right-6 z-40 p-3 bg-gold-500 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-110 hover:bg-gold-600"
          title="Writing Tasks (T1, T2)"
        >
          <BookOpen className="w-6 h-6 text-white" />
        </button>
      )}

      {/* Main Content */}
      <main className="container mx-auto max-w-4xl px-4 py-8">
        {/* Content Markdown - Edit Mode */}
        {isEditMode && user?.isAdmin && editedContent && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12 p-6 bg-yellow-50 rounded-lg border-2 border-yellow-200"
          >
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Edit Content (Markdown):
            </label>
            <textarea
              value={editedContent.content_markdown || ''}
              onChange={(e) => {
                if (editedContent) {
                  setEditedContent({
                    ...editedContent,
                    content_markdown: e.target.value,
                  });
                }
              }}
              className="w-full h-48 p-4 border-2 border-yellow-300 rounded-lg font-mono text-sm focus:ring-2 focus:ring-gold-400 focus:border-transparent"
              placeholder="Enter markdown content..."
            />
            <p className="text-xs text-gray-500 mt-2">Changes are only in the frontend, not saved to database.</p>
          </motion.div>
        )}

        {/* Content Markdown - View Mode */}
        {!isEditMode && content.content_markdown && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12 p-6 bg-gray-50 rounded-lg border border-gray-200"
          >
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {editedContent?.content_markdown || content.content_markdown}
            </ReactMarkdown>
          </motion.div>
        )}

        {/* Questions Section */}
        {content.questions && content.questions.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Questions</h2>
            {(editedContent?.questions || content.questions).map((question, index) => {
              const userAnswer = userAnswers[index];
              const isAnswered = !!userAnswer;
              const isExpanded = expandedQuestions.includes(index);

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-2 border-gray-200 rounded-lg overflow-hidden hover:border-gold-200 transition-colors"
                >
                  <button
                    onClick={() => toggleQuestionExpand(index)}
                    className="w-full p-4 bg-white hover:bg-gray-50 flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-3 flex-1 text-left">
                      <div className="text-lg font-semibold text-gray-700">Q{index + 1}</div>
                      <div className="text-sm text-gray-600">
                        {question.question || question.paragraph?.substring(0, 50) + '...'}
                      </div>
                      {isAnswered && (
                        <div className="flex items-center">
                          {userAnswer.isCorrect ? (
                            <CheckCircle className="w-5 h-5 text-green-500" />
                          ) : (
                            <XCircle className="w-5 h-5 text-red-500" />
                          )}
                        </div>
                      )}
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 text-gray-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    )}
                  </button>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-t border-gray-200 bg-gray-50"
                      >
                        <div className="p-4 space-y-4">
                          {/* Edit Mode - Admin */}
                          {isEditMode && user?.isAdmin && editedContent && (
                            <div className="bg-yellow-50 border-2 border-yellow-200 p-4 rounded-lg space-y-3">
                              <p className="text-sm font-semibold text-gray-700">Edit Question {index + 1}:</p>
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Question:</label>
                                <input
                                  type="text"
                                  value={question.question || ''}
                                  onChange={(e) => {
                                    const newQuestions = [...editedContent.questions];
                                    newQuestions[index] = { ...newQuestions[index], question: e.target.value };
                                    setEditedContent({ ...editedContent, questions: newQuestions });
                                  }}
                                  className="w-full p-2 border border-yellow-300 rounded text-sm focus:ring-2 focus:ring-gold-400"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Correct Answer:</label>
                                <input
                                  type="text"
                                  value={question.answer || ''}
                                  onChange={(e) => {
                                    const newQuestions = [...editedContent.questions];
                                    newQuestions[index] = { ...newQuestions[index], answer: e.target.value };
                                    setEditedContent({ ...editedContent, questions: newQuestions });
                                  }}
                                  className="w-full p-2 border border-yellow-300 rounded text-sm focus:ring-2 focus:ring-gold-400"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Explanation:</label>
                                <textarea
                                  value={question.explanation || ''}
                                  onChange={(e) => {
                                    const newQuestions = [...editedContent.questions];
                                    newQuestions[index] = { ...newQuestions[index], explanation: e.target.value };
                                    setEditedContent({ ...editedContent, questions: newQuestions });
                                  }}
                                  className="w-full p-2 border border-yellow-300 rounded text-sm h-20 focus:ring-2 focus:ring-gold-400"
                                />
                              </div>
                            </div>
                          )}

                          {/* View Mode */}
                          {!isEditMode && (
                            <>
                              {/* Question Text */}
                              {question.question && (
                                <div>
                                  <p className="text-sm font-medium text-gray-700 mb-2">Question:</p>
                                  <p className="text-gray-600">{question.question}</p>
                                </div>
                              )}

                              {/* Paragraph */}
                              {question.paragraph && (
                                <div>
                                  <p className="text-sm font-medium text-gray-700 mb-2">Text:</p>
                                  <p className="text-gray-600 whitespace-pre-wrap">{question.paragraph}</p>
                                </div>
                              )}

                              {/* Multiple Choice Options */}
                              {question.options && (
                                <div>
                                  <p className="text-sm font-medium text-gray-700 mb-2">Choose Answer:</p>
                                  <div className="space-y-2">
                                    {question.options.map((option, optIndex) => (
                                      <button
                                        key={optIndex}
                                        onClick={() => {
                                          handleAnswerSubmit(index, option);
                                          setMultipleChoiceStates({ ...multipleChoiceStates, [index]: option });
                                        }}
                                        className={`w-full text-left p-3 border-2 rounded-lg transition-all ${
                                          multipleChoiceStates[index] === option
                                            ? 'border-gold-500 bg-gold-50'
                                            : 'border-gray-300 hover:border-gold-300'
                                        }`}
                                      >
                                        {option}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Answer */}
                              {isAnswered && (
                                <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
                                  <p className="text-sm font-medium text-blue-800 mb-1">Your Answer:</p>
                                  <p className="text-blue-700">{Array.isArray(userAnswer.answer) ? userAnswer.answer.join(', ') : userAnswer.answer}</p>
                                </div>
                              )}

                              {/* Correct Answer and Explanation */}
                              {isAnswered && (
                                <>
                                  <div className={`p-3 rounded-lg border ${userAnswer.isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                                    <p className={`text-sm font-medium ${userAnswer.isCorrect ? 'text-green-800' : 'text-red-800'} mb-1`}>
                                      {userAnswer.isCorrect ? '✓ Correct!' : '✗ Correct Answer:'}
                                    </p>
                                    <p className={userAnswer.isCorrect ? 'text-green-700' : 'text-red-700'}>
                                      {question.correctAnswers ? question.correctAnswers.join(', ') : question.answer}
                                    </p>
                                  </div>

                                  {question.explanation && (
                                    <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                                      <p className="text-sm font-medium text-amber-800 mb-1">Explanation:</p>
                                      <p className="text-amber-700">{question.explanation}</p>
                                    </div>
                                  )}

                                  {!userAnswer.isCorrect && user && (
                                    <button
                                      onClick={() => handleAddToLibrary(index)}
                                      className="w-full flex items-center justify-center space-x-2 p-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors"
                                    >
                                      <Plus className="w-4 h-4" />
                                      <span>Add to Personal Library</span>
                                    </button>
                                  )}
                                </>
                              )}
                            </>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Info Popup */}
        <AnimatePresence>
          {showInfoPopup && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 flex items-center justify-center z-50 bg-black/60 backdrop-blur-sm p-4"
              onClick={() => setShowInfoPopup(false)}
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-white rounded-2xl p-8 max-w-2xl max-h-[80vh] overflow-y-auto shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-3xl font-bold text-gold-800" style={{ fontFamily: "'Centaur', 'Century', serif" }}>
                    {categories[category as keyof typeof categories]?.title || 'Module Info'}
                  </h2>
                  <button
                    onClick={() => setShowInfoPopup(false)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="w-6 h-6 text-gray-600" />
                  </button>
                </div>
                <div className="markdown-content">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {categories[category as keyof typeof categories]?.description || 'No description available'}
                  </ReactMarkdown>
                </div>
                <button
                  onClick={() => setShowInfoPopup(false)}
                  className="w-full mt-6 bg-gray-200 text-gray-700 font-semibold py-3 px-6 rounded-lg hover:bg-gray-300 transition-all"
                >
                  Close
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Self-Prepare Dialog */}
        <AnimatePresence>
          {showSelfPrepareDialog && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4"
              onClick={() => setShowSelfPrepareDialog(false)}
            >
              <motion.div
                initial={{ scale: 0.95, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 20 }}
                className="bg-amber-50 rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header */}
                <div className="p-4 border-b border-gray-300 flex items-center justify-between">
                  <h2 className="text-2xl font-serif text-gray-800">Self-Prepare</h2>
                  <button
                    onClick={() => setShowSelfPrepareDialog(false)}
                    className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                  >
                    <X className="w-6 h-6 text-gray-600" />
                  </button>
                </div>

                {/* Topic Tabs */}
                <div className="border-b border-gray-300 overflow-x-auto">
                  <div className="flex min-w-max border-b border-gray-300 divide-x divide-gray-300">
                    {SPEAKING_TOPICS.map((topic) => (
                      <button
                        key={topic}
                        onClick={() => {}}
                        className="px-4 py-2 text-sm bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors whitespace-nowrap focus:outline-none first:bg-gray-200 first:text-gray-900"
                      >
                        {topic}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                  <div className="grid grid-cols-1 gap-6">
                    {/* Standard Expressions */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-sans text-gray-400 italic">Standard Expressions</h3>
                      </div>

                      {/* Standard Expressions Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {/* Sample Standard Expressions */}
                        {[
                          { title: "I've always been interested in...", paraphrase1: "It's something I've been passionate about for years", paraphrase2: "This is a field that has always attracted my attention" },
                          { title: "On the other hand...", paraphrase1: "However, we must also consider...", paraphrase2: "At the same time, it's important to acknowledge..." }
                        ].map((expr, idx) => (
                          <div
                            key={idx}
                            className="p-4 rounded-lg bg-white border border-gray-300 hover:bg-gray-50 cursor-pointer transition-colors"
                          >
                            <div className="space-y-2">
                              <div className="text-gray-800 font-medium mb-1">{expr.title}</div>
                              <div className="text-gray-600 space-y-1 text-sm">
                                <div>→ {expr.paraphrase1}</div>
                                <div>→ {expr.paraphrase2}</div>
                              </div>
                            </div>
                          </div>
                        ))}
                        {[].length === 0 && (
                          <div className="text-center text-gray-500 py-8">Loading expressions...</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Writing Tasks Modal */}
        <AnimatePresence>
          {editingWritingTask && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 flex items-center justify-center z-[60] bg-black/60 backdrop-blur-sm p-4"
              onClick={() => setEditingWritingTask(null)}
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-white rounded-2xl p-8 max-w-3xl w-full max-h-[80vh] overflow-y-auto shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="space-y-4">
                  {/* Task tabs */}
                  <div className="flex border-b-2 border-gray-300 mb-4">
                    {(['T1', 'T2'] as const).map((task) => (
                      <button
                        key={task}
                        onClick={() => setEditingWritingTask(task as 'T1' | 'T2')}
                        className={`px-6 py-3 font-bold transition-all border-b-2 -mb-0.5 ${
                          editingWritingTask === task
                            ? 'border-gold-500 text-gold-600 bg-gold-50'
                            : 'border-transparent text-gray-600 hover:text-gray-800'
                        }`}
                      >
                        {task}
                      </button>
                    ))}
                  </div>

                  {/* Edit textarea */}
                  <textarea
                    placeholder={`Enter markdown content for ${editingWritingTask}...\nPress Ctrl+Enter to save`}
                    className="w-full h-64 px-4 py-3 rounded-lg font-mono text-sm resize-none border-2 border-gray-300 focus:ring-2 focus:ring-gold-400 focus:border-transparent"
                    defaultValue=""
                  />

                  {/* Preview */}
                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <h4 className="text-sm font-semibold text-gray-600 mb-3">Preview:</h4>
                    <div className="markdown-content text-sm">
                      <p className="text-gray-500">Your preview will appear here...</p>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex space-x-2">
                    <button
                      onClick={() => alert('Save functionality (Ctrl+Enter)')}
                      className="flex-1 px-4 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all font-semibold"
                    >
                      Save (Ctrl+Enter)
                    </button>
                    <button
                      onClick={() => setEditingWritingTask(null)}
                      className="px-4 py-3 bg-gray-400 text-white rounded-lg hover:bg-gray-500 transition-all font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pagination Footer */}
        <div className="flex justify-center items-center py-12 mt-8">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => router.push(`/learning/${category}/${Math.max(1, Number(day) - 1)}`)}
              className="px-4 py-2 text-gold-600 hover:text-gold-700 hover:bg-gold-50 rounded-lg transition-colors font-semibold text-base"
            >
              &lt;
            </button>
            <div className="text-center">
              <div className="text-lg font-bold text-gold-700 min-w-0">
                {day}
              </div>
            </div>
            <button
              onClick={() => router.push(`/learning/${category}/${Number(day) + 1}`)}
              className="px-4 py-2 text-gold-600 hover:text-gold-700 hover:bg-gold-50 rounded-lg transition-colors font-semibold text-base"
            >
              &gt;
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
