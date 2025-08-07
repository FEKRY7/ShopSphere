export type JWTPayloadType = {
  _id: string;
  role: string;
  email: string;
};

export type AccessTokenType = {
  accessToken: string;
};
