class ApiResponse {
  constructor(statusCode, success, message, data = null) {
    this.statusCode = statusCode;
    this.success = success;
    this.message = message;
    this.data = data;
    this.timestamp = new Date().toISOString();
  }

  static success(message, data = null) {
    return new ApiResponse(200, true, message, data);
  }

  static created(message, data = null) {
    return new ApiResponse(201, true, message, data);
  }

  static error(statusCode, message) {
    return new ApiResponse(statusCode, false, message);
  }

  toJSON() {
    return {
      success: this.success,
      message: this.message,
      data: this.data,
      timestamp: this.timestamp
    };
  }
}

export default ApiResponse;