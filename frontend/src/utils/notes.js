const SORTERS = {
  newest: (a, b) => new Date(b.updated_at) - new Date(a.updated_at),
  oldest: (a, b) => new Date(a.updated_at) - new Date(b.updated_at),
  title: (a, b) => a.title.localeCompare(b.title),
};

export const sortNotes = (notes, order) => [...notes].sort(SORTERS[order]);

export const downloadNotes = (notes) => {
  const data = { notes: notes.map(({ title, content }) => ({ title, content })) };
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'notes.json';
  link.click();
  URL.revokeObjectURL(url);
};

export const readNotesFile = async (file) => {
  try {
    const { notes } = JSON.parse(await file.text());
    if (Array.isArray(notes)) return notes;
  } catch {
    // Reported below, the same as a file with the wrong shape.
  }
  throw new Error('That is not a valid notes file');
};
