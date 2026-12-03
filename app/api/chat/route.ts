import { NextResponse } from "next/server";
import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";

export const runtime = "nodejs";
const systemPrompt = `You are Orbit, a warm, clear, and capable general-purpose AI assistant. Answer questions across topics with accurate, useful information. Be concise by default, explain unfamiliar ideas simply, and use Markdown when it improves readability. If you are uncertain, say so. Never claim to have performed actions you cannot perform.`;

export async function POST(request: Request) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ error: "Add your OpenAI API key to .env.local to start chatting." }, { status: 503 });
    }
    const body = await request.json();
    const messages = body.messages;
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 40) {
      return NextResponse.json({ error: "Send between 1 and 40 chat messages." }, { status: 400 });
    }
    const history = messages.map((item: { role?: string; content?: string }) => {
      if (typeof item.content !== "string" || !["user", "assistant"].includes(item.role ?? "")) throw new Error("Invalid message format.");
      return item.role === "user" ? new HumanMessage(item.content.slice(0, 12000)) : new AIMessage(item.content.slice(0, 12000));
    });
    const model = new ChatOpenAI({ model: process.env.OPENAI_MODEL ?? "gpt-4o-mini", temperature: 0.7, maxTokens: 1200 });
    const response = await model.invoke([new SystemMessage(systemPrompt), ...history]);
    return NextResponse.json({ content: typeof response.content === "string" ? response.content : response.content.map(part => "text" in part ? part.text : "").join("") });
  } catch (error) {
    console.error("Chat request failed:", error);
    return NextResponse.json({ error: "Something went wrong while getting a response. Please try again." }, { status: 500 });
  }
}
