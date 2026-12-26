import {ChatGroq} from "@langchain/groq";
import dotenv from "dotenv";
import rl from "readline/promises";
dotenv.config();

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

while(true){
    const UserPrompt = await readline.question("Enter your prompt: ");
    const streamResponse = await model.stream(UserPrompt);
    for await (const chunk of streamResponse){
        process.stdout.write(chunk.text);
    }
    // console.log("\n");
    process.stdout.write("\n");
    // to move to next line after the response is generated from the model. so that next prompt can be entered in new line.

}
readline.close();
// it is used to close the readline interface and release any resources associated with it. It is important to close the readline interface when it is no longer needed to prevent memory leaks and other issues.
