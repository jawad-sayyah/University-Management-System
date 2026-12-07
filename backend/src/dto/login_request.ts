export class LoginRequest {
  email: string;
  password: string;

  constructor(email: string, password: string) {
    this.email = email;
    this.password = password;
  }

  static from(request: object): LoginRequest {
    const raw = request as Record<string, unknown>;
    const email = typeof raw.email === "string" ? raw.email.trim() : "";
    const password = typeof raw.password === "string" ? raw.password : "";

    return new LoginRequest(email, password);
  }
}
