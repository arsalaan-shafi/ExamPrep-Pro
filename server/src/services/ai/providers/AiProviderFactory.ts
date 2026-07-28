import {
  ISpeechAnalysisProvider,
  IVideoAnalysisProvider,
  IReadingAnalysisProvider,
  IWritingAnalysisProvider,
  IIntegrityAnalysisProvider,
} from './aiProvider.interface';
import { DefaultAiProvider } from './DefaultAiProvider';

export class AiProviderFactory {
  private static defaultProvider = new DefaultAiProvider();

  public static getSpeechProvider(): ISpeechAnalysisProvider {
    // Allows switching provider implementation via config without modifying business logic
    return this.defaultProvider;
  }

  public static getVideoProvider(): IVideoAnalysisProvider {
    return this.defaultProvider;
  }

  public static getReadingProvider(): IReadingAnalysisProvider {
    return this.defaultProvider;
  }

  public static getWritingProvider(): IWritingAnalysisProvider {
    return this.defaultProvider;
  }

  public static getIntegrityProvider(): IIntegrityAnalysisProvider {
    return this.defaultProvider;
  }
}
