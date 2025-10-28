import { describe, it, expect, beforeEach } from 'vitest';
import { useProjectStore } from './useProjectStore';
import { act } from '@testing-library/react';

const initialProject = {
  id: '1',
  title: 'Test Project',
  script: 'A test script',
  scenes: [
    { id: 'scene1', order: 0, text: 'Scene 1', illustrations: [] },
    { id: 'scene2', order: 1, text: 'Scene 2', illustrations: [] },
    { id: 'scene3', order: 2, text: 'Scene 3', illustrations: [] },
  ],
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

describe('useProjectStore', () => {
  beforeEach(() => {
    act(() => {
      useProjectStore.setState({
        project: initialProject,
        activeSceneId: null,
        isGenerating: false,
        isEditorOpen: false,
        autoSaveStatus: 'idle',
      });
    });
    localStorage.clear();
  });

  it('should load a project and set the active scene to the first scene', () => {
    localStorage.setItem('storyvid-project', JSON.stringify(initialProject));
    const { loadProject } = useProjectStore.getState().actions;

    act(() => {
      loadProject();
    });

    const { project, activeSceneId } = useProjectStore.getState();
    expect(project.id).toBe('1');
    expect(activeSceneId).toBe('scene1');
  });

  it('should not set an active scene if the project has no scenes', () => {
    const projectWithNoScenes = { ...initialProject, scenes: [] };
    localStorage.setItem('storyvid-project', JSON.stringify(projectWithNoScenes));
    const { loadProject } = useProjectStore.getState().actions;

    act(() => {
      loadProject();
    });

    const { activeSceneId } = useProjectStore.getState();
    expect(activeSceneId).toBeNull();
  });
});
