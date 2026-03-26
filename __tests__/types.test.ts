import { ModelType, KeyConfiguration } from '@/types';

describe('ModelType enum', () => {
  it('should include OPENAI type', () => {
    expect(ModelType.OPENAI).toBe('OPENAI');
  });

  it('should include AZURE_OPENAI type', () => {
    expect(ModelType.AZURE_OPENAI).toBe('AZURE_OPENAI');
  });

  it('should include MINIMAX type', () => {
    expect(ModelType.MINIMAX).toBe('MINIMAX');
  });

  it('should have exactly 3 provider types', () => {
    const values = Object.values(ModelType);
    expect(values).toHaveLength(3);
    expect(values).toContain('OPENAI');
    expect(values).toContain('AZURE_OPENAI');
    expect(values).toContain('MINIMAX');
  });
});

describe('KeyConfiguration interface', () => {
  it('should accept MiniMax configuration', () => {
    const config: KeyConfiguration = {
      apiType: ModelType.MINIMAX,
      minimaxApiKey: 'test-minimax-key',
      apiModel: 'MiniMax-M2.7',
    };
    expect(config.apiType).toBe(ModelType.MINIMAX);
    expect(config.minimaxApiKey).toBe('test-minimax-key');
    expect(config.apiModel).toBe('MiniMax-M2.7');
  });

  it('should allow minimaxApiKey to be optional', () => {
    const config: KeyConfiguration = {
      apiType: ModelType.OPENAI,
      apiKey: 'sk-test',
    };
    expect(config.minimaxApiKey).toBeUndefined();
  });

  it('should accept all provider configurations simultaneously', () => {
    const config: KeyConfiguration = {
      apiType: ModelType.OPENAI,
      apiKey: 'sk-test',
      apiModel: 'gpt-3.5-turbo',
      azureApiKey: 'azure-key',
      azureInstanceName: 'instance',
      azureApiVersion: '2023-05-15',
      azureDeploymentName: 'deployment',
      azureEmbeddingDeploymentName: 'embedding',
      minimaxApiKey: 'minimax-key',
    };
    expect(config.minimaxApiKey).toBe('minimax-key');
    expect(config.apiKey).toBe('sk-test');
    expect(config.azureApiKey).toBe('azure-key');
  });
});
