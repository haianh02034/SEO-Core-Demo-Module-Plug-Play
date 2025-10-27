import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import axios, { AxiosRequestConfig } from 'axios';

@Injectable()
export class HttpProxyService {
  private readonly logger = new Logger('HttpProxyService');

  async proxyRequest(
    serviceUrl: string,
    path: string,
    method: string,
    data?: any,
    headers?: any,
    config?: AxiosRequestConfig,
  ): Promise<any> {
    const url = `${serviceUrl}${path}`;

    try {
      this.logger.log(`Proxying ${method} request to: ${url}`);

      // Enhanced logging for cookie forwarding
      if (headers?.cookie) {
        this.logger.log(`🍪 Forwarding cookies to ${serviceUrl}:`, headers.cookie);
      } else if (headers?.Cookie) {
        this.logger.log(`🍪 Forwarding cookies (Cookie header) to ${serviceUrl}:`, headers.Cookie);
      }

      const axiosConfig: AxiosRequestConfig = {
        method: method as any,
        url,
        data,
        headers: {
          ...headers,
          // Set cookie header properly - use the cookie value from headers
          // Handle both 'cookie' and 'Cookie' keys case-insensitively
          cookie: headers?.cookie || headers?.Cookie,
          'Content-Type': headers?.['content-type'] || 'application/json',
        },
        // withCredentials: true is crucial for Axios to send cookies automatically
        // when the api-gateway makes a request to the auth-service.
        withCredentials: true,
        ...config,
      };

      const response = await axios.request(axiosConfig);

      // Log response cookies if any
      if (response.headers['set-cookie']) {
        this.logger.log(
          `🍪 Received Set-Cookie from ${serviceUrl}:`,
          response.headers['set-cookie'],
        );
      }

      // Return both data and headers (including Set-Cookie)
      return {
        data: response.data,
        headers: response.headers,
      };
    } catch (error: any) {
      this.logger.error(
        `Proxy request failed: ${method} ${url}`,
        error.response?.data || error.message,
      );

      if (error.response) {
        throw new HttpException(error.response.data, error.response.status);
      }

      throw new HttpException('Service temporarily unavailable', HttpStatus.SERVICE_UNAVAILABLE);
    }
  }

  async get(serviceUrl: string, path: string, headers?: any, config?: AxiosRequestConfig) {
    return this.proxyRequest(serviceUrl, path, 'GET', undefined, headers, config);
  }

  async post(
    serviceUrl: string,
    path: string,
    data?: any,
    headers?: any,
    config?: AxiosRequestConfig,
  ) {
    return this.proxyRequest(serviceUrl, path, 'POST', data, headers, config);
  }

  async put(
    serviceUrl: string,
    path: string,
    data?: any,
    headers?: any,
    config?: AxiosRequestConfig,
  ) {
    return this.proxyRequest(serviceUrl, path, 'PUT', data, headers, config);
  }

  async patch(
    serviceUrl: string,
    path: string,
    data?: any,
    headers?: any,
    config?: AxiosRequestConfig,
  ) {
    return this.proxyRequest(serviceUrl, path, 'PATCH', data, headers, config);
  }

  async delete(serviceUrl: string, path: string, headers?: any, config?: AxiosRequestConfig) {
    return this.proxyRequest(serviceUrl, path, 'DELETE', undefined, headers, config);
  }
}
