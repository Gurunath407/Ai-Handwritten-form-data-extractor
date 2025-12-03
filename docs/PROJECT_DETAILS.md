# AI Handwritten Text Extractor - Project Details

## 1. Project Overview
The **AI Handwritten Text Extractor** is a full-stack application designed to extract text from handwritten forms using AI. It leverages a React frontend for user interaction, a Spring Boot backend for business logic and file handling, and a Python service for OCR (Optical Character Recognition) using OpenAI's models.

## 2. Architecture
The project consists of three main services running in Docker containers:

1.  **React Frontend (`react-frontend`)**:
    *   **Port**: 3000 (mapped to 80 inside container)
    *   **Tech Stack**: React, Nginx
    *   **Role**: Provides the UI for uploading images and viewing extracted text.
    *   **Context**: `./form-data-extractor`

2.  **Spring Boot Backend (`java-api`)**:
    *   **Port**: 8080
    *   **Tech Stack**: Java 21, Spring Boot, H2 Database
    *   **Role**: Handles file uploads, communicates with the Python OCR service, and manages data persistence.
    *   **Context**: `./Backend`

3.  **Python OCR Service (`python-service`)**:
    *   **Port**: 8000
    *   **Tech Stack**: Python 3.13, FastAPI/Uvicorn
    *   **Role**: Performs OCR on images using OpenAI's GPT-4o-mini model.
    *   **Context**: `./ocr-service`

## 3. Docker Workflow & Configuration

### Docker Compose
The application is orchestrated using `docker-compose.yml`.

**Services Configuration:**

*   **`java-api`**:
    *   Builds from `./Backend`.
    *   Exposes port `8080`.
    *   Loads environment variables from `./Backend/.env` and inline `environment` block.
    *   Persists data using `h2-data` volume.
    *   Connects to `python-service` via internal Docker network.

*   **`react-frontend`**:
    *   Builds from `./form-data-extractor`.
    *   Exposes port `3000`.
    *   Depends on `java-api`.

*   **`python-service`**:
    *   Builds from `./ocr-service`.
    *   Exposes port `8000`.
    *   Loads environment variables from `./ocr-service/.env` and inline `environment` block.

### Environment Variables & API Keys

The project uses a mix of `.env` files and hardcoded values in `docker-compose.yml`.

**1. `docker-compose.yml` (Hardcoded/Inline Variables):**
*   **Database**:
    *   `SPRING_DATASOURCE_URL`: `jdbc:h2:file:/data/h2db;MODE=PostgreSQL;DB_CLOSE_DELAY=-1`
    *   `SPRING_DATASOURCE_USERNAME`: `sa`
*   **OpenAI**:
    *   `OPENAI_MODEL`: `gpt-4o-mini`
*   **Langfuse (Observability)**:
    *   `LANGFUSE_PUBLIC_KEY`: `pk-lf-b32d15d9-db36-4890-b07f-aaaebb5804a3`
    *   `LANGFUSE_SECRET_KEY`: `sk-lf-40e5e405-4ce1-4a45-8047-8480b7051acc`
    *   `LANGFUSE_BASE_URL`: `http://host.docker.internal:3001`

**2. `./Backend/.env`:**
*   Contains `OPENAI_API_KEY`.

**3. `./ocr-service/.env`:**
*   Contains `OPENAI_API_KEY`.

> **Note**: Ensure your `OPENAI_API_KEY` is correctly set in both `.env` files.

## 4. Running the Project

### Prerequisites
*   Docker Desktop installed and running.
*   Git (optional, for cloning).

### Steps
1.  **Navigate to the project root**:
    ```powershell
    cd "path/to/AI-handwritten-text-extractor-v1"
    ```

2.  **Build and Start Containers**:
    ```powershell
    docker-compose up --build
    ```
    *   `--build`: Forces a rebuild of the images.
    *   Add `-d` to run in detached mode (background).

3.  **Access the Application**:
    *   **Frontend**: [http://localhost:3000](http://localhost:3000)
    *   **Backend API**: [http://localhost:8080](http://localhost:8080)
    *   **Python Service Docs**: [http://localhost:8000/docs](http://localhost:8000/docs) (if enabled by FastAPI)

4.  **Stop the Application**:
    ```powershell
    docker-compose down
    ```

## 5. API Details

### Backend API (`java-api`)
*   **Base URL**: `http://localhost:8080`
*   **Key Endpoints**:
    *   `POST /api/upload`: Upload image for processing.
    *   `GET /api/extractions`: List past extractions.
    *   `GET /api/extractions/{id}`: Get details of a specific extraction.

### Python Service API (`python-service`)
*   **Base URL**: `http://localhost:8000`
*   **Key Endpoints**:
    *   `POST /extract`: Accepts an image and returns extracted text.

## 6. Troubleshooting
*   **500 Errors**: Check `docker-compose logs java-api` or `docker-compose logs python-service`.
*   **Connection Refused**: Ensure all containers are running (`docker-compose ps`) and ports are not blocked.
*   **OpenAI Errors**: Verify `OPENAI_API_KEY` in `./Backend/.env` and `./ocr-service/.env`.
