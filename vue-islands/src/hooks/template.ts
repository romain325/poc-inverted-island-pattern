import Mustache from 'mustache'
import type { Directive, DirectiveBinding } from 'vue'

const templateCache = new Map<string, string>()

export async function useTemplate(template: string, content: any): Promise<string> {
  let mustacheTemplate = templateCache.get(template)

  if (!mustacheTemplate) {
    mustacheTemplate = await fetch(template).then(async res => await res.text())
    templateCache.set(template, mustacheTemplate)
  }

  return Mustache.render(mustacheTemplate, content)
}

interface TemplateDirectiveValue {
  template: string
  data: any | Promise<any>
  once?: boolean
}

async function renderTemplate(el: HTMLElement, binding: DirectiveBinding<TemplateDirectiveValue>) {
  const { template, data } = binding.value
  const resolvedData = await Promise.resolve(data)
  const html = await useTemplate(template, resolvedData)
  el.innerHTML = html
}

export const templateDirective: Directive<HTMLElement, TemplateDirectiveValue> = {
  async beforeMount(el: HTMLElement, binding: DirectiveBinding<TemplateDirectiveValue>) {
    await renderTemplate(el, binding)
  },

  async updated(el: HTMLElement, binding: DirectiveBinding<TemplateDirectiveValue>) {
    if (binding.value.once) {
      return
    }

    const oldValue = binding.oldValue
    const newValue = binding.value

    if (oldValue?.template !== newValue.template || oldValue?.data !== newValue.data) {
      await renderTemplate(el, binding)
    }
  }
};

