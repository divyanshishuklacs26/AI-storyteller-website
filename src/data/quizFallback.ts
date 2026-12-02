import type {
  GeneratedStory,
  QuizDifficulty,
  StoryQuiz,
  StoryQuizQuestion,
} from '../types/story';

export function buildFallbackQuiz(
  story: GeneratedStory,
  difficulty: QuizDifficulty = 'medium'
): StoryQuiz {
  const questions: StoryQuizQuestion[] = [];
  const facts = story.extractedFacts ?? [];
  const takeaways = story.keyTakeaways ?? [];
  const sections = story.sections ?? [];

  if (facts.length > 0 && facts[0]) {
    const f = facts[0];
    const others = facts
      .slice(1, 4)
      .map((x) => x.sourceValue || x.fact.slice(0, 42));
    while (others.length < 3) {
      others.push(
        others.length === 0
          ? 'Unverified external estimate'
          : others.length === 1
            ? 'Not mentioned in the source'
            : 'Opposite trend from the source'
      );
    }
    questions.push({
      id: 'q-fact-1',
      question: `Which detail is directly grounded in "${story.title}"?`,
      type: 'multiple_choice',
      options: [f.sourceValue ? `${f.fact}: ${f.sourceValue}` : f.fact, ...others.slice(0, 3)],
      correctIndex: 0,
      explanation: `The story explicitly preserves "${f.fact}"${f.sourceValue ? ` (${f.sourceValue})` : ''} from your original input.`,
      sourceAnchor: 'Extracted Source Facts',
      conceptTag: 'Source Fact',
    });
  }

  if (takeaways.length > 0) {
    const target = takeaways[0];
    questions.push({
      id: 'q-takeaway-1',
      question: `What is one of the primary takeaways highlighted by this story?`,
      type: 'multiple_choice',
      options: [
        'Ignoring the supplied data leads to clearer conclusions',
        target,
        'The story intentionally replaces all real figures with random estimates',
        'No patterns or causes are explored in the narrative',
      ],
      correctIndex: 1,
      explanation: `The Key Takeaways summary highlights: "${target}".`,
      sourceAnchor: 'Key Takeaways',
      conceptTag: 'Key Takeaway',
    });
  }

  if (sections.length > 0) {
    const sec = sections[0];
    questions.push({
      id: 'q-tf-1',
      question: `True or False: The section "${sec.heading}" helps anchor the narrative in your source material.`,
      type: 'true_false',
      options: ['True', 'False'],
      correctIndex: 0,
      explanation: `Yes — "${sec.heading}" introduces core concepts (${sec.highlightedConcepts.slice(0, 2).join(', ') || 'key ideas'}) directly from the input.`,
      sourceAnchor: sec.heading,
      conceptTag: 'Story Structure',
    });
  }

  if (story.moralOrLesson) {
    questions.push({
      id: 'q-lesson-1',
      question: `Which core lesson or insight closes "${story.title}"?`,
      type: 'multiple_choice',
      options: [
        'Facts and stories should never connect to one another',
        'Details only matter if they are fictionalized',
        story.moralOrLesson,
        'Complexity always improves clarity without context',
      ],
      correctIndex: 2,
      explanation: `The narrative concludes with the lesson: "${story.moralOrLesson}".`,
      sourceAnchor: 'Moral & Core Lesson',
      conceptTag: 'Core Lesson',
    });
  }

  if (sections.length > 1) {
    const sec2 = sections[1];
    questions.push({
      id: 'q-sec-2',
      question: `Which concept appears as a highlighted idea in "${sec2.heading}"?`,
      type: 'multiple_choice',
      options: [
        'Quantum teleportation',
        sec2.highlightedConcepts[0] || sec2.heading,
        'Medieval heraldry',
        'Deep-sea trench mining',
      ],
      correctIndex: 1,
      explanation: `"${sec2.heading}" develops "${sec2.highlightedConcepts[0] || sec2.heading}" as part of the story arc.`,
      sourceAnchor: sec2.heading,
      conceptTag: 'Concept Focus',
    });
  }

  return {
    title: `${story.title} — Story Quiz`,
    subtitle:
      'Test your recall of the key facts, takeaways, and narrative concepts from this story.',
    difficulty,
    questions: questions.slice(0, 5),
  };
}
