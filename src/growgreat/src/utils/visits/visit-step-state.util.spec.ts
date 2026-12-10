import { mergeVisitSectionQuestions } from './visit-step-state.util';

describe('mergeVisitSectionQuestions', () => {
  it('adds a new section when none exist yet', () => {
    const result = mergeVisitSectionQuestions(undefined, [
      {
        visitSection: 'Clinic visits',
        questions: [
          {
            question: 'Has {client} gone to the clinic?',
            answer: true,
          },
        ],
      },
    ]);

    expect(result).toEqual([
      {
        visitSection: 'Clinic visits',
        questions: [
          {
            question: 'Has {client} gone to the clinic?',
            answer: true,
          },
        ],
      },
    ]);
  });

  it('updates an existing question answer instead of duplicating it', () => {
    const result = mergeVisitSectionQuestions(
      [
        {
          visitSection: 'Clinic visits',
          questions: [
            {
              question: 'Has {client} gone to the clinic?',
              answer: true,
            },
          ],
        },
      ],
      [
        {
          visitSection: 'Clinic visits',
          questions: [
            {
              question: 'Has {client} gone to the clinic?',
              answer: false,
            },
          ],
        },
      ]
    );

    expect(result).toEqual([
      {
        visitSection: 'Clinic visits',
        questions: [
          {
            question: 'Has {client} gone to the clinic?',
            answer: false,
          },
        ],
      },
    ]);
  });

  it('keeps other questions in the same section when one is updated', () => {
    const result = mergeVisitSectionQuestions(
      [
        {
          visitSection: 'ID document',
          questions: [
            {
              question: 'Does {client} have an ID document?',
              answer: false,
            },
            {
              question:
                'Is {client} a South African citizen or permanent resident?',
              answer: true,
            },
          ],
        },
      ],
      [
        {
          visitSection: 'ID document',
          questions: [
            {
              question: 'Does {client} have an ID document?',
              answer: true,
            },
          ],
        },
      ]
    );

    expect(result).toEqual([
      {
        visitSection: 'ID document',
        questions: [
          {
            question: 'Does {client} have an ID document?',
            answer: true,
          },
          {
            question:
              'Is {client} a South African citizen or permanent resident?',
            answer: true,
          },
        ],
      },
    ]);
  });
});
