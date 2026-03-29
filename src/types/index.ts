export interface RegistrationData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface UserTestData {
  validUser: {
    firstName: string;
    lastName: string;
    password: string;
    emailPrefix: string;
  };
  invalidUser: {
    email: string;
    password: string;
  };
}

export interface ProductTestData {
  searchTerm: string;
  productName: string;
  expectedPrice: string;
}

export interface AdminCredentials {
  username: string;
  password: string;
}

export interface ScenarioContext {
  registeredEmail?: string;
  addedProductName?: string;
  initialCartSubtotal?: string;
  loginEmail?: string;
  loginPassword?: string;
}
