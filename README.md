# Orbit — AI Chatbot

A polished, general-purpose AI chatbot built with Next.js, React, Tailwind CSS, and LangChain.js. Orbit uses OpenAI's `gpt-4o-mini` by default, supports Markdown answers, and sends the active conversation history with each request.

## Features

- General-purpose assistant with a clear system prompt
- LangChain.js and OpenAI Chat Completions integration
- Responsive chat interface with prompt starters and a loading indicator
- Markdown and GitHub Flavored Markdown rendering
- Conversation context retained for the current browser session
- Friendly API errors and retry action
- API key read only on the server from environment variables

## Run locally

1. Install Node.js 20 or newer.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env.local` and add your OpenAI API key.
4. Start the app with `npm run dev`, then open [http://localhost:3000](http://localhost:3000).

Set `OPENAI_MODEL` in `.env.local` if you want to use a different OpenAI chat model. Never commit `.env.local` or expose your API key in client-side code.

## Tech stack

Next.js App Router · React · Tailwind CSS 4 · LangChain.js · OpenAI · React Markdown

## Screenshots

Add a screenshot of the running app here before submitting, for example `![Orbit chat](./screenshots/orbit-chat.png)`.
