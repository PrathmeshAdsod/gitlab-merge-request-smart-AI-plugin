# GitLab Smart PR Agent

A "Smart" Pull Request Agent built with TypeScript and Node.js. It acts as a webhook listener for GitLab Merge Requests, performing asynchronous analysis of code changes using an LLM (Gemini) and posting reviews back to the Merge Request.

## Features

- **TypeScript & Node.js**: Modern, type-safe backend.
- **Event-Driven**: Listens for GitLab Webhooks (`Merge Request` events).
- **REST API Backend**: Express-based server.
- **Asynchronous Analysis**: Non-blocking processing of reviews using an in-memory queue.
- **Resilience**: Implements rate limiting and retry logic for API calls.

## Setup

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Configure Environment**:
    Create a `.env` file with:
    ```
    GITLAB_PAT=your_personal_access_token
    CI_API_V4_URL=https://gitlab.com/api/v4
    LLM_API_KEY=your_gemini_api_key
    PORT=3000
    ```

3.  **Build**:
    ```bash
    npm run build
    ```

4.  **Run**:
    ```bash
    npm start
    ```

## Deployment

Deploy this service to a server (e.g., AWS EC2, Heroku, DigitalOcean) and configure a Webhook in your GitLab Project settings to point to:

`https://your-domain.com/webhook`

Trigger events: `Merge requests events`.

## CI/CD

The included `.gitlab-ci.yml` builds and tests the agent.
