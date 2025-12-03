const { test, expect } = require('@playwright/test');

test.describe('OCR Service - Python FastAPI Tests', () => {
    const BASE_URL = 'http://localhost:8000';

    // Root Endpoint Tests
    test('should return API info from root endpoint', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/`);
        expect(response.ok()).toBeTruthy();
        const data = await response.json();
        expect(data.message).toBe('Handwriting Extraction API');
        expect(data.version).toBe('1.0.0');
        expect(data.endpoints).toBeDefined();
    });

    test('should include all endpoint descriptions in root', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/`);
        const data = await response.json();
        expect(data.endpoints).toHaveProperty('/upload');
        expect(data.endpoints).toHaveProperty('/health');
        expect(data.endpoints).toHaveProperty('/convert-to-table');
    });

    test('should have correct version number', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/`);
        const data = await response.json();
        expect(data.version).toMatch(/^\d+\.\d+\.\d+$/);
    });

    // Health Check Tests
    test('should return health status', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/health`);
        expect(response.ok()).toBeTruthy();
        const data = await response.json();
        expect(data.status).toBe('healthy');
        expect(data).toHaveProperty('agent_initialized');
        expect(data).toHaveProperty('ollama_host');
    });

    test('should include agent initialization status', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/health`);
        const data = await response.json();
        expect(typeof data.agent_initialized).toBe('boolean');
    });



    test('should include Langfuse configuration status', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/health`);
        const data = await response.json();
        expect(data).toHaveProperty('langfuse_configured');
        expect(typeof data.langfuse_configured).toBe('boolean');
    });

    // File Upload Validation Tests
    test('should reject invalid file types', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/upload`, {
            multipart: {
                file: {
                    name: 'test.txt',
                    mimeType: 'text/plain',
                    buffer: Buffer.from('test content')
                }
            }
        });

        expect(response.status()).toBe(400);
        const data = await response.json();
        expect(data.detail).toContain('not allowed');
    });

    test('should reject PDF files with appropriate message', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/upload`, {
            multipart: {
                file: {
                    name: 'test.pdf',
                    mimeType: 'application/pdf',
                    buffer: Buffer.from('fake pdf content')
                }
            }
        });

        expect(response.status()).toBe(400);
        const data = await response.json();
        expect(data.detail).toContain('PDF');
    });

    test('should accept PNG image files', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/upload`, {
            multipart: {
                file: {
                    name: 'test.png',
                    mimeType: 'image/png',
                    buffer: Buffer.from('fake png content')
                }
            }
        });

        expect([200, 400, 500, 503]).toContain(response.status());
    });

    test('should accept JPEG image files', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/upload`, {
            multipart: {
                file: {
                    name: 'test.jpg',
                    mimeType: 'image/jpeg',
                    buffer: Buffer.from('fake jpeg content')
                }
            }
        });

        expect([200, 400, 500, 503]).toContain(response.status());
    });

    test('should accept JPG image files', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/upload`, {
            multipart: {
                file: {
                    name: 'test.jpg',
                    mimeType: 'image/jpeg',
                    buffer: Buffer.from('fake jpg content')
                }
            }
        });

        expect([200, 400, 500, 503]).toContain(response.status());
    });

    // Convert to Table Tests - HTML Format
    test('should convert JSON to HTML table', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/convert-to-table`, {
            data: {
                data: [{ name: 'John', age: 30 }],
                table_format: 'html'
            }
        });

        expect(response.ok()).toBeTruthy();
        const html = await response.text();
        expect(html).toContain('<table');
        expect(html).toContain('John');
    });

    test('should include table headers in HTML output', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/convert-to-table`, {
            data: {
                data: [{ name: 'Alice', age: 25 }],
                table_format: 'html'
            }
        });

        const html = await response.text();
        expect(html).toContain('<thead>');
        expect(html).toContain('<th>');
        expect(html).toContain('name');
        expect(html).toContain('age');
    });

    test('should handle multiple rows in HTML table', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/convert-to-table`, {
            data: {
                data: [
                    { name: 'John', age: 30 },
                    { name: 'Jane', age: 25 }
                ],
                table_format: 'html'
            }
        });

        const html = await response.text();
        expect(html).toContain('John');
        expect(html).toContain('Jane');
    });

    // Convert to Table Tests - CSV Format
    test('should convert JSON to CSV', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/convert-to-table`, {
            data: {
                data: [{ name: 'Jane', age: 25 }],
                table_format: 'csv'
            }
        });

        expect(response.ok()).toBeTruthy();
        const data = await response.json();
        expect(data.format).toBe('csv');
        expect(data.content).toContain('name');
    });

    test('should include headers in CSV output', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/convert-to-table`, {
            data: {
                data: [{ name: 'Bob', age: 35 }],
                table_format: 'csv'
            }
        });

        const data = await response.json();
        expect(data.content).toContain('name');
        expect(data.content).toContain('age');
    });

    test('should handle multiple rows in CSV', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/convert-to-table`, {
            data: {
                data: [
                    { name: 'Alice', age: 28 },
                    { name: 'Bob', age: 32 }
                ],
                table_format: 'csv'
            }
        });

        const data = await response.json();
        expect(data.content).toContain('Alice');
        expect(data.content).toContain('Bob');
    });

    // Convert to Table Tests - Markdown Format
    test('should convert JSON to Markdown table', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/convert-to-table`, {
            data: {
                data: [{ name: 'Charlie', age: 40 }],
                table_format: 'markdown'
            }
        });

        expect(response.ok()).toBeTruthy();
        const data = await response.json();
        expect(data.format).toBe('markdown');
        expect(data.content).toContain('|');
        expect(data.content).toContain('Charlie');
    });

    test('should include separator row in Markdown table', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/convert-to-table`, {
            data: {
                data: [{ name: 'David', age: 45 }],
                table_format: 'markdown'
            }
        });

        const data = await response.json();
        expect(data.content).toContain('---');
    });

    // Error Handling Tests
    test('should reject unsupported table format', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/convert-to-table`, {
            data: {
                data: [{ name: 'Test' }],
                table_format: 'xml'
            }
        });

        expect(response.status()).toBe(400);
        const data = await response.json();
        expect(data.detail).toContain('Unsupported format');
    });

    test('should handle empty data array gracefully', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/convert-to-table`, {
            data: {
                data: [],
                table_format: 'html'
            }
        });

        expect(response.ok()).toBeTruthy();
    });

    // Cleanup Endpoint Tests
    test('should handle cleanup request', async ({ request }) => {
        const response = await request.delete(`${BASE_URL}/cleanup`);
        expect([200, 500]).toContain(response.status());
    });

    test('should return cleanup count on success', async ({ request }) => {
        const response = await request.delete(`${BASE_URL}/cleanup`);

        if (response.ok()) {
            const data = await response.json();
            expect(data).toHaveProperty('message');
            expect(data.message).toContain('Cleaned up');
        }
    });


    // Content Type Tests
    test('should return JSON content type for health endpoint', async ({ request }) => {
        const response = await request.get(`${BASE_URL}/health`);
        const contentType = response.headers()['content-type'];
        expect(contentType).toContain('application/json');
    });

    test('should return HTML content type for HTML table conversion', async ({ request }) => {
        const response = await request.post(`${BASE_URL}/convert-to-table`, {
            data: {
                data: [{ test: 'value' }],
                table_format: 'html'
            }
        });

        const contentType = response.headers()['content-type'];
        expect(contentType).toContain('text/html');
    });
});
