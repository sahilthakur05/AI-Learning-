# AI Learning Notes

---

## 1. Why LangChain?

If we have to use AI models then we have to use **LangChain**.

LangChain is a framework that allows developers to build applications powered by language models. It provides tools and abstractions to easily integrate AI models into various applications, making it easier to handle tasks such as natural language understanding, generation, and processing.

By using LangChain, developers can leverage the capabilities of AI models without having to deal with the complexities of model training and deployment.

---

## 2. How to Install LangChain

```bash
npm i langchain @langchain/groq
npm i langchain @langchain/mistralai   # requires paid billing
```

---

## 3. readline (Built-in Node.js Module)

`readline` is a built-in module in Node.js that provides an interface for reading data from a readable stream (such as `process.stdin`) one line at a time. It allows you to create interactive command-line applications by prompting the user for input and reading their responses.

```js
import rl from "readline/promises"

const readline = rl.createInterface({
    input: process.stdin,
    output: process.stdout
})

const userInput = await readline.question("Enter your prompt: ")
```

---

## 4. Model Methods: invoke() vs stream()

### invoke()
- Sends a prompt to the model and waits for the **full response** before returning it.
- Returns an object — access the text using `.text` property.

```js
const response = await model.invoke("your prompt here")
console.log(response.text)
```

### stream()
- Streams the response **word by word** in real-time as it is being generated.
- You don't wait for the full response — each chunk arrives one at a time.

```js
const streamResponse = await model.stream("your prompt here")
for await (const chunk of streamResponse) {
    process.stdout.write(chunk.text)
}
```

| | invoke() | stream() |
|---|---|---|
| Output | Full response at once | Word by word in real-time |
| Use when | You need the complete answer | You want live/typing effect |

---

## 5. Memory in LLMs (HumanMessage & AIMessage)

### Why LLMs Don't Remember by Default

When we send a prompt to the model, it goes to the Groq server → model generates response → sends it back. There is **no memory** of previous prompts and responses in this flow. So if you ask "what was my first message?" the model won't know.

### Solution — Store the Full Conversation in an Array

We store every message (both user and AI) in an array and send the **entire conversation history** with every new request. This way the model always has context of what was said before.

We store the whole message (not just the prompt) because the model needs both the user prompt AND the AI response to understand the full context.

```js
import { HumanMessage, AIMessage } from "langchain"

const messages = []

// When user sends a message
messages.push(new HumanMessage(userInput))

// Send full history to model
const streamResponse = await model.stream(messages)

let aiResponseText = ""
for await (const chunk of streamResponse) {
    process.stdout.write(chunk.text)
    aiResponseText += chunk.text
}

// Save AI response to history too
messages.push(new AIMessage(aiResponseText))
```

| Class | Used for |
|---|---|
| `HumanMessage` | Storing the user's message |
| `AIMessage` | Storing the AI's response |

---

## 6. SystemMessage — Giving the AI a Personality & Current Context

### Problem 1 — AI doesn't know today's date
When you ask the AI "what is today's date?" it gives an old date (the date up to which its training data was fed). It has no idea about real-time information.

### Problem 2 — AI has no personality by default
By default the AI has no name, no character, no role.

### Solution — Use SystemMessage

`SystemMessage` is sent at the **start of the conversation** before any user messages. It sets:
- The AI's personality, name, and role
- Real-time context like current date and time (using `new Date().toLocaleString()`)

The AI will follow these instructions throughout the entire conversation.

```js
import { SystemMessage } from "langchain"

const messages = [
    new SystemMessage(`You are a helpful assistant. Your name is Alex.
        Current date and time is ${new Date().toLocaleString()}.
    `)
]
```

| Class | Used for |
|---|---|
| `SystemMessage` | Setting AI personality, role, and real-time context |
| `HumanMessage` | Storing the user's message |
| `AIMessage` | Storing the AI's response |

> **Note:** The AI's training data has a cutoff date. It cannot know real-time events on its own. You must pass the current date/time via SystemMessage if you want the AI to know it.

---

## 7. Tools & Agents

### Problem — AI Cannot Access Real-Time Data
The AI has a training data cutoff. We can't put the entire internet into the system prompt. So for current data we need **tools**.

### What is a Tool?
A tool is basically a **function** that the AI can call. When the user asks something the AI can't answer on its own (e.g. latest news, current weather), it decides which tool to call and what arguments to pass.

> **Important:** LangChain calls the tool — NOT the LLM. The LLM only decides **which tool to call** and **what arguments to pass**. LangChain executes the actual function and sends the result back to the LLM.

```js
import { tool } from "langchain"
import * as z from "zod"

function getLatestInformation({ query }) {
    // fetch real data here (API, database, internet, etc.)
    return "some real-time data..."
}

const getLatestInformationTool = tool(getLatestInformation, {
    name: "get_latest_information",
    description: "Get the latest information about any topic",
    schema: z.object({
        query: z.string().describe("The topic to get the latest information about")
    })
})
```

- `name` — unique name of the tool
- `description` — tells the LLM what this tool does (LLM reads this to decide when to use it)
- `schema` — defines what arguments the tool expects (uses **Zod** for validation)

### What is Zod?
Zod is a schema validation library. It is used to define and validate the shape of the arguments passed to a tool.

```js
import * as z from "zod"

z.object({
    query: z.string().describe("The topic to search")
})
```

### What is an Agent?
An **Agent = LLM + Tools**. The agent decides when to use a tool, calls it via LangChain, gets the result, and then generates a response.

```js
import { createAgent } from "langchain"

const agent = createAgent({
    model: model,
    tools: [getLatestInformationTool]
})

// Use agent.stream() instead of model.stream()
const streamResponse = await agent.stream(
    { messages },
    { streamMode: "messages" }
)

for await (const [chunk] of streamResponse) {
    process.stdout.write(chunk.text)
}
```

| | LLM (model) | Agent |
|---|---|---|
| Can use tools | No | Yes |
| Accesses real-time data | No | Yes (via tools) |
| How to call | `model.stream()` | `agent.stream()` |

---

## 8. Tavily — Real Internet Search API for Tools

### Why Tavily?
Before, the tool function returned hardcoded/fake data. Now we use **Tavily** — a real search API that searches the internet and returns actual current results. This gives the AI genuine real-time knowledge.

### Install
```bash
npm i @tavily/core
```

Add to `.env`:
```
TAVILY_API_KEY=your_key_here
```

### How to Use

```js
import { tavily } from "@tavily/core"

const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY })

async function getLatestInformation({ query }) {
    const response = await tvly.search(query)
    const results = response.results
    const content = results.map(result => result.content).join("\n\n\n")
    return content
}
```

- `tvly.search(query)` — searches the internet for the query
- `response.results` — array of search results
- Each result has a `.content` property with the page content
- All contents are joined and returned to the LLM as context

> **Note:** Import is `from "@tavily/core"` NOT `from "tavily"` — wrong package name causes a module not found error.

---

## 9. readline.close()

```js
readline.close()
```

Used to **close the readline interface** and release any resources associated with it. Important to call when readline is no longer needed to prevent memory leaks.

---

## Summary — What We Built (Day 1)

| Step | What We Did |
|---|---|
| 1 | Set up LangChain with Groq API |
| 2 | Loaded environment variables using dotenv |
| 3 | Sent a single prompt to the LLM and got a response |
| 4 | Built an interactive terminal chatbot using readline |
| 5 | Switched from `invoke()` to `stream()` for real-time word-by-word output |
| 6 | Added conversation memory using `HumanMessage` and `AIMessage` arrays |
| 7 | Added `SystemMessage` to give AI a personality and inject current date/time |
| 8 | Created a **Tool** so the AI can call external functions |
| 9 | Wrapped the model in an **Agent** so it can decide when to use tools |
| 10 | Integrated **Tavily API** to give the tool real internet search capability |

**Final Result:** A terminal chatbot named Alex that remembers conversation history, knows the current date/time, and can search the internet for real-time information using Tavily.
