// Fills {placeholders} in a dictionary string, e.g. format('Hello {name}', { name: 'Saud' }).
export function format(template, values) {
  return template.replace(/\{(\w+)\}/g, (match, key) => (key in values ? String(values[key]) : match));
}

export function padNumber(value) {
  return String(value).padStart(2, '0');
}
