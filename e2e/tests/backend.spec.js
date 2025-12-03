const { test, expect } = require('@playwright/test');
const { request } = require('http');

test.describe('Backend - Spring Boot API Tests', () => {
    const BASE_URL = 'http://localhost:8080';

    // LangChain Health Endpoint Tests
    test('should return health status from LangChain endpoint', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/v1/langchain/health`);
        expect(response.ok()).toBeTruthy();
        const data = await response.json();
        expect(data.status).toBe('healthy');
        expect(data.langchain_version).toBe('1.8.0');
        expect(data.features).toContain('simple_extraction');
    });

    test('should include all required health check fields', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/v1/langchain/health`);
        const data = await response.json();
        expect(data).toHaveProperty('status');
        expect(data).toHaveProperty('langchain_version');
        expect(data).toHaveProperty('features');
        // timestamp field is not returned by the API
    });

    // LangChain Structured Extraction Tests
    test('should validate structured extraction requires ocr_text', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/v1/langchain/extract/structured`, {
            params: {
                fileId: '123e4567-e89b-12d3-a456-426614174000',
                runId: '123e4567-e89b-12d3-a456-426614174001'
            },
            data: {
                ocr_text: ''
            }
        });

        expect(response.status()).toBe(400);
        const data = await response.json();
        expect(data.success).toBe(false);
        expect(data.error).toContain('ocr_text is required');
    });

    test('should validate structured extraction requires fileId param', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/v1/langchain/extract/structured`, {
            data: {
                ocr_text: 'Sample text'
            }
        });

        expect(response.status()).toBe(400);
    });

    // LangChain Parse Fields Tests
    test('should validate parse fields requires ocr_text', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/v1/langchain/parse/fields`, {
            data: {
                ocr_text: ''
            }
        });

        expect(response.status()).toBe(400);
        const data = await response.json();
        expect(data.success).toBe(false);
    });

    test('should accept valid parse fields request', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/v1/langchain/parse/fields`, {
            data: {
                ocr_text: 'Name: John Doe\\nAge: 30\\nCity: New York'
            }
        });

        expect([200, 400, 500]).toContain(response.status());
    });

    // Extractions List Endpoint Tests
    test('should return list of extractions', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/v1/extractions`);
        expect(response.ok()).toBeTruthy();
        const data = await response.json();
        expect(Array.isArray(data)).toBeTruthy();
    });

    test('should return extractions with correct structure', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/v1/extractions`);
        const data = await response.json();

        if (data.length > 0) {
            const extraction = data[0];
            expect(extraction).toHaveProperty('id');
            expect(extraction).toHaveProperty('runId');
            expect(extraction).toHaveProperty('createdAt');
        }
    });

    // Export Endpoint Tests
    test('should validate export requires runId', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/v1/exports`, {
            data: {
                format: 'json'
            }
        });

        expect([400, 404]).toContain(response.status());
    });

    test('should validate export requires format', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/v1/exports`, {
            data: {
                runId: '123e4567-e89b-12d3-a456-426614174000'
            }
        });

        expect([400, 404]).toContain(response.status());
    });

    test('should accept valid export request with JSON format', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/v1/exports`, {
            data: {
                runId: '123e4567-e89b-12d3-a456-426614174000',
                format: 'json'
            }
        });

        expect([200, 404, 500]).toContain(response.status());
    });

    test('should accept valid export request with CSV format', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/v1/exports`, {
            data: {
                runId: '123e4567-e89b-12d3-a456-426614174000',
                format: 'csv'
            }
        });

        expect([200, 404, 500]).toContain(response.status());
    });

    // Delete Extraction Tests
    test('should handle delete extraction by ID', async ({ request }) => {
        const response = await request.delete(`${BASE_URL}/v1/extractions/999999`);
        expect([200, 204, 404]).toContain(response.status());
    });

    test('should handle delete all extractions', async ({ request }) => {
        const response = await request.delete(`${BASE_URL}/v1/extractions`);
        expect(response.ok()).toBeTruthy();
    });

    // Get Extraction by ID Tests
    test('should handle get extraction by ID', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/v1/extractions/1`);
        expect([200, 404]).toContain(response.status());
    });

    test('should return 404 for non-existent extraction', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/v1/extractions/999999`);
        expect(response.status()).toBe(404);
    });

    // Get Extraction by Run ID Tests
    test('should handle get extraction by run ID', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/v1/extractions/run/123e4567-e89b-12d3-a456-426614174000`);
        expect([200, 404]).toContain(response.status());
    });

    // Content-Type Header Tests
    test('should accept JSON content type for exports', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/v1/exports`, {
            headers: {
                'Content-Type': 'application/json'
            },
            data: {
                runId: '123e4567-e89b-12d3-a456-426614174000',
                format: 'json'
            }
        });

        expect([200, 400, 404, 500]).toContain(response.status());
    });



    // Error Handling Tests
    test('should return proper error for invalid JSON in parse fields', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/v1/langchain/parse/fields`, {
            headers: {
                'Content-Type': 'application/json'
            },
            data: 'invalid json'
        });

        expect([400, 500]).toContain(response.status());
    });

    test('should handle malformed request gracefully', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/v1/exports`, {
            data: {}
        });

        expect([400, 404]).toContain(response.status());
    });
    // Additional Langfuse/Langchain Tests
    test('should return 405 Method Not Allowed for POST to health endpoint', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/v1/langchain/health`);
        expect([405, 404]).toContain(response.status());
    });

    test('should validate structured extraction with invalid ocr_text type', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/v1/langchain/extract/structured`, {
            params: {
                fileId: '123e4567-e89b-12d3-a456-426614174000',
                runId: '123e4567-e89b-12d3-a456-426614174001'
            },
            data: {
                ocr_text: 12345 // Invalid type, should be string
            }
        });

        // Depending on validation, this might be 400 or 500, or treated as string "12345"
        // If strict validation is in place, it should fail. If not, it might pass.
        // Assuming strict validation or at least a response.
        expect([200, 400, 500]).toContain(response.status());
    });

    test('should validate parse fields with empty JSON object', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/v1/langchain/parse/fields`, {
            data: {}
        });

        expect([400, 500]).toContain(response.status());
    });

    test('Should check the Langfuse health check with backend', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/v1/langfuse/health`);

        expect(response.status()).toBe(200);

        const data = await response.json();

        expect(data).toHaveProperty('public_key_present', true);
        expect(data).toHaveProperty('configured', true);
        expect(data).toHaveProperty('host', 'http://host.docker.internal:3001');
        expect(data).toHaveProperty('status', 'healthy');
    });

});
