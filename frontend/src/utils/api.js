import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_BASE });

export const uploadMaterial = (formData) => api.post('/upload-material', formData);
export const generateSummary = (materialId, userId) => api.post('/generate-summary', { material_id: materialId, user_id: userId });
export const generateFlashcards = (materialId, userId, count = 10) => api.post('/generate-flashcards', { material_id: materialId, user_id: userId, count });
export const generateQuiz = (materialId, userId, numQuestions = 10, quizType = 'mcq') => api.post('/generate-quiz', { material_id: materialId, user_id: userId, num_questions: numQuestions, quiz_type: quizType });
export const submitQuiz = (quizId, userId, answers, questions) => api.post('/submit-quiz', { quiz_id: quizId, user_id: userId, answers, questions });
export const getSchedule = (materialId, userId, weakTopics = [], examDate = '') => api.post('/get-schedule', { material_id: materialId, user_id: userId, weak_topics: weakTopics, exam_date: examDate });
export const getProgress = (userId) => api.get(`/get-progress?user_id=${userId}`);
export const getFlashcards = (userId) => api.get(`/get-flashcards?user_id=${userId}`);
