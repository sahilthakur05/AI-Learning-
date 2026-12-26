import {ChatGroq} from "@langchain/groq";
import dotenv from "dotenv";
dotenv.config();
const model = new ChatGroq({
    model: "qwen/qwen3.8-27b",
    apiKey: process.env.GROK_API_KEY,
})

const response = await model.invoke("write a js code to find the prime numbers between 1 to 100");
console.log(response.text);