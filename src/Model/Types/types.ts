export type errorTypes = {
  response: {
    status: number;
    data: {
      success: boolean;
      message: string;
      timestamp: string;
    };
  };
};

export type UserTypes = string;
