export const orderByAscending = <T, K extends keyof T>(array: T[], key: K) => {
  return array.sort((a, b) => {
    if (a[key] < b[key]) {
      return -1
    }
    if (a[key] > b[key]) {
      return 1
    }
    return 0
  })
}

export const orderByDescending = <T, K extends keyof T>(array: T[], key: K) => {
  return array.sort((a, b) => {
    if (a[key] > b[key]) {
      return -1
    }
    if (a[key] < b[key]) {
      return 1
    }
    return 0
  })
}
