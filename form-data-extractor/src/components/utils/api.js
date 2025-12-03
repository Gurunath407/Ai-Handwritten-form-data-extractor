/**
 * API utility functions for backend communication
 */
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/v1';

export const uploadImage = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await axios.post(`${API_BASE_URL}/uploads`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data.runId;
};

export const startExtraction = async (runId) => {
    const response = await axios.get(`${API_BASE_URL}/runs/${runId}`);
    return response.data;
};

export const getExtractionResult = async (runId, format = 'json') => {
    const response = await axios.post(
        `${API_BASE_URL}/exports`,
        { runId, format },
        {
            headers: { 'Content-Type': 'application/json' },
            responseType: format === 'csv' ? 'text' : 'json',
        }
    );
    return response.data;
};

export const fetchAllExtractions = async () => {
    const response = await axios.get(`${API_BASE_URL}/extractions`);
    return response.data;
};

export const deleteExtraction = async (id) => {
    await axios.delete(`${API_BASE_URL}/extractions/${id}`);
};

export const deleteAllExtractions = async () => {
    await axios.delete(`${API_BASE_URL}/extractions`);
};

export const updateExtraction = async (id, data) => {
    await axios.put(`${API_BASE_URL}/extractions/${id}`, data);
};
