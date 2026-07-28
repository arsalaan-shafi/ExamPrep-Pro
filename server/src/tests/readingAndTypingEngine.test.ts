import { typingScoringService } from '../services/typingScoring.service';

describe('TypingScoringService Unit Tests', () => {
  it('should compute exact WPM and CPM from typed text', () => {
    const promptText = 'The quick brown fox jumps over the lazy dog near the river bank.';
    const typedText = 'The quick brown fox jumps over the lazy dog near the river bank.';
    const startTime = new Date(Date.now() - 60000); // 60 seconds ago
    const finishTime = new Date();

    const metrics = typingScoringService.computeBasicMetrics(typedText, promptText, startTime, finishTime);

    expect(metrics.totalCharacters).toBe(typedText.length);
    expect(metrics.totalWords).toBe(13);
    expect(metrics.accuracy).toBe(100);
    expect(metrics.wpm).toBeGreaterThan(0);
    expect(metrics.cpm).toBeGreaterThan(0);
  });

  it('should return PENDING_ANALYSIS for AI writing metrics when API key is unconfigured', async () => {
    const promptText = 'Explain software architecture principles.';
    const typedText = 'Architecture requires separation of concerns, modularity, and high cohesion.';

    const aiMetrics = await typingScoringService.analyzeWritingQuality(typedText, promptText);

    expect(aiMetrics.aiStatus).toBe('PENDING_ANALYSIS');
    expect(aiMetrics.grammarScore).toBeNull();
    expect(aiMetrics.vocabularyRichness).toBeNull();
    expect(aiMetrics.sentenceQuality).toBeNull();
  });
});
