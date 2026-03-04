export class ApiError extends Error {
  public status: number;
  public data?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

interface FetchOptions extends RequestInit {
  data?: unknown;
}

export async function fetchApi<T = unknown>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  const { data, headers, ...customOptions } = options;

  const config: RequestInit = {
    ...customOptions,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
  };

  if (data) {
    config.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(endpoint, config);

    // Attempt to parse JSON regardless of status since standard API errors might be structured
    let responseData: Record<string, unknown> | null = null;
    try {
      responseData = await response.json();
    } catch {
      // Ignored: it might not be JSON (e.g. 204 No Content).
    }

    if (!response.ok) {
      const errorMessage =
        (responseData?.error as string) ||
        (responseData?.message as string) ||
        response.statusText ||
        "Thao tác thất bại.";
      throw new ApiError(errorMessage, response.status, responseData);
    }

    return responseData as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    // Handle network errors or other unexpected errors
    throw new ApiError(
      error instanceof Error ? error.message : "Đã xảy ra lỗi kết nối.",
      0
    );
  }
}
