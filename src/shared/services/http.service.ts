import type { AxiosResponse } from "axios";
import type { IHttpClient, IHttpConfig, IMap, IResponse } from "./types";

const SERVER_URL = import.meta.env.VITE_BACKEND_URL;
// const SERVER_URL = 'https://backend.com';

export class HttpService {
  constructor(
    private readonly fetchingService: IHttpClient,
    private readonly baseUrl: string = SERVER_URL
  ) {
    if (!SERVER_URL) {
      throw new Error("VITE_BACKEND_URL in .env file is invalid");
    }

    this.fetchingService = fetchingService;
    this.baseUrl = baseUrl;
  }

  public createQueryLink(base: string, args: IMap): string {
    const searchParams = new URLSearchParams();

    Object.entries(args).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value));
      }
    });

    const query = searchParams.toString();
    if (!query) return base;
    return `${base}${base.includes("?") ? "&" : "?"}${query}`;
  }

  public async get<T>(url: string, config?: IHttpConfig): Promise<T> {
    return this.fetchingService
      .get<T>(this.getFullApiUrl(url), {
        ...config,
        headers: {
          ...config?.headers,
          ...this.populateContentTypeHeaderConfig(),
        },
      })
      .then((result) => {
        this.checkResponseStatus(result);
        return result.data;
      });
  }

  public async post<T, TD>(
    url: string,
    data: TD,
    config?: IHttpConfig<TD>
  ): Promise<T> {
    const responseType = config?.responseType ?? "json";

    const headers = {
      ...config?.headers,
      ...(responseType === "json" && !(data instanceof FormData)
        ? this.populateContentTypeHeaderConfig()
        : {}),
    };

    if (responseType === "blob") {
      // Blob response
      const blob = await this.fetchingService.post<Blob, AxiosResponse<Blob>, TD>(
        this.getFullApiUrl(url),
        data,
        {
          ...config,
          headers,
          responseType: "blob", // axios understands to return Blob
        }
      );
      return blob as unknown as T; // safe if T = Blob
    }

    // JSON response
    const result = await this.fetchingService.post<T, IResponse<T>, TD>(
      this.getFullApiUrl(url),
      data,
      {
        ...config,
        headers,
      }
    );

    this.checkResponseStatus(result);
    return result.data;
  }

  public async put<T, TD>(
    url: string,
    data: TD,
    config?: IHttpConfig<TD>
  ): Promise<T> {
    return this.fetchingService
      .put<T, IResponse<T>, TD>(this.getFullApiUrl(url), data, {
        ...config,
        headers: {
          ...config?.headers,
          ...(data instanceof FormData ? {} : this.populateContentTypeHeaderConfig()),
        },
      })
      .then((result) => {
        this.checkResponseStatus(result);
        return result.data;
      });
  }

  public async patch<T, TD>(
    url: string,
    data: TD,
    config?: IHttpConfig<TD>
  ): Promise<T> {
    return this.fetchingService
      .patch<T, IResponse<T>, TD>(this.getFullApiUrl(url), data, {
        ...config,
        headers: {
          ...config?.headers,
          ...(data instanceof FormData ? {} : this.populateContentTypeHeaderConfig()),
        },
      })
      .then((result) => {
        this.checkResponseStatus(result);
        return result.data;
      });
  }

  public async delete<T>(url: string, config?: IHttpConfig): Promise<T> {
    return this.fetchingService
      .delete<T>(this.getFullApiUrl(url), {
        ...config,
        headers: {
          ...config?.headers,
          ...this.populateContentTypeHeaderConfig(),
        },
      })
      .then((result) => {
        this.checkResponseStatus(result);
        return result.data;
      });
  }

  public populateContentTypeHeaderConfig(): Record<string, string> {
    return {
      "Content-Type": "application/json",
    };
  }

  private getFullApiUrl(url: string): string {
    return `${this.baseUrl.replace(/\/+$/, '')}/${url.replace(/^\/+/, '')}`;
  }

  private async checkResponseStatus<T>(result: IResponse<T>): Promise<void> {
    if (result.status >= 400 && result.status < 600) {
      const errorData = {
        response: {
          status: result.status,
          data: result.data,
        },
      };

      throw new Error(JSON.stringify(errorData));
    }
  }
}
