export class RegisterRequest {
  email: string;
  password: string;
  role: string;

  constructor(email: string, password: string, role: string) {
    this.email = email;
    this.password = password;
    this.role = role;
  }

  static from(request: object): RegisterRequest {
    const raw = request as Record<string, unknown>;
    const email = typeof raw.email === 'string' ? raw.email.trim() : '';
    const password = typeof raw.password === 'string' ? raw.password : '';
    const role = typeof raw.role === 'string' ? raw.role.trim() : '';

    return new RegisterRequest(email, password, role);
  }
}