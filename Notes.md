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

## 7. readline.close()

```js
readline.close()
```

Used to **close the readline interface** and release any resources associated with it. Important to call when readline is no longer needed to prevent memory leaks.
