import axios from 'axios';

import { config } from '../../../app/config';
import { requestInterceptor, responseErrorInterceptor, responseInterceptor } from '../interceptors';

export const apiClient = axios.create({
  baseURL: config.apiBaseUrl,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use(requestInterceptor);

apiClient.interceptors.response.use(responseInterceptor, responseErrorInterceptor);
