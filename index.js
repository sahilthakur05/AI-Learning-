import {ChatGroq} from "@langchain/groq";
import dotenv from "dotenv";
import rl from "readline/promises";
dotenv.config();
import {HumanMessage, AIMessage} from "langchain";

const readline = rl.createInterface({
    input:process.stdin,
    output:process.stdout
})
//readline  is a built-in module in Node.js that provides an interface for reading data from a readable stream (such as process.stdin) one line at a time. It allows you to create interactive command-line applications by prompting the user for input and reading their responses.

const model = new ChatGroq({
    model: "qwen/qwen3.8-27b",
    apiKey: process.env.GROK_API_KEY,
})

// const response = await model.invoke("write a js code to find the prime numbers between 1 to 100");
// const response = await model.stream("write a js code to find the prime numbers between 1 to 100");
// console.log(response.text);
// invoke method is used to send a prompt to the model and receive a response. It takes a string as input and returns an object containing the generated text. The generated text can be accessed using the text property of the response object.z and it give final output once it genrates the response from the model. 

// but if we want to stream the response from the model then we can use the stream method. The stream method returns a readable stream that can be used to read the generated text as it is being generated. This allows us to process the generated text in real-time, rather than waiting for the entire response to be generated before processing it. here one word generated at a time and we can process it as it is being generated. one word come then second word come then third word come and so on. we can process it as it is being generated.

// for await (const chunk of response){
//     console.log(chunk.text);
//     process.stdout.write(chunk.text);
// }
const messages = [];


while(true){
    const UserPrompt = await readline.question("Enter your prompt: ");
    messages.push(new HumanMessage(UserPrompt));
    const streamResponse = await model.stream(messages);
    let aiResponseText = "";
    for await (const chunk of streamResponse){
        process.stdout.write(chunk.text);
        aiResponseText += chunk.text;
    }
    messages.push(new AIMessage(aiResponseText));
    // console.log("\n");
    process.stdout.write("\n");
    // to move to next line after the response is generated from the model. so that next prompt can be entered in new line.

}
readline.close();
// it is used to close the readline interface and release any resources associated with it. It is important to close the readline interface when it is no longer needed to prevent memory leaks and other issues.



// now the issue is memory if i ask ai to what was my first message then it will not be able to remember 
// why it is not rember because whole flow is when we send the prompt to the model it will send the prompt to grok server and grok server will send the prompt to the model and model will generate the response and send it back to grok server and grok server will send the response back to us. so in this whole flow there is no memory of previous prompt and response. so if we want to remember the previous prompt and response then we have to implement memory in our code. so that when we send the prompt to the model it will also send the previous prompt and response to the model so that model can remember the previous prompt and response. so that when we ask the model what was my first message then it will be able to remember because it has memory of previous prompt and response.
// solution we have to implement in array and we have to store the whole message in array user or llm message and why we are storing the whole message because if we store only the prompt then model will not be able to remember the response because model will not know what was the response for that prompt so we have to store the whole message in array and we have to send the whole message to the model so that model can remember the previous prompt and response. so that when we ask the model what was my first message then it will be able to remember because it has memory of previous prompt and response.

