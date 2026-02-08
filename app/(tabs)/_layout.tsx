import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { 
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Dimensions,
} from 'react-native';
import { questions, type Question } from './questions';

type ScreenType = 'home' | 'quiz' | 'results';
type UserAnswersType = Record<string, string | string[]>;

const { width } = Dimensions.get('window');

export default function App() {
  const [screen, setScreen] = useState<ScreenType>('home');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<UserAnswersType>({});
  const [currentScore, setCurrentScore] = useState(0);
  const [highestScore, setHighestScore] = useState(0);
  const [quizHistory, setQuizHistory] = useState<number[]>([]);

  const startQuiz = () => {
    setScreen('quiz');
    setCurrentQuestionIndex(0);
    setUserAnswers({});
    setCurrentScore(0);
  };

  const selectAnswer = (questionId: string, answer: string) => {
    const currentQuestion = questions[currentQuestionIndex];
    
    if (currentQuestion.type === 'checkbox') {
      const currentAnswers = (userAnswers[questionId] as string[]) || [];
      let newAnswers: string[];
      
      if (currentAnswers.includes(answer)) {
        newAnswers = currentAnswers.filter(a => a !== answer);
      } else {
        newAnswers = [...currentAnswers, answer];
      }
      
      setUserAnswers({
        ...userAnswers,
        [questionId]: newAnswers,
      });
    } else {
      setUserAnswers({
        ...userAnswers,
        [questionId]: answer,
      });
    }
  };

  const goToNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      finishQuiz();
    }
  };

  const goToPrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const finishQuiz = () => {
    let score = 0;
    questions.forEach((question: Question) => {
      const userAnswer = userAnswers[question.id];
      
      if (question.type === 'checkbox') {
        if (JSON.stringify((userAnswer as string[])?.sort()) === JSON.stringify((question.answer as string[]).sort())) {
          score++;
        }
      } else {
        if (userAnswer === question.answer) {
          score++;
        }
      }
    });
    
    setCurrentScore(score);
    if (score > highestScore) {
      setHighestScore(score);
    }
    setQuizHistory([...quizHistory, score]);
    setScreen('results');
  };

  const isAnswerSelected = (questionId: string, answer: string) => {
    const currentQuestion = questions[currentQuestionIndex];
    
    if (currentQuestion.type === 'checkbox') {
      return (userAnswers[questionId] as string[])?.includes(answer) || false;
    } else {
      return userAnswers[questionId] === answer;
    }
  };

  const getLetterGrade = (percentage: number): string => {
    if (percentage >= 90) return 'A';
    if (percentage >= 80) return 'B';
    if (percentage >= 70) return 'C';
    if (percentage >= 60) return 'D';
    return 'F';
  };

  const getGradeColor = (grade: string): string => {
    switch(grade) {
      case 'A': return '#10b981';
      case 'B': return '#3b82f6';
      case 'C': return '#f59e0b';
      case 'D': return '#f97316';
      case 'F': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const currentQuestion = questions[currentQuestionIndex];

  // Welcome Screen
  if (screen === 'home') {
    const averageScore = quizHistory.length > 0 
      ? Math.round(quizHistory.reduce((a, b) => a + b, 0) / quizHistory.length)
      : 0;
    
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />
        
        <View style={styles.headerBar}>
          <View style={styles.headerContent}>
            <View style={styles.logoSection}>
              <View style={styles.bookIcon}>
                <Text style={styles.bookIconText}>📚</Text>
              </View>
              <View>
                <Text style={styles.headerTitle}>Programming Assessment</Text>
                <Text style={styles.headerSubtitle}>Computer Science Department</Text>
              </View>
            </View>
          </View>
        </View>

        <ScrollView style={styles.mainContent} showsVerticalScrollIndicator={false}>
          <View style={styles.welcomeSection}>
            <View style={styles.welcomeCard}>
              <Text style={styles.welcomeTitle}>Welcome to the Quiz</Text>
              <View style={styles.divider} />
              
              <View style={styles.infoRow}>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Total Questions</Text>
                  <Text style={styles.infoValue}>{questions.length}</Text>
                </View>
                <View style={styles.infoDivider} />
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Estimated Time</Text>
                  <Text style={styles.infoValue}>{Math.ceil(questions.length * 1.5)} min</Text>
                </View>
              </View>

              <View style={styles.instructionsBox}>
                <Text style={styles.instructionsTitle}>Instructions:</Text>
                <Text style={styles.instructionText}>• Read each question carefully</Text>
                <Text style={styles.instructionText}>• Select the most appropriate answer(s)</Text>
                <Text style={styles.instructionText}>• You can navigate back to review answers</Text>
                <Text style={styles.instructionText}>• Submit when you're confident with your answers</Text>
              </View>

              <TouchableOpacity style={styles.beginButton} onPress={startQuiz}>
                <Text style={styles.beginButtonText}>Begin Assessment</Text>
              </TouchableOpacity>
            </View>

            {quizHistory.length > 0 && (
              <View style={styles.performanceCard}>
                <Text style={styles.performanceTitle}>Your Performance History</Text>
                <View style={styles.performanceStats}>
                  <View style={styles.statBox}>
                    <Text style={styles.statLabel}>Attempts</Text>
                    <Text style={styles.statValue}>{quizHistory.length}</Text>
                  </View>
                  <View style={styles.statBox}>
                    <Text style={styles.statLabel}>Best Score</Text>
                    <Text style={styles.statValue}>{highestScore}/{questions.length}</Text>
                  </View>
                  <View style={styles.statBox}>
                    <Text style={styles.statLabel}>Average</Text>
                    <Text style={styles.statValue}>{averageScore}/{questions.length}</Text>
                  </View>
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Quiz Screen
  if (screen === 'quiz') {
    const answeredQuestions = Object.keys(userAnswers).length;
    const progressPercentage = ((currentQuestionIndex + 1) / questions.length) * 100;

    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />
        
        <View style={styles.quizHeader}>
          <View style={styles.quizHeaderTop}>
            <Text style={styles.quizTitle}>Programming Assessment</Text>
            <TouchableOpacity 
              style={styles.exitQuizButton}
              onPress={() => setScreen('home')}
            >
              <Text style={styles.exitQuizText}>Exit</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.progressSection}>
            <View style={styles.progressInfo}>
              <Text style={styles.progressLabel}>Question {currentQuestionIndex + 1} of {questions.length}</Text>
              <Text style={styles.progressPercent}>{Math.round(progressPercentage)}%</Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progressPercentage}%` }]} />
            </View>
          </View>
        </View>

        <ScrollView 
          style={styles.quizContent}
          contentContainerStyle={styles.quizContentContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.questionCard}>
            <View style={styles.questionHeader}>
              <View style={styles.questionNumberBadge}>
                <Text style={styles.questionNumberText}>Q{currentQuestionIndex + 1}</Text>
              </View>
              <View style={styles.questionTypeChip}>
                <Text style={styles.questionTypeChipText}>
                  {currentQuestion.type === 'checkbox' ? 'Multiple Select' : 'Single Select'}
                </Text>
              </View>
            </View>

            <Text style={styles.questionPrompt}>{currentQuestion.question}</Text>

            <View style={styles.answersSection}>
              {Object.entries(currentQuestion.choices).map(([key, value], index) => {
                const isSelected = isAnswerSelected(currentQuestion.id, key);
                const optionNumber = String.fromCharCode(65 + index); // A, B, C, D...
                
                return (
                  <TouchableOpacity
                    key={key}
                    style={[
                      styles.answerOption,
                      isSelected && styles.answerOptionSelected,
                    ]}
                    onPress={() => selectAnswer(currentQuestion.id, key)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.answerLeft}>
                      <View style={[
                        styles.optionCircle,
                        isSelected && styles.optionCircleSelected
                      ]}>
                        <Text style={[
                          styles.optionLetter,
                          isSelected && styles.optionLetterSelected
                        ]}>
                          {optionNumber}
                        </Text>
                      </View>
                    </View>
                    
                    <Text style={[
                      styles.answerText,
                      isSelected && styles.answerTextSelected
                    ]}>
                      {String(value)}
                    </Text>

                    {isSelected && (
                      <View style={styles.selectedIndicator}>
                        <Text style={styles.selectedCheck}>✓</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </ScrollView>

        <View style={styles.quizFooter}>
          <View style={styles.footerContent}>
            <TouchableOpacity
              style={[
                styles.footerButton,
                styles.backButton,
                currentQuestionIndex === 0 && styles.footerButtonDisabled
              ]}
              onPress={goToPrevious}
              disabled={currentQuestionIndex === 0}
            >
              <Text style={[
                styles.footerButtonText,
                currentQuestionIndex === 0 && styles.footerButtonTextDisabled
              ]}>
                ← Previous
              </Text>
            </TouchableOpacity>

            <View style={styles.answerStatus}>
              <Text style={styles.answerStatusText}>
                {answeredQuestions} of {questions.length} answered
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.footerButton, styles.nextButton]}
              onPress={goToNext}
            >
              <Text style={styles.footerButtonTextWhite}>
                {currentQuestionIndex === questions.length - 1 ? 'Submit →' : 'Next →'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // Results Screen
  if (screen === 'results') {
    const percentage = Math.round((currentScore / questions.length) * 100);
    const grade = getLetterGrade(percentage);
    const gradeColor = getGradeColor(grade);

    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />
        
        <View style={styles.resultsHeader}>
          <Text style={styles.resultsHeaderTitle}>Assessment Results</Text>
        </View>

        <ScrollView 
          style={styles.resultsContent}
          contentContainerStyle={styles.resultsContentContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.gradeCard}>
            <View style={styles.gradeSection}>
              <Text style={styles.gradeLabel}>Your Grade</Text>
              <View style={[styles.gradeBadge, { backgroundColor: gradeColor }]}>
                <Text style={styles.gradeText}>{grade}</Text>
              </View>
              <Text style={styles.gradePercentage}>{percentage}%</Text>
            </View>
          </View>

          <View style={styles.scoreBreakdown}>
            <Text style={styles.breakdownTitle}>Score Breakdown</Text>
            
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Correct Answers</Text>
              <Text style={styles.breakdownValue}>{currentScore}</Text>
            </View>
            
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Incorrect Answers</Text>
              <Text style={styles.breakdownValue}>{questions.length - currentScore}</Text>
            </View>
            
            <View style={styles.breakdownDivider} />
            
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabelBold}>Total Questions</Text>
              <Text style={styles.breakdownValueBold}>{questions.length}</Text>
            </View>

            <View style={styles.accuracyBar}>
              <View style={styles.accuracyTrack}>
                <View 
                  style={[
                    styles.accuracyFill, 
                    { width: `${percentage}%`, backgroundColor: gradeColor }
                  ]} 
                />
              </View>
              <Text style={styles.accuracyLabel}>Accuracy: {percentage}%</Text>
            </View>
          </View>

          <View style={styles.feedbackCard}>
            <Text style={styles.feedbackTitle}>Performance Feedback</Text>
            <Text style={styles.feedbackText}>
              {percentage >= 90 && "Outstanding performance! You have demonstrated exceptional understanding of the material."}
              {percentage >= 80 && percentage < 90 && "Excellent work! You show strong comprehension with minor areas for improvement."}
              {percentage >= 70 && percentage < 80 && "Good effort! You have a solid grasp of the concepts with room to strengthen your knowledge."}
              {percentage >= 60 && percentage < 70 && "Fair performance. Consider reviewing the material to improve your understanding."}
              {percentage < 60 && "Additional study is recommended. Please review the course materials and try again."}
            </Text>
          </View>

          {quizHistory.length > 1 && (
            <View style={styles.comparisonCard}>
              <Text style={styles.comparisonTitle}>Historical Comparison</Text>
              <View style={styles.comparisonStats}>
                <View style={styles.comparisonItem}>
                  <Text style={styles.comparisonLabel}>Previous Attempts</Text>
                  <Text style={styles.comparisonValue}>{quizHistory.length - 1}</Text>
                </View>
                <View style={styles.comparisonItem}>
                  <Text style={styles.comparisonLabel}>Best Score</Text>
                  <Text style={styles.comparisonValue}>{highestScore}/{questions.length}</Text>
                </View>
              </View>
            </View>
          )}

          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.retakeButton} onPress={startQuiz}>
              <Text style={styles.retakeButtonText}>Retake Assessment</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.returnButton} 
              onPress={() => setScreen('home')}
            >
              <Text style={styles.returnButtonText}>Return to Home</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  // Header Bar
  headerBar: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  headerContent: {
    padding: 20,
  },
  logoSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bookIcon: {
    width: 50,
    height: 50,
    backgroundColor: '#1e40af',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookIconText: {
    fontSize: 24,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 2,
  },
  // Main Content
  mainContent: {
    flex: 1,
  },
  welcomeSection: {
    padding: 20,
  },
  welcomeCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  infoItem: {
    flex: 1,
    alignItems: 'center',
  },
  infoDivider: {
    width: 1,
    backgroundColor: '#e2e8f0',
    marginHorizontal: 16,
  },
  infoLabel: {
    fontSize: 13,
    color: '#64748b',
    marginBottom: 8,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1e40af',
  },
  instructionsBox: {
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: '#1e40af',
  },
  instructionsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 12,
  },
  instructionText: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 22,
    marginBottom: 6,
  },
  beginButton: {
    backgroundColor: '#1e40af',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  beginButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  performanceCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  performanceTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 16,
  },
  performanceStats: {
    flexDirection: 'row',
    gap: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  statLabel: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 8,
    fontWeight: '500',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e40af',
  },
  // Quiz Screen
  quizHeader: {
    backgroundColor: '#ffffff',
    paddingTop: 16,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  quizHeaderTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  quizTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
  },
  exitQuizButton: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  exitQuizText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  progressSection: {
    gap: 8,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  progressPercent: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1e40af',
  },
  progressTrack: {
    height: 8,
    backgroundColor: '#e2e8f0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#1e40af',
    borderRadius: 4,
  },
  quizContent: {
    flex: 1,
  },
  quizContentContainer: {
    padding: 20,
  },
  questionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  questionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  questionNumberBadge: {
    backgroundColor: '#1e40af',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  questionNumberText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#ffffff',
  },
  questionTypeChip: {
    backgroundColor: '#f1f5f9',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  questionTypeChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
  },
  questionPrompt: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    lineHeight: 28,
    marginBottom: 24,
  },
  answersSection: {
    gap: 12,
  },
  answerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  answerOptionSelected: {
    backgroundColor: '#eff6ff',
    borderColor: '#1e40af',
  },
  answerLeft: {
    marginRight: 16,
  },
  optionCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#cbd5e1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionCircleSelected: {
    backgroundColor: '#1e40af',
    borderColor: '#1e40af',
  },
  optionLetter: {
    fontSize: 16,
    fontWeight: '700',
    color: '#64748b',
  },
  optionLetterSelected: {
    color: '#ffffff',
  },
  answerText: {
    flex: 1,
    fontSize: 16,
    color: '#475569',
    lineHeight: 24,
  },
  answerTextSelected: {
    color: '#1e293b',
    fontWeight: '500',
  },
  selectedIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#10b981',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  selectedCheck: {
    fontSize: 14,
    color: '#ffffff',
    fontWeight: '700',
  },
  quizFooter: {
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 4,
  },
  footerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  footerButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    minWidth: 100,
    alignItems: 'center',
  },
  backButton: {
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  nextButton: {
    backgroundColor: '#1e40af',
  },
  footerButtonDisabled: {
    opacity: 0.4,
  },
  footerButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  footerButtonTextDisabled: {
    color: '#94a3b8',
  },
  footerButtonTextWhite: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
  answerStatus: {
    flex: 1,
    alignItems: 'center',
  },
  answerStatusText: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '500',
  },
  // Results Screen
  resultsHeader: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  resultsHeaderTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
    textAlign: 'center',
  },
  resultsContent: {
    flex: 1,
  },
  resultsContentContainer: {
    padding: 20,
  },
  gradeCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 32,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
  },
  gradeSection: {
    alignItems: 'center',
  },
  gradeLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  gradeBadge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  gradeText: {
    fontSize: 56,
    fontWeight: '700',
    color: '#ffffff',
  },
  gradePercentage: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1e293b',
  },
  scoreBreakdown: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  breakdownTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 16,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  breakdownLabel: {
    fontSize: 15,
    color: '#64748b',
  },
  breakdownValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#475569',
  },
  breakdownDivider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 8,
  },
  breakdownLabelBold: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1e293b',
  },
  breakdownValueBold: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1e293b',
  },
  accuracyBar: {
    marginTop: 16,
  },
  accuracyTrack: {
    height: 10,
    backgroundColor: '#e2e8f0',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 8,
  },
  accuracyFill: {
    height: '100%',
    borderRadius: 5,
  },
  accuracyLabel: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '600',
    textAlign: 'center',
  },
  feedbackCard: {
    backgroundColor: '#f0f9ff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#bae6fd',
    borderLeftWidth: 4,
    borderLeftColor: '#1e40af',
  },
  feedbackTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 12,
  },
  feedbackText: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 22,
  },
  comparisonCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  comparisonTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 16,
  },
  comparisonStats: {
    flexDirection: 'row',
    gap: 12,
  },
  comparisonItem: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  comparisonLabel: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 8,
    fontWeight: '500',
    textAlign: 'center',
  },
  comparisonValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e40af',
  },
  actionButtons: {
    gap: 12,
    marginBottom: 20,
  },
  retakeButton: {
    backgroundColor: '#1e40af',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  retakeButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  returnButton: {
    backgroundColor: '#f1f5f9',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  returnButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#475569',
  },
});