/**
 * Tests for configuration validation with MiniMax provider support.
 *
 * We test the validateKeyConfiguration logic by importing the module
 * and exercising getKeyConfiguration with mock requests.
 */

import { ModelType } from '@/types';

// Mock the const module to control environment variables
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

function createMockRequest(headers: Record<string, string>): any {
  return { headers };
}

describe('getKeyConfiguration - MiniMax support', () => {
  it('should parse MiniMax configuration from request headers', () => {
    const req = createMockRequest({
      'x-api-type': 'MINIMAX',
      'x-api-model': 'MiniMax-M2.7',
      'x-minimax-api-key': 'test-minimax-key',
    });
    const config = getKeyConfiguration(req);
    expect(config.apiType).toBe(ModelType.MINIMAX);
    expect(config.minimaxApiKey).toBe('test-minimax-key');
    expect(config.apiModel).toBe('MiniMax-M2.7');
  });

  it('should throw error when MiniMax API key is missing', () => {
    const req = createMockRequest({
      'x-api-type': 'MINIMAX',
      'x-api-model': 'MiniMax-M2.7',
    });
    expect(() => getKeyConfiguration(req)).toThrow('Expected environment value: MINIMAX_API_KEY');
  });

  it('should parse MiniMax-M2.7-highspeed model', () => {
    const req = createMockRequest({
      'x-api-type': 'MINIMAX',
      'x-api-model': 'MiniMax-M2.7-highspeed',
      'x-minimax-api-key': 'test-key',
    });
    const config = getKeyConfiguration(req);
    expect(config.apiModel).toBe('MiniMax-M2.7-highspeed');
  });

  it('should still parse OpenAI configuration correctly', () => {
    const req = createMockRequest({
      'x-api-type': 'OPENAI',
      'x-api-key': 'sk-test',
      'x-api-model': 'gpt-3.5-turbo',
    });
    const config = getKeyConfiguration(req);
    expect(config.apiType).toBe(ModelType.OPENAI);
    expect(config.apiKey).toBe('sk-test');
  });

  it('should still throw error when OpenAI API key is missing', () => {
    const req = createMockRequest({
      'x-api-type': 'OPENAI',
      'x-api-model': 'gpt-3.5-turbo',
    });
    expect(() => getKeyConfiguration(req)).toThrow('Expected environment value: OPENAI_API_KEY');
  });

  it('should include minimaxApiKey field in returned config even for non-MiniMax types', () => {
    const req = createMockRequest({
      'x-api-type': 'OPENAI',
      'x-api-key': 'sk-test',
      'x-api-model': 'gpt-3.5-turbo',
      'x-minimax-api-key': 'minimax-also-set',
    });
    const config = getKeyConfiguration(req);
    expect(config.minimaxApiKey).toBe('minimax-also-set');
  });
});

describe('getKeyConfiguration - environment variables', () => {
  it('should use MiniMax model from env when OPENAI_TYPE is MINIMAX', () => {
    // Re-mock with MINIMAX env vars set
    jest.resetModules();
    jest.doMock('@/utils/app/const', () => ({
      OPENAI_TYPE: 'MINIMAX',
      OPENAI_API_KEY: undefined,
      OPENAI_API_MODEL: undefined,
      AZURE_OPENAI_API_KEY: undefined,
      AZURE_OPENAI_API_INSTANCE_NAME: undefined,
      AZURE_OPENAI_API_VERSION: undefined,
      AZURE_OPENAI_API_DEPLOYMENT_NAME: undefined,
      AZURE_OPENAI_API_EMBEDDINGS_DEPLOYMENT_NAME: undefined,
      MINIMAX_API_KEY: 'env-minimax-key',
      MINIMAX_API_MODEL: 'MiniMax-M2.7-highspeed',
    }));
    const { getKeyConfiguration: getConfig } = require('@/utils/app/configuration');
    const req = createMockRequest({});
    const config = getConfig(req);
    expect(config.apiType).toBe('MINIMAX');
    expect(config.minimaxApiKey).toBe('env-minimax-key');
    expect(config.apiModel).toBe('MiniMax-M2.7-highspeed');
  });

  it('should default to MiniMax-M2.7 when MINIMAX_API_MODEL is not set', () => {
    jest.resetModules();
    jest.doMock('@/utils/app/const', () => ({
      OPENAI_TYPE: 'MINIMAX',
      OPENAI_API_KEY: undefined,
      OPENAI_API_MODEL: undefined,
      AZURE_OPENAI_API_KEY: undefined,
      AZURE_OPENAI_API_INSTANCE_NAME: undefined,
      AZURE_OPENAI_API_VERSION: undefined,
      AZURE_OPENAI_API_DEPLOYMENT_NAME: undefined,
      AZURE_OPENAI_API_EMBEDDINGS_DEPLOYMENT_NAME: undefined,
      MINIMAX_API_KEY: 'env-minimax-key',
      MINIMAX_API_MODEL: undefined,
    }));
    const { getKeyConfiguration: getConfig } = require('@/utils/app/configuration');
    const req = createMockRequest({});
    const config = getConfig(req);
    expect(config.apiModel).toBe('MiniMax-M2.7');
  });
});
