/**
 * Tests for the embeddings utility with MiniMax provider support.
 */

import { ModelType, KeyConfiguration } from '@/types';

const mockOpenAIEmbeddings = jest.fn().mockImplementation((config: any) => ({
  ...config,
  _type: 'openai-embeddings',
}));

jest.mock('langchain/embeddings/openai', () => ({
  OpenAIEmbeddings: mockOpenAIEmbeddings,
}));

import { getEmbeddings } from '@/utils/embeddings';

beforeEach(() => {
  mockOpenAIEmbeddings.mockClear();
});

describe('getEmbeddings', () => {
  it('should create OpenAI embeddings for OPENAI type', async () => {
    const config: KeyConfiguration = {
      apiType: ModelType.OPENAI,
      apiKey: 'sk-test',
    };
    await getEmbeddings(config);
    expect(mockOpenAIEmbeddings).toHaveBeenCalledWith(
      expect.objectContaining({
        openAIApiKey: 'sk-test',
      }),
    );
    const callArgs = mockOpenAIEmbeddings.mock.calls[0][0];
    expect(callArgs.configuration).toBeUndefined();
    expect(callArgs.modelName).toBeUndefined();
  });

  it('should create MiniMax embeddings with embo-01 model and correct basePath', async () => {
    const config: KeyConfiguration = {
      apiType: ModelType.MINIMAX,
      minimaxApiKey: 'minimax-test-key',
    };
    await getEmbeddings(config);
    expect(mockOpenAIEmbeddings).toHaveBeenCalledWith(
      expect.objectContaining({
        openAIApiKey: 'minimax-test-key',
        modelName: 'embo-01',
        configuration: {
          basePath: 'https://api.minimax.io/v1',
        },
      }),
    );
  });

  it('should create Azure OpenAI embeddings for AZURE_OPENAI type', async () => {
    const config: KeyConfiguration = {
      apiType: ModelType.AZURE_OPENAI,
      azureApiKey: 'azure-key',
      azureInstanceName: 'instance',
      azureEmbeddingDeploymentName: 'embedding-deployment',
      azureApiVersion: '2023-05-15',
    };
    await getEmbeddings(config);
    expect(mockOpenAIEmbeddings).toHaveBeenCalledWith(
      expect.objectContaining({
        azureOpenAIApiKey: 'azure-key',
        azureOpenAIApiInstanceName: 'instance',
        azureOpenAIApiDeploymentName: 'embedding-deployment',
        azureOpenAIApiVersion: '2023-05-15',
      }),
    );
  });

  it('should use MiniMax API key, not OpenAI API key, for MiniMax embeddings', async () => {
    const config: KeyConfiguration = {
      apiType: ModelType.MINIMAX,
      apiKey: 'sk-openai-key',
      minimaxApiKey: 'minimax-key',
    };
    await getEmbeddings(config);
    const callArgs = mockOpenAIEmbeddings.mock.calls[0][0];
    expect(callArgs.openAIApiKey).toBe('minimax-key');
  });
});
