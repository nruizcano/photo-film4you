export const isPasswordValid = (password: string) => {
  return /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/.test(password)
}

export const passwordsMatch = (password: string, confirmPassword: string) => {
  return password === confirmPassword
}
