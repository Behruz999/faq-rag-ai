const env = process.env;
const axios = require("axios");
const ollama = require("../config/ollamaClient");

// async function getEmbedding(text) {
//   const res = await axios.post(
//     "http://localhost:11434/api/embed",
//     {
//       model: "bge-m3:567m",
//       input: text,
//     },
//     { headers: { "Content-Type": "application/json" } }
//   );

//   return res.data.embeddings || res.data.embedding;
// }

async function getEmbedding(text, model = "bge-m3:567m") {
  const res = await ollama.post(
    "/embed",
    {
      model,
      input: text,
    },
    { headers: { "Content-Type": "application/json" } },
  );

  return res.data.embeddings || res.data.embedding;
}

// // Utility: hash a string into a number
// function hashString(str) {
//   let hash = 0;
//   for (let i = 0; i < str.length; i++) {
//     hash = (hash * 31 + str.charCodeAt(i)) % 1000000007;
//   }
//   return hash;
// }

// // Generate a base vector from text
// function textToBaseVector(text, dim = 1536) {
//   const base = [];
//   const hash = hashString(text);
//   for (let i = 0; i < dim; i++) {
//     // deterministic pseudo-random based on text + index
//     const val = ((hash + i * 997) % 1000) / 1000;
//     base.push(val);
//   }
//   return base;
// }

// // Add small random noise to simulate different embeddings
// function addNoise(vector, noiseLevel = 0.01) {
//   return vector.map((v) => v + (Math.random() * 2 - 1) * noiseLevel);
// }

// // Normalize vector to unit length
// function normalizeVector(vector) {
//   const mag = Math.sqrt(vector.reduce((sum, x) => sum + x * x, 0));
//   return vector.map((x) => x / mag);
// }

// // Full mock text-to-embedding function
// function textToEmbedding(text, dim = 1536, noiseLevel = 0.01) {
//   const baseVector = textToBaseVector(text, dim);
//   const noisyVector = addNoise(baseVector, noiseLevel);
//   return normalizeVector(noisyVector);
// }

// 2)
// // Utility: hash a string into a base vector
// function hashString(str) {
//   let hash = 0;
//   for (let i = 0; i < str.length; i++) {
//     hash = (hash * 31 + str.charCodeAt(i)) % 1000000007;
//   }
//   return hash;
// }

// // Base vector from text
// function textToBaseVector(text, dim = 1536) {
//   const base = [];
//   const hash = hashString(text);
//   for (let i = 0; i < dim; i++) {
//     const val = ((hash + i * 997) % 1000) / 1000;
//     base.push(val);
//   }
//   return base;
// }

// // Add small noise for correlated vectors
// function addNoise(vector, noiseLevel = 0.01) {
//   return vector.map((v) => v + (Math.random() * 2 - 1) * noiseLevel);
// }

// // Normalize to unit length
// function normalizeVector(vector) {
//   const mag = Math.sqrt(vector.reduce((sum, x) => sum + x * x, 0));
//   return vector.map((x) => x / mag);
// }

// // Full mock text-to-embedding (correlated)
// function textToEmbedding(text, dim = 1536, noiseLevel = 0.01) {
//   const baseVector = textToBaseVector(text, dim);
//   const noisyVector = addNoise(baseVector, noiseLevel);
//   return normalizeVector(noisyVector);
// }

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) % 1000000007;
  }
  return hash;
}

// Create base embedding from text
function textToBaseVector(text, dim = 1536) {
  const base = [];
  const hash = hashString(text);
  for (let i = 0; i < dim; i++) {
    // Spread values across 0–1, deterministic
    const val = ((hash + i * 997) % 1000) / 1000;
    base.push(val);
  }
  return base;
}

// Add noise proportional to text difference
function addControlledNoise(baseVector, text, dim = 1536, noiseScale = 0.02) {
  const noise = [];
  for (let i = 0; i < dim; i++) {
    // Smaller noise → more similar embeddings
    noise.push((Math.random() * 2 - 1) * noiseScale);
  }
  return baseVector.map((v, idx) => v + noise[idx]);
}

function normalizeVector(vector) {
  const mag = Math.sqrt(vector.reduce((sum, x) => sum + x * x, 0));
  return vector.map((x) => x / mag);
}

// Full mock text-to-embedding
function textToEmbedding(text, dim = 1536, noiseScale = 0.02) {
  const base = textToBaseVector(text, dim);
  const noisy = addControlledNoise(base, text, dim, noiseScale);
  return normalizeVector(noisy);
}

module.exports = { getEmbedding, textToEmbedding };
