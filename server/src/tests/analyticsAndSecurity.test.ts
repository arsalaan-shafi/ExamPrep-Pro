import { analyticsService } from '../services/analytics.service';

describe('Analytics & Security Hardening Tests', () => {
  it('should generate candidate analytics payload cleanly', async () => {
    const analytics = await analyticsService.getCandidateAnalytics('non-existent-user');
    expect(analytics.totalAttempts).toBe(0);
    expect(analytics.completedAttempts).toBe(0);
    expect(analytics.topStrengths).toBeDefined();
  });

  it('should generate admin platform analytics payload cleanly', async () => {
    const adminAnalytics = await analyticsService.getAdminAnalytics();
    expect(adminAnalytics.totalAttempts).toBeDefined();
    expect(adminAnalytics.hiringReadinessDistribution).toBeDefined();
    expect(adminAnalytics.integrityRiskDistribution).toBeDefined();
  });
});
