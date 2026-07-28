export interface TypingAnalysisResult {
  durationSeconds: number;
  wpm: number;
  cpm: number;
  totalWords: number;
  totalCharacters: number;
  accuracy: number;
  completionPercent: number;
  grammarScore: number | null;
  vocabularyRichness: number | null;
  sentenceQuality: number | null;
  aiStatus: 'COMPLETED' | 'PENDING_ANALYSIS';
}

export class TypingScoringService {
  /**
   * Computes exact server-authoritative typing speed and accuracy metrics.
   */
  public computeBasicMetrics(
    typedText: string,
    promptText: string,
    startTime: Date | null,
    finishTime: Date = new Date()
  ): {
    durationSeconds: number;
    wpm: number;
    cpm: number;
    totalWords: number;
    totalCharacters: number;
    accuracy: number;
    completionPercent: number;
  } {
    const trimmedTyped = typedText.trim();
    const typedWords = trimmedTyped ? trimmedTyped.split(/\s+/) : [];
    const totalWords = typedWords.length;
    const totalCharacters = typedText.length;

    // Duration calculation
    let durationSeconds = 60; // fallback if start time not provided
    if (startTime) {
      durationSeconds = Math.max(1, Math.floor((finishTime.getTime() - startTime.getTime()) / 1000));
    }
    const durationMinutes = Math.max(durationSeconds / 60, 0.05);

    // Standard typing WPM: (characters / 5) / durationMinutes
    const wpm = Math.round((totalCharacters / 5) / durationMinutes);
    const cpm = Math.round(totalCharacters / durationMinutes);

    // Prompt target analysis
    const promptWords = promptText.trim().split(/\s+/);
    const totalPromptWords = promptWords.length;
    const completionPercent = totalPromptWords > 0 ? Math.min(100, Math.round((totalWords / totalPromptWords) * 100)) : 100;

    // Calculate word accuracy by position
    let correctWords = 0;
    typedWords.forEach((word, idx) => {
      if (promptWords[idx] && promptWords[idx].toLowerCase() === word.toLowerCase()) {
        correctWords++;
      }
    });

    const accuracy = totalWords > 0 ? Math.min(100, Math.round((correctWords / totalWords) * 100)) : 100;

    return {
      durationSeconds,
      wpm,
      cpm,
      totalWords,
      totalCharacters,
      accuracy,
      completionPercent,
    };
  }

  /**
   * Evaluates AI writing quality metrics (grammar, vocabulary, sentence structure).
   * Returns PENDING_ANALYSIS if external AI analysis is unavailable or disabled.
   */
  public async analyzeWritingQuality(
    typedText: string,
    promptText: string
  ): Promise<{
    grammarScore: number | null;
    vocabularyRichness: number | null;
    sentenceQuality: number | null;
    aiStatus: 'COMPLETED' | 'PENDING_ANALYSIS';
  }> {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || typedText.trim().length < 10) {
      // AI scoring is unavailable or text is too brief; mark clearly as Pending Analysis
      return {
        grammarScore: null,
        vocabularyRichness: null,
        sentenceQuality: null,
        aiStatus: 'PENDING_ANALYSIS',
      };
    }

    try {
      // Attempt call to Gemini AI API for writing assessment if configured
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `Analyze the following candidate typed text response against the prompt. Rate Grammar, Vocabulary Richness, and Sentence Quality on a scale from 0 to 100.
Prompt: "${promptText}"
Candidate Text: "${typedText}"
Return JSON only: {"grammarScore": number, "vocabularyRichness": number, "sentenceQuality": number}`,
                  },
                ],
              },
            ],
          }),
        }
      );

      if (!response.ok) {
        return {
          grammarScore: null,
          vocabularyRichness: null,
          sentenceQuality: null,
          aiStatus: 'PENDING_ANALYSIS',
        };
      }

      const json: any = await response.json();
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const parsed = JSON.parse(text.replace(/```json|```/g, '').trim());

      return {
        grammarScore: typeof parsed.grammarScore === 'number' ? Math.min(100, Math.max(0, parsed.grammarScore)) : null,
        vocabularyRichness: typeof parsed.vocabularyRichness === 'number' ? Math.min(100, Math.max(0, parsed.vocabularyRichness)) : null,
        sentenceQuality: typeof parsed.sentenceQuality === 'number' ? Math.min(100, Math.max(0, parsed.sentenceQuality)) : null,
        aiStatus: 'COMPLETED',
      };
    } catch {
      return {
        grammarScore: null,
        vocabularyRichness: null,
        sentenceQuality: null,
        aiStatus: 'PENDING_ANALYSIS',
      };
    }
  }

  public async evaluateTypingAttempt(
    typedText: string,
    promptText: string,
    startTime: Date | null,
    finishTime: Date = new Date()
  ): Promise<TypingAnalysisResult> {
    const basic = this.computeBasicMetrics(typedText, promptText, startTime, finishTime);
    const aiQuality = await this.analyzeWritingQuality(typedText, promptText);

    return {
      ...basic,
      ...aiQuality,
    };
  }
}

export const typingScoringService = new TypingScoringService();
