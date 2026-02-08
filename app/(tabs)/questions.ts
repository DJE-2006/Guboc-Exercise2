export interface Question {
  id: string;
  question: string;
  type: 'checkbox' | 'truefalse' | 'radio';
  choices: Record<string, string>;
  answer: string | string[];
}

export const questions: Question[] = [
  {
    id: '1',
    question: 'What does CPU stand for?',
    type: 'radio',
    choices: {
      a: 'Central Process Unit',
      b: 'Central Processing Unit',
      c: 'Computer Personal Unit',
      d: 'Central Program Utility',
    },
    answer: 'b',
  },
  {
    id: '2',
    question: 'Which of the following is a programming language?',
    type: 'radio',
    choices: {
      a: 'HTML',
      b: 'CSS',
      c: 'Python',
      d: 'HTTP',
    },
    answer: 'c',
  },
  {
    id: '3',
    question: 'What symbol is used for comments in Python?',
    type: 'radio',
    choices: {
      a: '//',
      b: '<!-- -->',
      c: '#',
      d: '/* */',
    },
    answer: 'c',
  },
  {
    id: '4',
    question: 'Boolean data type stores true or false values.',
    type: 'truefalse',
    choices: {
      a: 'True',
      b: 'False',
    },
    answer: 'a',
  },
  {
    id: '5',
    question: 'What is the result of 2 + 3 * 2?',
    type: 'radio',
    choices: {
      a: '10',
      b: '7',
      c: '12',
      d: '8',
    },
    answer: 'b',
  },
  {
    id: '6',
    question: 'Which keyword defines a function in Python?',
    type: 'radio',
    choices: {
      a: 'func',
      b: 'function',
      c: 'define',
      d: 'def',
    },
    answer: 'd',
  },
  {
    id: '7',
    question: 'What does OOP stand for?',
    type: 'radio',
    choices: {
      a: 'Object Oriented Programming',
      b: 'Open Object Protocol',
      c: 'Operational Object Process',
      d: 'Ordered Output Program',
    },
    answer: 'a',
  },
  {
    id: '8',
    question: 'Which loop is guaranteed to execute at least once?',
    type: 'radio',
    choices: {
      a: 'for',
      b: 'while',
      c: 'do-while',
      d: 'foreach',
    },
    answer: 'c',
  },
  {
    id: '9',
    question: 'Which symbol is used for equality comparison in most languages?',
    type: 'radio',
    choices: {
      a: '=',
      b: '==',
      c: '===',
      d: '!=',
    },
    answer: 'b',
  },
  {
    id: '10',
    question: 'What does IDE stand for?',
    type: 'radio',
    choices: {
      a: 'Integrated Development Environment',
      b: 'Internal Design Engine',
      c: 'Integrated Debug Editor',
      d: 'Independent Development Environment',
    },
    answer: 'a',
  },
  {
    id: '11',
    question: 'Which data structures use FIFO and LIFO?',
    type: 'checkbox',
    choices: {
      a: 'Stack',
      b: 'Queue',
      c: 'Array',
      d: 'Tree',
    },
    answer: ['b', 'a'],
  },
  {
    id: '12',
    question: 'Which keyword is used to create a class in Python?',
    type: 'radio',
    choices: {
      a: 'object',
      b: 'class',
      c: 'struct',
      d: 'define',
    },
    answer: 'b',
  },
  {
    id: '13',
    question: 'Which operator is used for logical AND?',
    type: 'radio',
    choices: {
      a: '&',
      b: '&&',
      c: '|',
      d: '!',
    },
    answer: 'b',
  },
];
