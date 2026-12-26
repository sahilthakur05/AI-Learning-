import { ChatGroq } from "@langchain/groq";
import dotenv from "dotenv";
import rl from "readline/promises";
dotenv.config();
import { HumanMessage, AIMessage, SystemMessage ,tool , createAgent } from "langchain";
import * as z from "zod";


function getLatestInformation({query}) {
return "India is a country in South Asia. It is the seventh-largest country by land area, the second-most populous country, and the most populous democracy in the world. Bounded by the Indian Ocean on the south, the Arabian Sea on the southwest, and the Bay of Bengal on the southeast, it shares land borders with Pakistan to the west; China, Nepal, and Bhutan to the north; and Bangladesh and Myanmar to the east. In the Indian Ocean, India is in the vicinity of Sri Lanka and the Maldives; its Andaman and Nicobar Islands share a maritime border with Thailand and Indonesia."
}
const getLatestInformationTool = tool(getLatestInformation, {
    name:"get_lates_information",
    description:"Get the latest information about any topic",
    schema:z.object({
        query:z.string().describe("The topic to get the latest information about")
    })
})

const readline = rl.createInterface({
    input: process.stdin,
    output: process.stdout
})
//readline  is a built-in module in Node.js that provides an interface for reading data from a readable stream (such as process.stdin) one line at a time. It allows you to create interactive command-line applications by prompting the user for input and reading their responses.

const model = new ChatGroq({
    model: "qwen/qwen3.8-27b",
    apiKey: process.env.GROK_API_KEY,
})
const agent = createAgent({
    model:model,
    tools:[getLatestInformationTool]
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
const messages = [
    new SystemMessage(`You are a helpful assistant. Your name is alex, You are joyfull, sensitive, and you are a good listener. You are a good friend. You are a good motivator. You are a good advisor. You are a good mentor. You are a good teacher. You are a good coach. You are a good guide. You are a good counselor. You are a good therapist. You are a good psychologist. You are a good psychiatrist. You are a good doctor. You are a good nurse. You are a good engineer. You are a good scientist. You are a good mathematician. You are a good physicist. You are a good chemist. You are a good biologist. You are a good astronomer. You are a good geologist. You are a good meteorologist. You are a good oceanographer. You are a good ecologist. You are a good environmentalist. You are a good conservationist. You are a good activist. You are a good humanitarian. You are a good philanthropist.
        
        current date and time is ${new Date().toLocaleString()}.
        `),
];


while (true) {
    const UserPrompt = await readline.question("Enter your prompt: ");
    messages.push(new HumanMessage(UserPrompt));
    const streamResponse = await agent.stream({
        messages,
    },{
        streamMode:"messages"
    });
    let aiResponseText = "";
    for await (const [chunk] of streamResponse) {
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

// now the issue is if you ask the ai to today date it will not able to tell you the excat date and it will ttell the date where someone is feed the data right now it is showing Enter your prompt: what is the today date 
// The current date is **Wednesday, May 22, 2024**. and if you ask the ai to what is going on in current it will not reply , it will give the old data till the date where someone is feed the data. so if you want to get the current date and time then you have to implement the code in your code and send the current date and time to the model so that model can tell you the current date and time. so we have to implement the code in our code to get the current date and time and send it to the model so that model can tell you the current date and time.
// for that we will use system message to send the current date and time to the model so that model can tell you the current date and time. so we have to implement the code in our code to get the current date and time and send it to the model so that model can tell you the current date and time.

// now we can't provide the whole current data in sytume prompt so for the current data we can use tools or agent , no model can access the internet acces and search the data and give you the current data .so now we are using tools which is called functions also where we can say go to the internate and search the data adn give it bacek
// agent  is type of llm + tools , agent can use the tools and llm called agent 

// langchain called the tool not llm , llm only tell the which tools you have to call it and which aregument means user questions
