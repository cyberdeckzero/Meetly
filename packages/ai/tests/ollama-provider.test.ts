import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createOllamaModel } from "../src/providers/ollama";

describe("Ollama Provider", () => {
  let server: any;

  beforeAll(async () => {
    // Mock the Ollama API response
    server = { close: () => {} };
  });

  afterAll(async () => {
    server.close();
  });

  it("should create an Ollama model with correct configuration", () => {
    const model = createOllamaModel({
      baseUrl: "http://localhost:11434",
      model: "gemma4:latest",
      temperature: 0.7,
    });

    expect(model.modelId).toBe("ollama/gemma4:latest");
    expect(model.specificationVersion).toBe("v2");
    expect(model.provider).toBe("ollama");
  });

  it("should have required methods", () => {
    const model = createOllamaModel({
      baseUrl: "http://localhost:11434",
      model: "gemma4:latest",
    });

    expect(typeof model.doGenerate).toBe("function");
    expect(typeof model.doStream).toBe("function");
  });

  it("should throw error for streaming", async () => {
    const model = createOllamaModel({
      baseUrl: "http://localhost:11434",
      model: "gemma4:latest",
    });

    const mockOptions = {
      prompt: [{ role: "user" as const, content: [{ type: "text", text: "Hello" }] }],
    };

    await expect(model.doStream(mockOptions as any)).rejects.toThrow(
      "Streaming is not yet supported",
    );
  });
});
