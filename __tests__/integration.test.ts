/**
 * Integration tests for MiniMax provider support.
 *
 * These tests verify the end-to-end flow of MiniMax configuration
 * through the configuration, model, and embeddings layers.
 *
 * Tests marked with MINIMAX_API_KEY require a real API key and
 * are skipped by default.
 */

import { ModelType, KeyConfiguration } from '@/types';

// Mock langchain modules
const mockOpenAIChat = jest.fn().mockImplementation((config: any) => ({
  ...config,
  _type: 'openai-chat',
}));
const mockOpenAIEmbeddings = jest.fn().mockImplementation((config: any) => ({
  ...config,
  _type: 'openai-embeddings',
}));

jest.mock('langchain/llms/openai', () => ({
  OpenAIChat: mockOpenAIChat,
}));
jest.mock('langchain/embeddings/openai', () => ({
  OpenAIEmbeddings: mockOpenAIEmbeddings,
}));
jest.mock('langchain/callbacks', () => ({
  CallbackManager: {
    fromHandlers: jest.fn().mockReturnValue({}),
  },
}));
jest.mock('@/utils/app/const', () => ({
  OPENAI_TYPE: undefined,
  OPENAI_API_KEY: undefined,
  OPENAI_API_MODEL: undefined,
  AZURE_OPENAI_API_KEY: undefined,
  AZURE_OPENAI_API_INSTANCE_NAME: undefined,
  AZURE_OPENAI_API_VERSION: undefined,
  AZURE_OPENAI_API_DEPLOYMENT_NAME: undefined,
  AZURE_OPENAI_API_EMBEDDINGS_DEPLOYMENT_NAME: undefined,
  MINIMAX_API_KEY: undefined,
  MINIMAX_API_MODEL: undefined,
}));

import { getKeyConfiguration } from '@/utils/app/configuration';
import { getModel, getChatModel } from '@/utils/openai';
import { getEmbeddings } from '@/utils/embeddings';

const mockRes: any = {
  write: jest.fn(),
  end: jest.fn(),
};

function createMockRequest(headers: Record<string, string>): any {
  return { headers };
}

beforeEach(() => {
  mockOpenAIChat.mockClear();
  mockOpenAIEmbeddings.mockClear();
});

describe('MiniMax integration: config -> model', () => {
  it('should flow MiniMax config from request headers through to model creation', async () => {
    const req = createMockRequest({
      'x-api-type': 'MINIMAX',
      'x-api-model': 'MiniMax-M2.7',
      'x-minimax-api-key': 'integration-test-key',
    });

    const config = getKeyConfiguration(req);
    expect(config.apiType).toBe(ModelType.MINIMAX);

    await getModel(config, mockRes);
    expect(mockOpenAIChat).toHaveBeenCalledWith(
      expect.objectContaining({
        openAIApiKey: 'integration-test-key',
        modelName: 'MiniMax-M2.7',
        configuration: { basePath: 'https://api.minimax.io/v1' },
      }),
    );
  });

  it('should flow MiniMax config through to chat model creation', async () => {
    const req = createMockRequest({
      'x-api-type': 'MINIMAX',
      'x-api-model': 'MiniMax-M2.7-highspeed',
      'x-minimax-api-key': 'integration-test-key',
    });

    const config = getKeyConfiguration(req);
    await getChatModel(config, mockRes);
    expect(mockOpenAIChat).toHaveBeenCalledWith(
      expect.objectContaining({
        openAIApiKey: 'integration-test-key',
        modelName: 'MiniMax-M2.7-highspeed',
        configuration: { basePath: 'https://api.minimax.io/v1' },
      }),
    );
  });

  it('should flow MiniMax config through to embeddings creation', async () => {
    const req = createMockRequest({
      'x-api-type': 'MINIMAX',
      'x-api-model': 'MiniMax-M2.7',
      'x-minimax-api-key': 'integration-test-key',
    });

    const config = getKeyConfiguration(req);
    await getEmbeddings(config);
    expect(mockOpenAIEmbeddings).toHaveBeenCalledWith(
      expect.objectContaining({
        openAIApiKey: 'integration-test-key',
        modelName: 'embo-01',
        configuration: { basePath: 'https://api.minimax.io/v1' },
      }),
    );
  });
});

describe('MiniMax integration: provider isolation', () => {
  it('should not use MiniMax basePath for OpenAI config', async () => {
    const req = createMockRequest({
      'x-api-type': 'OPENAI',
      'x-api-key': 'sk-openai',
      'x-api-model': 'gpt-4',
    });

    const config = getKeyConfiguration(req);
    await getModel(config, mockRes);
    const callArgs = mockOpenAIChat.mock.calls[0][0];
    expect(callArgs.configuration).toBeUndefined();
    expect(callArgs.openAIApiKey).toBe('sk-openai');
  });

  it('should reject MiniMax config without API key', () => {
    const req = createMockRequest({
      'x-api-type': 'MINIMAX',
      'x-api-model': 'MiniMax-M2.7',
    });
    expect(() => getKeyConfiguration(req)).toThrow('MINIMAX_API_KEY');
  });
});
