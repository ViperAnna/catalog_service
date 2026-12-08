import axios from 'axios';
import {getValidToken} from '../auth/keycloak';

const API_BASE_URL = import.meta.env.VITE_API_URL;

export const realApi = axios.create({
    baseURL: API_BASE_URL,
});

realApi.interceptors.request.use(async (config) => {
    const token = await getValidToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

realApi.interceptors.response.use(
    (response) => response,
    (error) => {
        const message = error.response?.data?.message || error.message || 'Ошибка сервера';
        console.error('[API Error]', message);
        // message прежний (его показывают существующие экраны); status и data — для разбора по коду
        // (utils/apiError.js). status отсутствует при ошибке сети.
        const apiError = new Error(message);
        apiError.status = error.response?.status;
        apiError.data = error.response?.data;
        return Promise.reject(apiError);
    }
);

const inflightGet = new Map();
const originalGet = realApi.get.bind(realApi);
realApi.get = (url, config) => {
    const key = url;
    if (inflightGet.has(key)) {
        return inflightGet.get(key);
    }
    const request = originalGet(url, config).finally(() => inflightGet.delete(key));
    inflightGet.set(key, request);
    return request;
};
