import Fuse from 'fuse.js';

export function buildSearchIndex(sections) {
  const items = [];
  
  sections.forEach((section) => {
    section.topics.forEach((topic) => {
      topic.subtopics.forEach((sub) => {
        items.push({
          sectionId: section.id,
          sectionLabel: section.label,
          topicId: topic.id,
          topicTitle: topic.title,
          subId: sub.id,
          subTitle: sub.title,
          // Concatenate searchable text
          searchText: `${section.label} ${topic.title} ${sub.title}`,
        });
      });
    });
  });
  
  const fuse = new Fuse(items, {
    keys: ['searchText', 'topicTitle', 'subTitle'],
    threshold: 0.4,
    minMatchCharLength: 2,
  });
  
  return { fuse, items };
}

export function search(query, index) {
  if (!query.trim()) return [];
  const results = index.fuse.search(query);
  return results.map(r => r.item);
}
