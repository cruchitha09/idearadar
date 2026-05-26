export const ALL_CATEGORIES = 'all';

export function filterIdeas(ideas, { searchQuery = '', categoryFilter = ALL_CATEGORIES } = {}) {
  const query = searchQuery.trim().toLowerCase();

  return ideas.filter((idea) => {
    const category = (idea.category || 'General').trim();
    const categoryMatch =
      categoryFilter === ALL_CATEGORIES || category === categoryFilter;

    if (!categoryMatch) return false;

    if (!query) return true;

    const haystack = [idea.project_title, idea.description, category]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return haystack.includes(query);
  });
}

export function buildCategoryOptions(ideas, presetCategories = []) {
  const fromIdeas = ideas.map((idea) => (idea.category || 'General').trim());
  const merged = [...new Set([...presetCategories, ...fromIdeas])];
  return merged.sort((a, b) => a.localeCompare(b));
}
