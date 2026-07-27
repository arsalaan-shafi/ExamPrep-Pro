import React from 'react';
import { SectionType } from '@shared/index';
import { VideoModule } from '../modules/VideoModule';
import { SJTModule } from '../modules/SJTModule';
import { NumericalModule } from '../modules/NumericalModule';
import { SpokenModule } from '../modules/SpokenModule';

export interface ModulePlugin {
  type: SectionType;
  component: React.ComponentType<any>;
  name: string;
  version: string;
  hasPrepPhase?: boolean;
  hasRecordingPhase?: boolean;
  isSequentialOnly?: boolean;
}

class ModuleRegistry {
  private plugins = new Map<SectionType, ModulePlugin>();

  public registerPlugin(plugin: ModulePlugin): void {
    this.plugins.set(plugin.type, plugin);
  }

  public getPlugin(type: SectionType): ModulePlugin | undefined {
    return this.plugins.get(type);
  }

  public getComponent(type: SectionType): React.ComponentType<any> | undefined {
    return this.plugins.get(type)?.component;
  }

  public hasPlugin(type: SectionType): boolean {
    return this.plugins.has(type);
  }

  public getRegisteredTypes(): SectionType[] {
    return Array.from(this.plugins.keys());
  }
}

export const moduleRegistry = new ModuleRegistry();

// Default built-in plugin registrations
moduleRegistry.registerPlugin({
  type: 'VIDEO',
  component: VideoModule,
  name: 'Video Interview Module',
  version: '1.0.0',
  hasPrepPhase: true,
  hasRecordingPhase: true,
  isSequentialOnly: true,
});

moduleRegistry.registerPlugin({
  type: 'SJT',
  component: SJTModule,
  name: 'Situational Judgment Test Module',
  version: '1.0.0',
  isSequentialOnly: false,
});

moduleRegistry.registerPlugin({
  type: 'NUMERICAL',
  component: NumericalModule,
  name: 'Numerical Reasoning Module',
  version: '1.0.0',
  isSequentialOnly: false,
});

moduleRegistry.registerPlugin({
  type: 'SPOKEN',
  component: SpokenModule,
  name: 'Spoken English Module',
  version: '1.0.0',
  hasPrepPhase: true,
  hasRecordingPhase: true,
  isSequentialOnly: true,
});
