import { beforeEach, expect, test, vi } from "vitest";

const featureExtraction = vi.fn();
const constructorSpy = vi.fn();

vi.mock("@huggingface/inference", () => ({
  HfInference: class {
    constructor(apiKey?: string) {
      constructorSpy(apiKey);
    }

    featureExtraction = featureExtraction;
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.resetModules();
  process.env.HUGGINGFACE_API_KEY = "hf-test-key";
  process.env.EMBEDDING_MODEL = "BAAI/bge-small-en-v1.5";
  process.env.AI_EMBEDDING_DIMENSIONS = "2";
});

test("embedText uses Hugging Face feature extraction and normalizes vectors", async () => {
  featureExtraction.mockResolvedValue([3, 4]);

  const { embedText } = await import("../src/embeddings/huggingface");
  const embedding = await embedText("Budget follow-up");

  expect(constructorSpy).toHaveBeenCalledWith("hf-test-key");
  expect(featureExtraction).toHaveBeenCalledWith({
    model: "BAAI/bge-small-en-v1.5",
    inputs: "Budget follow-up",
  });
  expect(embedding).toEqual([0.6, 0.8]);
});

test("embedDocuments embeds each value with the Hugging Face provider", async () => {
  featureExtraction.mockResolvedValueOnce([
    [1, 0],
    [0, 2],
  ]);

  const { embedDocuments } = await import("../src/embed-documents");
  const embeddings = await embedDocuments(["first", "second"]);

  expect(embeddings).toEqual([
    [1, 0],
    [0, 1],
  ]);
  expect(featureExtraction).toHaveBeenCalledTimes(1);
  expect(featureExtraction).toHaveBeenCalledWith({
    model: "BAAI/bge-small-en-v1.5",
    inputs: ["first", "second"],
  });
});

test("embedDocuments batches large document lists", async () => {
  featureExtraction
    .mockResolvedValueOnce(Array.from({ length: 16 }, () => [1, 0]))
    .mockResolvedValueOnce([[0, 2]]);

  const { embedDocuments } = await import("../src/embed-documents");
  const embeddings = await embedDocuments(Array.from({ length: 17 }, (_, index) => `doc-${index}`));

  expect(embeddings).toHaveLength(17);
  expect(featureExtraction).toHaveBeenCalledTimes(2);
});

test("embedDocuments rejects vectors that do not match the configured storage dimensions", async () => {
  process.env.AI_EMBEDDING_DIMENSIONS = "384";
  featureExtraction.mockResolvedValueOnce([[1, 0]]);

  const { embedDocuments } = await import("../src/embed-documents");

  await expect(embedDocuments(["first"])).rejects.toThrow(
    "Embedding provider returned 2 dimensions, but 384 dimensions are configured",
  );
});
