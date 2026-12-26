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

## 5. readline.close()

```js
readline.close()
```

Used to **close the readline interface** and release any resources associated with it. Important to call when readline is no longer needed to prevent memory leaks.
