export interface HealthResponse {
  status: string;
  service: string;
  version: string;
  environment: string;
  database: string;
  timestamp: string;
}

export interface InfoResponse {
  name: string;
  title: string;
  version: string;
  environment: string;
  api_version: string;
  default_threshold: {
    k: number;
    n: number;
  };
  configurable_bounds: {
    min_k: number;
    max_n: number;
  };
  implemented_capabilities: string[];
  planned_modules: string[];
}
