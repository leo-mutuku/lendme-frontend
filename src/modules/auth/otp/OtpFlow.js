/**
 * What the OTP dialog is confirming (Strategy pattern).
 *
 * OtpVerificationDialog only knows this interface: it shows `title` and
 * `destination`, then calls `verify(code)` and `resend()`. Each subclass
 * decides which API calls those make, so the dialog never needs an
 * `if (login) ... else ...` branch (polymorphism, open/closed principle).
 */
export class OtpFlow {
  /**
   * @param {object} auth         the auth store (injected, so flows are easy to test)
   * @param {string} destination  where the code was sent, shown to the user
   */
  constructor(auth, destination) {
    if (new.target === OtpFlow) {
      throw new TypeError('OtpFlow is abstract; use EmailVerificationFlow or LoginOtpFlow')
    }
    this.auth = auth
    this.destination = destination
  }

  /** @returns {string} dialog heading */
  get title() {
    throw new Error(`${this.constructor.name} must implement title`)
  }

  /** @returns {string} submit button text */
  get submitLabel() {
    throw new Error(`${this.constructor.name} must implement submitLabel`)
  }

  /**
   * @param {string} code  the 6 digits the user typed
   * @returns {Promise<boolean>} true when the code was accepted and the session started
   */
  // eslint-disable-next-line no-unused-vars -- abstract method: subclasses use the parameter
  async verify(code) {
    throw new Error(`${this.constructor.name} must implement verify()`)
  }

  /** @returns {Promise<boolean>} true when a new code was sent */
  async resend() {
    throw new Error(`${this.constructor.name} must implement resend()`)
  }
}

/** After registration, or when an unverified user tries to log in. */
export class EmailVerificationFlow extends OtpFlow {
  get title() {
    return 'Verify your email'
  }

  get submitLabel() {
    return 'Verify email'
  }

  verify(code) {
    return this.auth.verifyEmail(this.destination, code)
  }

  resend() {
    return this.auth.resendVerification(this.destination)
  }
}

/** Second step of every login: the code emailed after a correct password. */
export class LoginOtpFlow extends OtpFlow {
  /**
   * @param {object} auth
   * @param {{ login: string, password: string }} credentials  kept only for this dialog, to resend the code
   * @param {string} sentTo  masked email from the backend, e.g. le****@gmail.com
   */
  constructor(auth, credentials, sentTo) {
    super(auth, sentTo)
    this.credentials = { ...credentials }
  }

  get title() {
    return 'Enter your login code'
  }

  get submitLabel() {
    return 'Log in'
  }

  verify(code) {
    return this.auth.verifyLogin(this.credentials.login, code)
  }

  /** The backend sends a new login code each time the password is checked. */
  async resend() {
    const result = await this.auth.login(this.credentials)
    return result.ok
  }
}
