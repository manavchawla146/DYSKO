import { DyslexiaType } from '../types';

export interface AssessmentQuestion {
  id: string;
  type: DyslexiaType;
  subtype: string;
  instructions: string;
  content: any;
  difficulty: number;
}

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  // --- PHONOLOGICAL DYSLEXIA ---
  {
    id: 'p1',
    type: 'phonological',
    subtype: 'rhyming',
    instructions: "Which word rhymes with 'CAT'?",
    content: { sound: 'CAT', options: ['BAT', 'DOG', 'SUN', 'PIG'], correct: 'BAT' },
    difficulty: 1
  },
  {
    id: 'p2',
    type: 'phonological',
    subtype: 'rhyming',
    instructions: "Which word rhymes with 'FISH'?",
    content: { sound: 'FISH', options: ['DISH', 'BIRD', 'CAT', 'TREE'], correct: 'DISH' },
    difficulty: 1
  },
  {
    id: 'p3',
    type: 'phonological',
    subtype: 'blending',
    instructions: "Listen: C-A-T. What word does that make?",
    content: { sound: 'C-A-T', options: ['CAT', 'BAT', 'RAT', 'MAT'], correct: 'CAT' },
    difficulty: 1
  },
  {
    id: 'p4',
    type: 'phonological',
    subtype: 'deletion',
    instructions: "Say 'SMILE' without the 'S'. What word is left?",
    content: { sound: 'SMILE', options: ['MILE', 'SMILE', 'SLIM', 'MICE'], correct: 'MILE' },
    difficulty: 2
  },

  // --- VISUAL / SURFACE DYSLEXIA ---
  {
    id: 'v1',
    type: 'visual',
    subtype: 'reversal_letter',
    instructions: "Can you find all the 'b' letters? Watch out for 'd'!",
    content: { target: 'b', grid: ['d', 'p', 'b', 'q', 'b', 'd', 'p', 'q'], correct: 'b' },
    difficulty: 1
  },
  {
    id: 'v2',
    type: 'visual',
    subtype: 'reversal_word',
    instructions: "Find the word 'WAS'. Don't let 'SAW' trick you!",
    content: { target: 'WAS', options: ['SAW', 'WAS', 'SAW', 'SAW'], correct: 'WAS' },
    difficulty: 1
  },
  {
    id: 'v3',
    type: 'visual',
    subtype: 'reversal_letter',
    instructions: "Find the letter 'p'. Watch out for 'q'!",
    content: { target: 'p', grid: ['q', 'p', 'q', 'p', 'q', 'q', 'p', 'q'], correct: 'p' },
    difficulty: 1
  },
  {
    id: 's1',
    type: 'surface',
    subtype: 'sight_words',
    instructions: "Which word is 'SAID'?",
    content: { word: 'SAID', options: ['SAID', 'SED', 'SAYED', 'SAD'], correct: 'SAID' },
    difficulty: 1
  },
  {
    id: 's2',
    type: 'surface',
    subtype: 'sight_words',
    instructions: "Which word is 'THEY'?",
    content: { word: 'THEY', options: ['THEY', 'THAY', 'THEE', 'THY'], correct: 'THEY' },
    difficulty: 1
  },

  // --- RAPID NAMING ---
  {
    id: 'r1',
    type: 'rapidNaming',
    subtype: 'colors',
    instructions: "What color is this apple? Answer as fast as you can!",
    content: { target: '🍎', options: ['BLUE', 'GREEN', 'RED', 'YELLOW'], correct: 'RED' },
    difficulty: 1
  },
  {
    id: 'r2',
    type: 'rapidNaming',
    subtype: 'objects',
    instructions: "What is this animal?",
    content: { target: '🦁', options: ['LION', 'TIGER', 'BEAR', 'CAT'], correct: 'LION' },
    difficulty: 1
  },

  // --- MEMORY / SEQUENCING ---
  {
    id: 'm1',
    type: 'memory',
    subtype: 'visual_sequence',
    instructions: "Watch closely... which animal was in the jungle?",
    content: { sequence: ['🦁', '🐘', '🦒'], options: ['🦁', '🐯', '🦓', '🦏'], correct: '🦁' },
    difficulty: 1
  },
  {
    id: 'm2',
    type: 'memory',
    subtype: 'visual_sequence',
    instructions: "Remember the order: 🍎, 🍌, 🍇. Which one came first?",
    content: { sequence: ['🍎', '🍌', '🍇'], options: ['🍎', '🍌', '🍇', '🍊'], correct: '🍎' },
    difficulty: 1
  }
];
