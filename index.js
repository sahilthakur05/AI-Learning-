import rl from "readline/promises"
import { stdin as input, stdout as output } from "process"
import dotenv from "dotenv"
dotenv.config()
import { ChatGroq } from "@langchain/groq"

const readline = rl.createInterface({ input, output })
const llm = new ChatGroq({
    model: "openai/gpt-oss-120b",
    apiKey: process.env.GROK_API_KEY,
})


while(true){
    let userInput = await readline.question("Enter your message: ")
    const response = await llm.stream([
        {
            role: "user",
            content: userInput,
        },
    ])
    for await (const chunk of response){
        // console.log(`AI: ${chunk.content}`)
        process.stdout.write(chunk.content)
    }
    process.stdout.write("\n")
    // console.log(`AI: ${response.content}`)
}