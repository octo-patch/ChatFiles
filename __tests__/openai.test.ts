/**
 * Tests for the OpenAI/MiniMax model instantiation utilities.
 *
 * We mock LangChain's OpenAIChat to verify that the correct parameters
 * are passed for each provider type, especially MiniMax's basePath.
 */

import { ModelType, KeyConfiguration } from '@/types';

// Mock langchain OpenAIChat
const mockOpenAIChat = jest.fn().mockImplementation((config: any) => ({
  ...config,
  _type: 'openai-chat',
}));

jest.mock('langchain/llms/openai', () => ({
  OpenAIChat: mockOpenAIChat,
}));

jest.mock('langchain/callbacks', () => ({
  CallbackManager: {
    fromHandlers: jest.fn().mockReturnValue({}),
  },
}));

import { getModel, getChatModel } from '@/utils/openai';

const mockRes: any = {
  write: jest.fn(),
  end: jest.fn(),
};

beforeEach(() => {
  mockOpenAIChat.mockClear();
});

describe('getModel', () => {
  it('should create OpenAI model for OPENAI type', async () => {
    const config: KeyConfiguration = {
      apiType: ModelType.OPENAI,
      apiKey: 'sk-test',
      apiModel: 'gpt-3.5-turbo',
    };
    await getModel(config, mockRes);
    expect(mockOpenAIChat).toHaveBeenCalledWith(
      expect.objectContaining({
        openAIApiKey: 'sk-test',
        modelName: 'gpt-3.5-turbo',
        temperature: 0.9,
        streaming: true,
      }),
    );
    // Should NOT have basePath configuration for OpenAI
    const callArgs = mockOpenAIChat.mock.calls[0][0];
    expect(callArgs.configuration).toBeUndefined();
  });

  it('should create MiniMax model with correct basePath', async () => {
    const config: KeyConfiguration = {
      apiType: ModelType.MINIMAX,
      minimaxApiKey: 'minimax-test-key',
      apiModel: 'MiniMax-M2.7',
    };
    await getModel(config, mockRes);
    expect(mockOpenAIChat).toHaveBeenCalledWith(
      expect.objectContaining({
        openAIApiKey: 'minimax-test-key',
        modelName: 'MiniMax-M2.7',
        temperature: 0.9,
        streaming: true,
        configuration: {
          basePath: 'https://api.minimax.io/v1',
        },
      }),
    );
  });

  it('should default to MiniMax-M2.7 when apiModel is not set', async () => {
    const config: KeyConfiguration = {
      apiType: ModelType.MINIMAX,
      minimaxApiKey: 'minimax-test-key',
    };
    await getModel(config, mockRes);
    const callArgs = mockOpenAIChat.mock.calls[0][0];
    expect(callArgs.modelName).toBe('MiniMax-M2.7');
  });

  it('should use MiniMax-M2.7-highspeed when specified', async () => {
    const config: KeyConfiguration = {
      apiType: ModelType.MINIMAX,
      minimaxApiKey: 'minimax-test-key',
      apiModel: 'MiniMax-M2.7-highspeed',
    };
    await getModel(config, mockRes);
    const callArgs = mockOpenAIChat.mock.calls[0][0];
    expect(callArgs.modelName).toBe('MiniMax-M2.7-highspeed');
  });

  it('should create Azure OpenAI model for AZURE_OPENAI type', async () => {
    const config: KeyConfiguration = {
      apiType: ModelType.AZURE_OPENAI,
      azureApiKey: 'azure-key',
      azureInstanceName: 'instance',
      azureDeploymentName: 'deployment',
      azureApiVersion: '2023-05-15',
    };
    await getModel(config, mockRes);
    expect(mockOpenAIChat).toHaveBeenCalledWith(
      expect.objectContaining({
        azureOpenAIApiKey: 'azure-key',
        azureOpenAIApiInstanceName: 'instance',
        azureOpenAIApiDeploymentName: 'deployment',
        azureOpenAIApiVersion: '2023-05-15',
      }),
    );
  });
});

describe('getChatModel', () => {
  it('should create MiniMax chat model with correct basePath', async () => {
    const config: KeyConfiguration = {
      apiType: ModelType.MINIMAX,
      minimaxApiKey: 'minimax-test-key',
      apiModel: 'MiniMax-M2.7',
    };
    await getChatModel(config, mockRes);
    expect(mockOpenAIChat).toHaveBeenCalledWith(
      expect.objectContaining({
        openAIApiKey: 'minimax-test-key',
        modelName: 'MiniMax-M2.7',
        configuration: {
          basePath: 'https://api.minimax.io/v1',
        },
      }),
    );
  });

  it('should create OpenAI chat model for OPENAI type', async () => {
    const config: KeyConfiguration = {
      apiType: ModelType.OPENAI,
      apiKey: 'sk-test',
      apiModel: 'gpt-4',
    };
    await getChatModel(config, mockRes);
    expect(mockOpenAIChat).toHaveBeenCalledWith(
      expect.objectContaining({
        openAIApiKey: 'sk-test',
        modelName: 'gpt-4',
      }),
    );
  });
});
