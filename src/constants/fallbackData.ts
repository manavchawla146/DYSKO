import { DyslexiaType } from '../types';

export const FALLBACK_EXERCISES: Record<string, any[]> = {
  phonological: [
    {
      id: 'fb_p1',
      type: 'phonological',
      question: "Which word rhymes with 'SUN'?",
      options: ['RUN', 'DOG', 'CAT', 'FISH'],
      correctAnswer: 'RUN',
      explanation: "Great job! 'Sun' and 'Run' sound the same at the end!",
      difficulty: 1
    },
    {
      id: 'fb_p2',
      type: 'phonological',
      question: "What is the first sound in 'LION'?",
      options: ['L', 'M', 'S', 'B'],
      correctAnswer: 'L',
      explanation: "Roar! 'L' is for Lion!",
      difficulty: 1
    }
  ],
  visual: [
    {
      id: 'fb_v1',
      type: 'visual',
      question: "Find the letter 'b'!",
      options: ['d', 'b', 'p', 'q'],
      correctAnswer: 'b',
      explanation: "You found it! 'b' has a belly in the front!",
      difficulty: 1
    },
    {
      id: 'fb_v2',
      type: 'visual',
      question: "Which word is 'WAS'?",
      options: ['SAW', 'WAS', 'RAW', 'WAR'],
      correctAnswer: 'WAS',
      explanation: "Excellent! You didn't let 'SAW' trick you!",
      difficulty: 1
    }
  ],
  surface: [
    {
      id: 'fb_s1',
      type: 'surface',
      question: "Which word is 'THEY'?",
      options: ['THEY', 'THAY', 'THEE', 'THY'],
      correctAnswer: 'THEY',
      explanation: "Perfect! 'They' is a tricky sight word!",
      difficulty: 1
    }
  ],
  rapidNaming: [
    {
      id: 'fb_r1',
      type: 'rapidNaming',
      question: "What color is this? 🍎",
      options: ['BLUE', 'GREEN', 'RED', 'YELLOW'],
      correctAnswer: 'RED',
      explanation: "Fast as a cheetah! That's a red apple!",
      difficulty: 1
    }
  ],
  memory: [
    {
      id: 'fb_m1',
      type: 'memory',
      question: "Which animal did you see first? 🦁 🐘 🦒",
      options: ['🦁', '🐘', '🦒', '🐯'],
      correctAnswer: '🦁',
      explanation: "Amazing memory! The Lion was first!",
      difficulty: 1
    }
  ]
};

export const DEFAULT_REPORT_TEMPLATE = `
<h3>Dysko's Discovery Report</h3>
<p>Based on the jungle adventure, we've noticed some interesting learning patterns!</p>

<div class="highlight-box">
  <h4>Likely Area of Focus: {DYSLEXIA_TYPE}</h4>
  <p>Your child shows strengths in many areas, but might need a little extra help with {EXPLANATION}.</p>
</div>

<h3>Dysko's Recommended Activities</h3>
<ul>
  <li><strong>Multi-sensory Play:</strong> Use sand or clay to trace letters. This helps the brain remember shapes!</li>
  <li><strong>Shared Reading:</strong> Read aloud together for 15 minutes daily. Point to words as you say them.</li>
  <li><strong>Rhyme Time:</strong> Play simple rhyming games while walking or driving.</li>
</ul>

<h3>Support Tips</h3>
<p>Keep the jungle adventure fun! Praise the effort, not just the result. Your encouragement is the best fuel for their learning engine!</p>

<h3>Helpful Resources</h3>
<ul>
  <li><a href="https://www.nessy.com" target="_blank">Nessy Learning</a></li>
  <li><a href="https://www.madebydyslexia.org" target="_blank">Made By Dyslexia</a></li>
</ul>
`;
