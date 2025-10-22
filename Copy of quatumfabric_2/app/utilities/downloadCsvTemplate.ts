export function downloadCsvTemplate(headers: string[]) {
  const csvContent = `data:text/csv;charset=utf-8,${headers.join(",")}`;
  const encodedUri = encodeURI(csvContent);
  window.open(encodedUri);
}
