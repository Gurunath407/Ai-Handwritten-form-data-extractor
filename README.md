# AI Handwritten Text Extractor

A full-stack application for extracting text from handwritten forms using AI-powered OCR.

## Architecture

- **Frontend**: React (served via Nginx)
- **Backend**: Spring Boot (Java 21) with H2 Database
- **OCR Service**: Python FastAPI with OpenAI GPT-4o-mini

## Quick Start

### Prerequisites
- Docker Desktop
- OpenAI API Key

### Setup

1. **Configure Environment Variables**

   Create `.env` files in `Backend/` and `ocr-service/`:
   
   ```bash
   # Backend/.env
   OPENAI_API_KEY=your-api-key-here
   
   # ocr-service/.env
   OPENAI_API_KEY=your-api-key-here

   HF_TOKEN=hf-token
   ```

2. **Start the Application**

   ```bash
   docker-compose up --build
   ```

3. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8080
   - Python Service: http://localhost:8000

## Project Structure

```
├── Backend/                 # Spring Boot API
│   ├── src/main/java/com/task/hwai/
│   │   ├── controller/     # REST endpoints
│   │   ├── service/        # Business logic
│   │   ├── repository/     # Data access (repo/)
│   │   ├── entity/         # JPA entities
│   │   ├── dto/            # Data transfer objects
│   │   ├── config/         # Configuration
│   │   └── exception/      # Custom exceptions
│   └── Dockerfile
├── form-data-extractor/    # React Frontend
│   ├── src/
│   │   └── components/
│   └── Dockerfile
├── ocr-service/            # Python OCR Service
│   ├── main.py
│   ├── agent.py
│   └── Dockerfile
├── docs/                   # Documentation
├── scripts/                # Test scripts
├── e2e/                    # Playwright tests
└── docker-compose.yml
```

## Documentation

- [Project Details](docs/PROJECT_DETAILS.md) - Full architecture and configuration
- [Testing Guide](docs/TESTING_GUIDE.md) - How to run tests

## Development

### Running Tests

```bash
# E2E tests with Playwright
cd e2e
npm test
```

### Stopping the Application

```bash
docker-compose down
```

## Features

- Upload handwritten form images
- AI-powered text extraction
- Structured data output
- Observability with Langfuse
- Persistent storage with H2 database

## License

MIT
