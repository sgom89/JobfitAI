# JobFit AI – 4-Agent Gemini-Powered Job Application Assistant

An AI-powered assistant that uses four specialized agents to analyze a CV and job description. It provides a job fit analysis, generates a tailored cover letter and an optimized CV, and performs a final audit to ensure perfect alignment for your job application.

## ✨ Key Features

-   **Multi-Agent Workflow**: Utilizes four specialized AI agents (Analyzer, Cover Letter Crafter, CV Optimizer, and Final Auditor) for a comprehensive and robust workflow.
-   **Intelligent Document Parsing**: Easily upload your CV/Resume in `.pdf` or `.docx` format.
-   **Context-Aware Analysis**: Optionally add a supporting document (like a company's mission statement or detailed project brief) to give the AI more context.
-   **In-Depth Job Fit Report**: The **JobFit Analyzer** provides a success prediction, confidence score, and a detailed list of your key matches and gaps compared to the job description.
-   **Automated Document Generation**:
    -   The **Cover Letter Craft** agent writes a persuasive and professional cover letter.
    -   The **CV Optimizer** restructures and rewrites your CV to align with modern standards and the specific role.
-   **Rigorous Quality Control**: The **Final Auditor** reviews both generated documents for consistency, keyword alignment, and overall quality, providing a final verdict.
-   **Interactive Refinement Loop**: If the Auditor suggests improvements, you can review and confirm them. The AI will then regenerate the documents, incorporating your feedback for a perfectly polished application.

## 🛠️ Tech Stack

-   **Frontend**: React, TypeScript, Tailwind CSS
-   **AI**: Google Gemini API (`@google/genai`)
-   **File Parsing**: `pdfjs-dist` (for PDFs), `mammoth` (for DOCX)

## 🚀 Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

-   [Node.js](https://nodejs.org/) (v18 or newer recommended)
-   `npm` (included with Node.js)
-   A valid **Google Gemini API Key**. You can get one from [Google AI Studio](https://aistudio.google.com/app/apikey).

### Installation & Setup

1.  **Clone the repository:**
    ```bash
    # Clone this repository to your local machine
    git clone <repository-url>
    cd <project-directory>
    ```

2.  **Install dependencies:**
    This command will install all the necessary packages for the application.
    ```bash
    npm install
    ```

3.  **Set up your Environment Variables:**
    The application requires your Google Gemini API key to function. Create a file named `.env` in the root of the project directory and add your key:

    ```env
    # Create this file: .env
    API_KEY="your_google_gemini_api_key_here"
    ```
    > **Security Note**: It's crucial to keep your API key secret. Ensure the `.env` file is listed in your `.gitignore` file to prevent it from being committed to version control.

4.  **Run the development server:**
    This command starts the local development server.
    ```bash
    npm run dev
    ```

5.  **Open the application:**
    Once the server is running, open your web browser and navigate to the local address provided in your terminal (e.g., `http://localhost:5173`).

You can now start using JobFit AI to supercharge your job applications!
