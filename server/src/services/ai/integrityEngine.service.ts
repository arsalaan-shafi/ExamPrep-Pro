import { prisma } from '../../lib/prisma';
import { DatabaseError } from '../../utils/errors';

export interface IntegrityObservation {
  id: string;
  eventType: string;
  severity: string;
  timestamp: string;
  details: string | null;
}

export interface IntegritySummaryResult {
  attemptId: string;
  integrityScore: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  observationCount: number;
  timeline: IntegrityObservation[];
}

/**
 * Determines severity from event type.
 */
function classifySeverity(eventType: string): string {
  if (['MULTIPLE_FACES', 'PHONE_DETECTED', 'CAMERA_LOSS'].includes(eventType)) return 'HIGH';
  if (['FACE_LEFT_FRAME', 'WINDOW_BLUR', 'TAB_SWITCH', 'SCREEN_SHARE_DETECTED'].includes(eventType)) return 'MEDIUM';
  return 'LOW';
}

export class IntegrityEngineService {
  /**
   * Logs a single timestamped proctoring observation event.
   * NEVER declares cheating — records objective observation data only.
   */
  public async logObservationEvent(
    attemptId: string,
    eventType: string,
    details?: string,
    metadata?: any
  ) {
    try {
      const severity = classifySeverity(eventType);

      const event = await prisma.integrityEvent.create({
        data: {
          attemptId,
          eventType,
          severity,
          details: details || `Observation: ${eventType.replace(/_/g, ' ')}`,
          metadata: metadata || null,
        },
      });

      return event;
    } catch (err: unknown) {
      throw new DatabaseError('Failed to log proctoring integrity observation event', err);
    }
  }

  /**
   * Logs multiple proctoring observation events in a single DB transaction.
   * Supports 10-second client-side event batching (up to 50 events per call).
   */
  public async logBatchObservationEvents(
    attemptId: string,
    events: Array<{ eventType: string; details?: string; metadata?: any }>
  ) {
    try {
      return await prisma.$transaction(
        events.map((e) =>
          prisma.integrityEvent.create({
            data: {
              attemptId,
              eventType: e.eventType,
              severity: classifySeverity(e.eventType),
              details: e.details || `Observation: ${e.eventType.replace(/_/g, ' ')}`,
              metadata: e.metadata || null,
            },
          })
        )
      );
    } catch (err: unknown) {
      throw new DatabaseError('Failed to log batch proctoring observation events', err);
    }
  }

  /**
   * Computes Integrity Score (0-100) and Risk Level (LOW, MEDIUM, HIGH).
   *
   * Paginated: only fetches the most recent 100 events for scoring
   * (prevents N+1 on high-volume proctoring sessions).
   * Returns the last 20 events for timeline display.
   */
  public async evaluateIntegritySummary(attemptId: string): Promise<IntegritySummaryResult> {
    try {
      // Count total events without fetching all rows
      const totalCount = await prisma.integrityEvent.count({
        where: { attemptId },
      });

      // Fetch only the most recent 100 events for scoring computation
      const events = await prisma.integrityEvent.findMany({
        where: { attemptId },
        orderBy: { timestamp: 'desc' },
        take: 100,
        select: {
          id: true,
          eventType: true,
          severity: true,
          timestamp: true,
          details: true,
        },
      });

      let deductions = 0;
      events.forEach((e) => {
        if (e.severity === 'HIGH') deductions += 15;
        else if (e.severity === 'MEDIUM') deductions += 10;
        else deductions += 5;
      });

      const integrityScore = Math.max(0, 100 - deductions);

      let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
      if (integrityScore < 70) riskLevel = 'HIGH';
      else if (integrityScore < 88) riskLevel = 'MEDIUM';

      // Only return last 20 events for timeline display
      const timeline: IntegrityObservation[] = events.slice(0, 20).map((e) => ({
        id: e.id,
        eventType: e.eventType,
        severity: e.severity,
        timestamp: new Date(e.timestamp).toLocaleTimeString(),
        details: e.details,
      }));

      return {
        attemptId,
        integrityScore,
        riskLevel,
        observationCount: totalCount,
        timeline,
      };
    } catch (err: unknown) {
      throw new DatabaseError('Failed to evaluate integrity summary', err);
    }
  }
}

export const integrityEngineService = new IntegrityEngineService();
