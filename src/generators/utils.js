export function generateUtils(config) {
  const { typescript } = config

  return `
${typescript ? `
export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  message?: string
  error?: string
}
` : ''}

export function success${typescript ? '<T>' : ''}(data${typescript ? ': T' : ''}, message${typescript ? '?: string' : ''} = 'Success')${typescript ? ': ApiResponse<T>' : ''} {
  return {
    success: true,
    data,
    message,
  }
}

export function error(message${typescript ? ': string' : ''} = 'Error', code${typescript ? '?: number' : ''})${typescript ? ': ApiResponse' : ''} {
  return {
    success: false,
    error: message,
  }
}
`.trim()
}
