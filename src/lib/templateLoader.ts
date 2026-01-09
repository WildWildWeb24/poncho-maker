import { Template } from "./types";

export async function loadTemplate(templateId: string = "default"): Promise<Template> {
  const response = await fetch(`/templates/${templateId}/template.json`);
  if (!response.ok) {
    throw new Error(`Failed to load template: ${templateId}`);
  }
  const text = await response.text();
  if (text.length === 0) {
    throw new Error(`Template file is empty: ${templateId}`);
  }
  try {
    const template: Template = JSON.parse(text);
    return template;
  } catch (parseError) {
    throw new Error(`Failed to parse template JSON: ${parseError instanceof Error ? parseError.message : String(parseError)}`);
  }
}
