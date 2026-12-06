export function element(tag, attributes = {}, content = []) {
  const item = document.createElement(tag);
  for (const [key, value] of Object.entries(attributes)) item.setAttribute(key, value);
  item.append(...content);
  return item;
}
