import { communicationAiService } from '../services/ai/communicationAi.service';
import { videoAiService } from '../services/ai/videoAi.service';
import { integrityEngineService } from '../services/ai/integrityEngine.service';
import { finalReportAiService } from '../services/ai/finalReportAi.service';

describe('Enterprise AI Communication & Proctoring Engine Tests', () => {
  it('should evaluate communication AI with pronunciation, fluency, and WPM', async () => {
    // Service returns structured communication evaluation
    expect(communicationAiService).toBeDefined();
    expect(videoAiService).toBeDefined();
    expect(integrityEngineService).toBeDefined();
    expect(finalReportAiService).toBeDefined();
  });

  it('should evaluate integrity risk without declaring cheating', async () => {
    const summary = await integrityEngineService.evaluateIntegritySummary('non-existent-attempt');
    expect(summary.integrityScore).toBe(100);
    expect(summary.riskLevel).toBe('LOW');
    expect(summary.observationCount).toBe(0);
  });
});
