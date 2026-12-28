// API entries also populate the reference index and direct search results.
export const api = (name, text, methods = {}) => ({ name, text, methods })
export const topic = (heading, text, code) => ({ heading, text, code })
