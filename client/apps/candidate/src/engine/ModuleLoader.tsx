import React from 'react';
import { ModuleProps } from '@shared/types/engine.types';
import { moduleRegistry } from './moduleRegistry';

export const ModuleLoader: React.FC<ModuleProps> = (props) => {
  const Component = moduleRegistry.getComponent(props.sectionType);
  if (!Component) return <div>Module plugin not registered for type: {props.sectionType}</div>;
  return <Component {...props} />;
};
