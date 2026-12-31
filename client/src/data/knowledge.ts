// Maps DB category slugs to Product Knowledge page slugs.
const KNOWLEDGE_CATEGORY_BY_CATEGORY: Record<string, string> = {
  'vino-de-coyol': 'palm-sap-wine',
  'palm-spirits': 'palm-gin',
  'cocktails': 'sunset-cocktails',
  'fruit-wine': 'fruit-wine',
  'merchandise': 'merchandise',
};

export function knowledgeSlugForCategory(categorySlug?: string): string {
  return categorySlug ? (KNOWLEDGE_CATEGORY_BY_CATEGORY[categorySlug] || 'palm-sap-wine') : 'palm-sap-wine';
}
