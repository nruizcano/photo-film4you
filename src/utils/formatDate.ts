export const formatDate = (date: Date) => {
  const aux = new Date(date)

  const language = localStorage.getItem('language')

  let locale: string

  switch (language) {
    case 'es':
      locale = 'es-ES'
      break
    case 'de':
      locale = 'de-DE'
      break
    default:
      locale = 'en-US'
  }

  return aux.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}
