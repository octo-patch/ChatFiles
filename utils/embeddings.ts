import { KeyConfiguration, ModelType } from "@/types";
import { OpenAIEmbeddings } from "langchain/embeddings/openai";

const MINIMAX_API_BASE = 'https://api.minimax.io/v1';

export const getEmbeddings = async (keyConfiguration: KeyConfiguration) => {
    if (keyConfiguration.apiType === ModelType.AZURE_OPENAI) {
        return new OpenAIEmbeddings({
            azureOpenAIApiKey: keyConfiguration.azureApiKey,
            azureOpenAIApiInstanceName: keyConfiguration.azureInstanceName,
            azureOpenAIApiDeploymentName: keyConfiguration.azureEmbeddingDeploymentName,
            azureOpenAIApiVersion: keyConfiguration.azureApiVersion,
        });
    } else if (keyConfiguration.apiType === ModelType.MINIMAX) {
        return new OpenAIEmbeddings({
            openAIApiKey: keyConfiguration.minimaxApiKey,
            modelName: 'embo-01',
            configuration: {
                basePath: MINIMAX_API_BASE,
            },
        });
    } else {
        return new OpenAIEmbeddings({
            openAIApiKey: keyConfiguration.apiKey,
        });
    }
}