// const axios = require("axios");
const ollama = require("../config/ollamaClient");

// async function askMistral(prompt) {
//   const res = await axios.post(
//     "http://localhost:11434/api/generate",
//     {
//       model: "mistral",
//       prompt: prompt,
//       stream: false,
//     },
//     { headers: { "Content-Type": "application/json" } }
//   );

//   return res.data.response;
// }

async function generate({
  prompt,
  model = "mistral:7b",
  temperature = 0.2,
  top_p = 0.9,
}) {
  console.log(model, 10101)
  const res = await ollama.post("/generate", {
    model,
    prompt,
    temperature,
    top_p,
    stream: false,
  });

  return res.data.response;
}

module.exports = { generate };
